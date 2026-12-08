# lightmap.npy -> sRGB JPG (light denoise), villa.gltf + bin -> one villa.json
import numpy as np, json, base64, os, sys
from PIL import Image, ImageFilter
d = sys.argv[1]
px = np.load(os.path.join(d, 'lightmap.npy'))
srgb = np.where(px <= 0.0031308, px * 12.92, 1.055 * np.power(np.clip(px, 0, None), 1 / 2.4) - 0.055)
im = Image.fromarray((np.clip(srgb, 0, 1) * 255 + 0.5).astype(np.uint8))
im = im.filter(ImageFilter.MedianFilter(3))  # removes leftover sample noise
im.save(os.path.join(d, 'lightmap.jpg'), quality=90)
im.resize((1024, 1024), Image.LANCZOS).save(os.path.join(d, 'lightmap_1k.jpg'), quality=90)
g = json.load(open(os.path.join(d, 'villa.gltf')))
for b in g['buffers']:
    b['uri'] = 'data:application/octet-stream;base64,' + base64.b64encode(open(os.path.join(d, b['uri']), 'rb').read()).decode()
json.dump(g, open(os.path.join(d, 'villa.json'), 'w'))
for f in ('villa.gltf', 'villa.bin', 'lightmap.npy'): os.remove(os.path.join(d, f))
print('mats', [m['name'] for m in g['materials']], 'mean', float(px.mean()), 'max', float(px.max()))
