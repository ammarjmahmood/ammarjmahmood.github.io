"""Two cameras + ATI Net F/T. One finite RDT request, no robot control."""
from argparse import ArgumentParser
from bisect import bisect_left
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from threading import Event
from time import monotonic_ns as clock, sleep
import csv
import json
import math
import socket
import struct
import cv2
import numpy as np

RDT = struct.Struct('!III6i')
PORT = 49152


def decode(packet, cpf, cpt):
    seq, frame, status, *raw = RDT.unpack(packet)
    si = [x / scale for x, scale in zip(raw, [cpf] * 3 + [cpt] * 3)]
    return seq, frame, status, si, raw


def nearest(times, stamp):
    i = bisect_left(times, stamp)
    return min((k for k in (i-1, i) if 0 <= k < len(times)),
               key=lambda k: abs(times[k] - stamp))


def camera(folder, label, device, start, end, stop):
    frames = []
    folder = folder / label
    folder.mkdir()
    with (folder / 'frames.csv').open('x', newline='') as f:
        out = csv.writer(f)
        out.writerow(['index', 't', 'arrival_ns', 'filename'])
        while not stop.is_set() and clock() < end:
            if device is None:
                sleep(1/30)
                stamp = clock()
                image = np.zeros((240, 400, 3), np.uint8)
                cv2.putText(image, f'SYNTHETIC {label} {len(frames)}', (8, 125),
                            cv2.FONT_HERSHEY_SIMPLEX, .8, (160, 230, 90), 2)
            else:
                ok = device.grab()
                stamp = clock()
                if not ok:
                    raise RuntimeError(f'{label} camera failed to grab')
                ok, image = device.retrieve()
                if not ok:
                    raise RuntimeError(f'{label} camera failed to decode')
            if stamp > end:
                break
            name = f'{len(frames):06}.jpg'
            if not cv2.imwrite(str(folder / name), image):
                raise IOError(name)
            out.writerow([len(frames), (stamp-start)/1e9, stamp, name])
            frames.append(stamp)
    return frames


def wrench(args, sock, start, end, stop):
    stamps, seqs = [], []
    errors = 0
    count = math.ceil(args.seconds * args.rate)
    with (args.out / 'stream.csv').open('x', newline='') as f:
        out = csv.writer(f)
        out.writerow('t fx fy fz mx my mz arrival_ns rdt_seq ft_seq status raw_fx raw_fy raw_fz raw_mx raw_my raw_mz'.split())
        if sock is not None:
            sock.send(struct.pack('!HHI', 0x1234, 2, count))
        while clock() < end and not stop.is_set():
            if sock is None:
                i = len(stamps) + 1
                sleep(max(0, (start-clock())/1e9 + (i-1)/args.rate))
                raw_z = round(-8000*math.sin(math.pi*i/count)**2)
                packet = RDT.pack(i, i, 0, 0, 0, raw_z, round(-.105*raw_z), 0, 0)
            else:
                try:
                    packet = sock.recv(65535)
                except socket.timeout:
                    continue
            stamp = clock()
            if stamp > end:
                break
            seq, frame, status, si, raw = decode(packet, args.cpf, args.cpt)
            out.writerow([(stamp-start)/1e9, *si, stamp, seq, frame, status, *raw])
            stamps.append(stamp)
            seqs.append(seq)
            errors += bool(status)
            if seq == count:
                break
    return stamps, seqs, errors


def align(folder, stamps, frames):
    if len(stamps) < 2 or any(not x for x in frames):
        raise RuntimeError('Incomplete recording. Check both cameras and sensor.')
    worst = [0., 0.]
    with (folder / 'alignment.csv').open('x', newline='') as f:
        out = csv.writer(f)
        out.writerow(['sample', 'side_index', 'side_delta_ms', 'bench_index', 'bench_delta_ms'])
        for row, t in enumerate(stamps):
            matches = []
            for j, times in enumerate(frames):
                i = nearest(times, t)
                delta = (times[i]-t) / 1e6
                matches.extend([i, delta])
                worst[j] = max(worst[j], abs(delta))
            out.writerow([row, *matches])
    return worst


