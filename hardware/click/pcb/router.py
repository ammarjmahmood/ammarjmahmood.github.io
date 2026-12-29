import heapq

import numpy as np
from numba import njit
from scipy.ndimage import distance_transform_edt

GRID = 0.1
STEPS = ((1, 0, 1.0), (-1, 0, 1.0), (0, 1, 1.0), (0, -1, 1.0), (1, 1, 1.4142), (1, -1, 1.4142), (-1, 1, 1.4142), (-1, -1, 1.4142))


@njit(cache=True)
def push(hk, hv, n, k, v):
    i = n
    while i > 0:
        p = (i - 1) >> 1
        if hk[p] <= k:
            break
        hk[i], hv[i] = hk[p], hv[p]
        i = p
    hk[i], hv[i] = k, v
    return n + 1


@njit(cache=True)
def pop(hk, hv, n):
    k0, v0 = hk[0], hv[0]
    n -= 1
    k, v = hk[n], hv[n]
    i = 0
    while True:
        c = 2 * i + 1
        if c >= n:
            break
        if c + 1 < n and hk[c + 1] < hk[c]:
            c += 1
        if hk[c] >= k:
            break
        hk[i], hv[i] = hk[c], hv[c]
        i = c
    hk[i], hv[i] = k, v
    return k0, v0, n


@njit(cache=True)
def search(cost, via, src, dst, via_cost):
    L, H, W = cost.shape
    N = L * H * W
    dist = np.full(N, np.inf)
    prev = np.full(N, -1, np.int64)
    cap = 4 * N
    hk = np.empty(cap)
    hv = np.empty(cap, np.int64)
    n = 0
    S = src.ravel()
    D = dst.ravel()
    C = cost.ravel()
    V = via.ravel()
    for i in range(N):
        if S[i]:
            dist[i] = 0.0
            n = push(hk, hv, n, 0.0, i)
    dx = (1, -1, 0, 0, 1, 1, -1, -1)
    dy = (0, 0, 1, -1, 1, -1, 1, -1)
    dl = (1.0, 1.0, 1.0, 1.0, 1.4142, 1.4142, 1.4142, 1.4142)
    while n > 0:
        k, u, n = pop(hk, hv, n)
        if k > dist[u]:
            continue
        if D[u]:
            path = [u]
            while prev[u] >= 0:
                u = prev[u]
                path.append(u)
            return path, k
        l = u // (H * W)
        r = u - l * H * W
        y = r // W
        x = r - y * W
        for m in range(8):
            nx, ny = x + dx[m], y + dy[m]
            if nx < 0 or ny < 0 or nx >= W or ny >= H:
                continue
            v = l * H * W + ny * W + nx
            c = C[v]
            if c == np.inf:
                continue
            nk = k + dl[m] * c
            if nk < dist[v]:
                dist[v] = nk
                prev[v] = u
                if n < cap - 1:
                    n = push(hk, hv, n, nk, v)
        vc = V[r]
        if vc < np.inf:
            for l2 in range(L):
                if l2 == l:
                    continue
                v = l2 * H * W + r
                if C[v] == np.inf:
                    continue
                nk = k + via_cost * vc
                if nk < dist[v]:
                    dist[v] = nk
                    prev[v] = u
                    if n < cap - 1:
                        n = push(hk, hv, n, nk, v)
    return [np.int64(-1)], np.inf


