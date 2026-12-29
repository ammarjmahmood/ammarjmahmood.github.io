# Recording two views and a wrench

The browser shows CAD and reads CSV files. Run the Python recorder on the host to acquire data. It supports two OpenCV camera inputs and an ATI Net F/T Net Box using real-time RDT. It has no robot control, valve control or electrical charging interface.

## Rehearse without hardware

In a clean Python 3.11 or 3.12 environment, run from the repository root.

```sh
python -m pip install -r requirements.txt
python software/record.py runs/demo --demo --seconds 3
python tests/test_record.py
python software/test_wrench.py
```

Use a new output path for each trial. The demo generates two synthetic image streams and a synthetic force pulse. Drag the slider after opening `runs/demo/stream.csv` in the [force viewer](https://www.ammarjmahmood.me/trace/#signals). The loopback test uses virtual cameras and a local UDP fixture. It deliberately drops one packet and sets a status flag.

## Connect a dedicated bench sensor

1. Read the [ATI Net F/T manual, section 9.1](https://www.ati-ia.com/app_content/Documents/9620-05-Net%20FT.pdf). Use a dedicated Net Box on an isolated link. An RDT request takes precedence over an existing stream. Never point the recorder at a controller's active sensor.
2. Confirm that the selected calibration outputs N and N·m. Read the active counts per N, counts per N·m, actual RDT output rate and serial number. Do not guess scale factors. The recorder sends one finite real-time request on UDP 49152. It does not change calibration or apply a bias. A mismatched rate can leave the sensor transmitting beyond the host's capture window.
3. Identify the side and bench camera indexes. Verify which is which, lock exposure and focus where available, check disk capacity and ensure both cameras can run simultaneously. Set the shell variables below to the measured setup values. Choose a new trial folder.
4. Begin with a short unloaded recording. Check raw values and the reference frame before comparing contact events.

```sh
python software/record.py runs/first --seconds 3 \
  --netft "${NETFT_HOST:?}" --sensor-id "${SENSOR_ID:?}" \
  --rate "${RDT_HZ:?}" --cpf "${COUNTS_PER_N:?}" --cpt "${COUNTS_PER_NM:?}" \
  --side "${SIDE_CAMERA:?}" --bench "${BENCH_CAMERA:?}"
```

### Read the output

| File | Contents |
|---|---|
| session.json | Configuration, capture state, packet loss, status flags and maximum absolute frame matching offsets |
| stream.csv | Relative time in seconds, force in N, moment in N·m, host arrival in ns, sequence numbers, status and signed raw counts |
| side/ and bench/ | JPEG frames with zero-based indexes and a frames.csv manifest for each camera |
| alignment.csv | Nearest captured frame for each wrench row and signed frame arrival minus packet arrival in ms |

All three readers share a host monotonic clock. Camera timestamps are taken after grab, before decoding. Packet timestamps follow receipt. These times include transport and buffering delays. They do not measure exposure times or the sensor's acquisition instant. A camera can miss a frame before the host sees it. Check frame intervals and the two event offsets with an independent reference before interpreting fast peaks. Use hardware triggering for experiments that demand tighter synchronization.

An incomplete manifest or a review flag requires inspection. The CSV preserves flagged samples. The viewer does not reject them automatically. Check status bits against the sensor manual. A clean transport log cannot establish calibration, correct pose, successful seating or grip stability. Keep session folders private by default.