def run(args):
    devices = [None, None]
    sock = None
    stop = Event()
    args.out.mkdir(parents=True, exist_ok=False)
    metadata = dict(vars(args), out=args.out.name, state='incomplete',
                    timing='host monotonic arrival; no hardware trigger', units=['N','Nm'])
    manifest = args.out / 'session.json'
    manifest.write_text(json.dumps(metadata, indent=2))
    try:
        if not args.demo:
            for i, index in enumerate([args.side, args.bench]):
                dev = devices[i] = cv2.VideoCapture(index)
                if not dev.isOpened() or not dev.read()[0]:
                    raise RuntimeError(f'Cannot read camera {index}')
            sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            sock.settimeout(.2)
            sock.connect((args.netft, PORT))
        start = clock()
        end = start + int(args.seconds * 1e9)
        with ThreadPoolExecutor(max_workers=3) as pool:
            def watch(future):
                if future.exception() is not None:
                    stop.set()
            cams = [pool.submit(camera, args.out, label, dev, start, end, stop)
                    for label, dev in zip(['side', 'bench'], devices)]
            for cam in cams:
                cam.add_done_callback(watch)
            try:
                times, seqs, errors = wrench(args, sock, start, end, stop)
                frames = [f.result() for f in cams]
            finally:
                stop.set()
        skew = align(args.out, times, frames)
        count = math.ceil(args.rate * args.seconds)
        missing = count - len({v for v in seqs if 1 <= v <= count})
        irregular = sum(b <= a for a, b in zip(seqs, seqs[1:]))
        metadata.update(start_ns=start, frames=list(map(len, frames)), received=len(times),
                        max_abs_arrival_delta_ms=skew, status_flags=errors,
                        missing_rdt_samples=missing, nonincreasing_sequences=irregular,
                        state='review' if errors or missing or irregular else 'captured')
        manifest.write_text(json.dumps(metadata, indent=2))
        print(json.dumps(metadata, indent=2))
    finally:
        if sock is not None:
            sock.close()
        for dev in devices:
            if dev is not None:
                dev.release()


def main():
    p = ArgumentParser(description=__doc__)
    p.add_argument('out', type=Path, help='New session directory')
    mode = p.add_mutually_exclusive_group(required=True)
    mode.add_argument('--demo', action='store_true')
    mode.add_argument('--netft', help='Dedicated ATI Net Box host')
    p.add_argument('--seconds', type=float, default=3.)
    p.add_argument('--rate', type=int, help='Configured RDT output samples per second')
    p.add_argument('--cpf', type=float, help='Configured counts per N')
    p.add_argument('--cpt', type=float, help='Configured counts per N m')
    p.add_argument('--side', type=int)
    p.add_argument('--bench', type=int)
    p.add_argument('--sensor-id')
    a = p.parse_args()
    if not .25 <= a.seconds <= 120:
        p.error('Duration must be 0.25 to 120 seconds')
    if a.demo:
        a.rate, a.cpf, a.cpt = 100, 1000., 1000.
    else:
        if not a.sensor_id or a.rate is None or not 1 <= a.rate <= 7000:
            p.error('Supply --sensor-id and the actual --rate')
        if any(x is None or not math.isfinite(x) or x <= 0 for x in (a.cpf, a.cpt)):
            p.error('Supply positive finite --cpf and --cpt in SI units')
        if a.side == a.bench or any(x is None or x < 0 for x in (a.side, a.bench)):
            p.error('Supply distinct nonnegative --side and --bench camera indexes')
        if a.seconds * a.rate < 2:
            p.error('Need at least two requested samples')
    run(a)


if __name__ == '__main__':
    main()