class Router:
    def __init__(self, width, height, clearance=0.212, via_d=0.6, hole_clear=0.27, edge=0.4):
        self.W, self.H = int(round(width / GRID)) + 1, int(round(height / GRID)) + 1
        self.clear, self.via_r, self.hole_clear = clearance, via_d / 2, hole_clear
        self.yy, self.xx = np.mgrid[0:self.H, 0:self.W] * GRID
        self.pads = []
        self.cores = []
        self.holes = []
        self.blocks = []
        self.tracks = {}
        self.vias = {}
        self.history = np.zeros((2, self.H, self.W))
        self.edge = np.minimum.reduce([self.xx, self.yy, (self.W - 1) * GRID - self.xx, (self.H - 1) * GRID - self.yy])
        self.edge_clear = edge

    def shape_mask(self, cx, cy, w, h, ang, round_):
        c, s = np.cos(ang), np.sin(ang)
        x, y = self.xx - cx, self.yy - cy
        u, v = c * x + s * y, -s * x + c * y
        if round_:
            r = min(w, h) / 2
            du = np.maximum(np.abs(u) - (w / 2 - r), 0)
            dv = np.maximum(np.abs(v) - (h / 2 - r), 0)
            return du * du + dv * dv <= r * r + 1e-9
        return (np.abs(u) <= w / 2 + 1e-9) & (np.abs(v) <= h / 2 + 1e-9)

    def add_pad(self, net, cx, cy, w, h, ang, round_, layers):
        self.pads.append((net, layers, self.shape_mask(cx, cy, w + 0.18, h + 0.18, ang, round_), (cx, cy)))
        core = self.shape_mask(cx, cy, max(0.15, w * 0.45), max(0.15, h * 0.45), ang, False)
        self.cores.append((net, layers, core, (cx, cy)))

    def add_hole(self, cx, cy, d):
        self.holes.append(self.shape_mask(cx, cy, d, d, 0, True))

    def add_block(self, net, layer, x1, y1, x2, y2):
        self.blocks.append((net, layer, (self.xx >= x1) & (self.xx <= x2) & (self.yy >= y1) & (self.yy <= y2)))

    def line_mask(self, pts, r):
        m = np.zeros((self.H, self.W), bool)
        for (x1, y1), (x2, y2) in zip(pts[:-1], pts[1:]):
            dx, dy = x2 - x1, y2 - y1
            q = dx * dx + dy * dy
            t = np.zeros_like(self.xx) if q == 0 else np.clip(((self.xx - x1) * dx + (self.yy - y1) * dy) / q, 0, 1)
            m |= (self.xx - x1 - t * dx) ** 2 + (self.yy - y1 - t * dy) ** 2 <= r * r + 1e-9
        return m

    def hard(self, net):
        out = []
        for layer in (0, 1):
            m = np.zeros((self.H, self.W), bool)
            for n, ls, mask, _ in self.pads:
                if n != net and layer in ls:
                    m |= mask
            out.append(m)
        holes = np.zeros((self.H, self.W), bool)
        for h in self.holes:
            holes |= h
        return out, holes

    def soft(self, net):
        out = [np.zeros((self.H, self.W), bool) for _ in (0, 1)]
        for n, items in self.tracks.items():
            if n != net:
                for layer, _, mask, _ in items:
                    out[layer] |= mask
        for n, items in self.vias.items():
            if n != net:
                for _, mask in items:
                    out[0] |= mask
                    out[1] |= mask
        return out

    @staticmethod
    def far(mask):
        return distance_transform_edt(~mask) * GRID if mask.any() else np.full(mask.shape, 1e9)

    def cost_maps(self, net, width, penalty):
        hard, holes = self.hard(net)
        soft = self.soft(net)
        need = width / 2 + self.clear
        dh = self.far(holes)
        cost = np.ones((2, self.H, self.W))
        via = np.ones((self.H, self.W))
        for layer in (0, 1):
            d = self.far(hard[layer])
            ds = self.far(soft[layer])
            blocked = (d < need) | (dh < width / 2 + self.hole_clear) | (self.edge < width / 2 + self.edge_clear)
            for n, l, mask in self.blocks:
                if n != net and l == layer:
                    blocked |= mask
            cost[layer] += self.history[layer]
            if penalty is None:
                blocked |= ds < need
            else:
                cost[layer][ds < need] += penalty
            cost[layer][blocked] = np.inf
            vneed = self.via_r + self.clear
            vb = (d < vneed) | (dh < self.via_r + self.hole_clear) | (self.edge < self.via_r + self.edge_clear)
            for n, l, mask in self.blocks:
                if n != net and l == layer:
                    vb |= mask
            if penalty is None:
                vb |= ds < vneed
            else:
                via[ds < vneed] += penalty
            via[vb] = np.inf
        smd = np.zeros((self.H, self.W), bool)
        for _, _, mask, _ in self.pads:
            smd |= mask
        via[self.far(smd) < self.via_r + 0.12] = np.inf
        return cost, via

    def pad_masks(self, net):
        return [(ls, m, c) for n, ls, m, c in self.cores if n == net]

    def route(self, net, width, penalty=None, via_cost=12.0):
        pads = self.pad_masks(net)
        cost, via = self.cost_maps(net, width, penalty)
        connected = np.zeros((2, self.H, self.W), bool)
        ls, m, _ = pads[0]
        for l in ls:
            connected[l] |= m
        left = pads[1:]
        paths = []
        cost = cost.copy()
        for n, ls, m, _ in self.pads:
            if n == net:
                for l in ls:
                    cost[l][m & np.isinf(cost[l])] = 1.0
        while left:
            dst = np.zeros_like(connected)
            for ls, m, _ in left:
                for l in ls:
                    dst[l] |= m
            if (dst & connected).any():
                left = [p for p in left if not any((p[1] & connected[l]).any() for l in p[0])]
                continue
            path, k = search(cost, via, connected, dst, via_cost)
            if not np.isfinite(k):
                return None
            cells = [(i // (self.H * self.W), (i % (self.H * self.W)) // self.W, i % self.W) for i in path][::-1]
            paths.append(cells)
            for l, y, x in cells:
                connected[l, y, x] = True
            for ls, m, _ in left:
                if any((m & connected[l]).any() for l in ls):
                    for l in ls:
                        connected[l] |= m
            left = [p for p in left if not any((p[1] & connected[l]).any() for l in p[0])]
        return paths

    def commit(self, net, paths, width):
        tr, vi = [], []
        for cells in paths:
            run = [cells[0]]
            for a, b in zip(cells[:-1], cells[1:]):
                if a[0] != b[0]:
                    self.flush(run, width, tr)
                    vx, vy = a[2] * GRID, a[1] * GRID
                    vi.append(((vx, vy), self.shape_mask(vx, vy, 2 * self.via_r + 0.09, 2 * self.via_r + 0.09, 0, True)))
                    run = [b]
                else:
                    run.append(b)
            self.flush(run, width, tr)
        self.tracks[net], self.vias[net] = self.tracks.get(net, []) + tr, self.vias.get(net, []) + vi

    def flush(self, run, width, tr):
        if len(run) < 2:
            return
        pts = [run[0]]
        for a, b, c in zip(run[:-2], run[1:-1], run[2:]):
            if (b[1] - a[1], b[2] - a[2]) != (c[1] - b[1], c[2] - b[2]):
                pts.append(b)
        pts.append(run[-1])
        xy = [(p[2] * GRID, p[1] * GRID) for p in pts]
        tr.append((run[0][0], xy, self.line_mask(xy, width / 2 + 0.045), width))

    def rip(self, net):
        self.tracks.pop(net, None)
        self.vias.pop(net, None)

    def crossed(self, net, paths, width):
        need = width / 2 + self.clear
        hit = set()
        for cells in paths:
            pm = [np.zeros((self.H, self.W), bool) for _ in (0, 1)]
            vm = np.zeros((self.H, self.W), bool)
            for a, b in zip(cells[:-1], cells[1:]):
                pm[a[0]][a[1], a[2]] = True
                pm[b[0]][b[1], b[2]] = True
                if a[0] != b[0]:
                    vm[a[1], a[2]] = True
            d = [self.far(m) for m in pm]
            dv = self.far(vm)
            for n in set(self.tracks) | set(self.vias):
                if n == net or n in hit:
                    continue
                for l, _, mask, _ in self.tracks.get(n, []):
                    if (mask & ((d[l] < need) | (dv < self.via_r + self.clear))).any():
                        hit.add(n)
                        break
                for _, mask in self.vias.get(n, []):
                    if (mask & ((d[0] < need) | (d[1] < need) | (dv < self.via_r + self.clear))).any():
                        hit.add(n)
                        break
        return hit

    def run(self, widths, locked=(), rounds=600, log=print):
        search(np.ones((2, 4, 4)), np.ones((4, 4)), np.eye(4, dtype=bool)[None].repeat(2, 0), np.ones((2, 4, 4), bool), 1.0)

        def span(n):
            c = np.array([p[2] for p in self.pad_masks(n)])
            return np.ptp(c[:, 0]) + np.ptp(c[:, 1])
        queue = [(span(n), i, n) for i, n in enumerate(widths)]
        heapq.heapify(queue)
        tick, tries = len(queue), 0
        while queue and tries < rounds:
            tries += 1
            if tries % 40 == 0:
                log("pass", tries, "waiting", len(queue))
            _, _, net = heapq.heappop(queue)
            w = widths[net]
            paths = self.route(net, w)
            if paths is None:
                paths = self.route(net, w, penalty=4.0 + tries * 0.15)
                if paths is None:
                    log("no path at all for", net)
                    return [net] + [q[2] for q in queue]
                for other in self.crossed(net, paths, w):
                    if other in locked:
                        continue
                    for l, _, mask, _ in self.tracks.get(other, []):
                        self.history[l][mask] += 0.6
                    self.rip(other)
                    tick += 1
                    heapq.heappush(queue, (1000 + tick, tick, other))
            self.commit(net, paths, w)
        log("router passes", tries, "unrouted", [q[2] for q in queue])
        return [q[2] for q in queue]
