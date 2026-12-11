#!/usr/bin/env python3
"""Generate placeholder PNG icons (no dependencies). Placeholder artwork: a sun disc on the theme colour; Sable to replace."""
import struct, zlib, sys, os

def png(size, maskable):
    bg, fg = (11, 61, 92), (255, 196, 61)
    r = size * (0.22 if maskable else 0.30)  # maskable: art inside the central safe zone
    c = size / 2
    rows = []
    for y in range(size):
        row = bytearray([0])
        for x in range(size):
            inside = (x - c) ** 2 + (y - c) ** 2 <= r * r
            row += bytes(fg if inside else bg)
        rows.append(bytes(row))
    raw = b''.join(rows)
    def chunk(t, d):
        return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')

out = sys.argv[1] if len(sys.argv) > 1 else 'public/icons'
os.makedirs(out, exist_ok=True)
for name, size, m in [('icon-192.png', 192, False), ('icon-512.png', 512, False), ('maskable-512.png', 512, True), ('ios-180.png', 180, False)]:
    open(os.path.join(out, name), 'wb').write(png(size, m))
