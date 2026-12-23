"""Packs the baked pictures into sprite sheets.  python pack.py <raw dir> <public dir> <manifest dir> [set name part]"""
import glob, json, os, re, sys
from PIL import Image

raw, public, manifest = sys.argv[1:4]
wanted = sys.argv[4] if len(sys.argv) > 4 else ''
os.makedirs(public, exist_ok=True)
os.makedirs(manifest, exist_ok=True)
SHEETS = {
    'speaker': [('core', r'^(closed|lower|up-|wheel|flat-)')],
    'speaker-wide': [('wide', r'^(open-w-|tip-w-)')],
    'speaker-portrait': [('portrait', r'^(open-p-|tip-p-)')],
    'headphones-wide': [('phones-w1', r'^phones-w-([0-9]|[1-4][0-9]|5[0-3])$'), ('phones-w2', r'^phones-w-(5[4-9]|[6-9][0-9]|1[0-9][0-9])$')],
    'headphones-portrait': [('phones-p', r'^phones-p-')],
}
keys = [os.path.basename(p)[:-4] for p in glob.glob(os.path.join(raw, '*.png'))]
number = lambda k: [int(x) if x.isdigit() else x for x in re.split(r'(\d+)', k)]


def shelves(items, width):
    """Simple shelf packing: tallest first. Returns positions and the height used."""
    x = y = row = 0
    at = {}
    for key, im, *_ in sorted(items, key=lambda i: -i[1].height):
        if x + im.width > width:
            x, y, row = 0, y + row + 2, 0
        at[key] = (x, y)
        x, row = x + im.width + 2, max(row, im.height)
    return at, y + row


for name, sheets in SHEETS.items():
    if wanted not in name:
        continue
    data = {'sheets': [], 'sprites': {}, 'anchors': {}}
    for index, (sheet, pattern) in enumerate(sheets):
        items = []
        for key in sorted((k for k in keys if re.match(pattern, k)), key=number):
            meta = json.load(open(os.path.join(raw, key + '.json')))
            im = Image.open(os.path.join(raw, key + '.png')).convert('RGBa')
            im = im.resize((im.width // 2, im.height // 2), Image.BOX).convert('RGBA')
            box = im.getchannel('A').point(lambda a: 255 if a > 2 else 0).getbbox()
            items.append((key, im.crop(box), im.width / 2 - box[0], im.height / 2 - box[1], meta))
        if not items:
            continue
        area = sum(i[1].width * i[1].height for i in items)
        best = min((shelves(items, w) + (w,) for w in range(1200, 4097, 64) if w >= max(i[1].width for i in items)),
                   key=lambda r: (max(r[1], r[2]) > 4096, r[1] * r[2]))
        at, height, width = best
        page = Image.new('RGBA', (width, height))
        for key, im, ox, oy, meta in items:
            page.paste(im, at[key])
            data['sprites'][key] = [index, *at[key], im.width, im.height, round(ox, 1), round(oy, 1), meta['ppu']]
            if meta.get('extra'):
                data['anchors'][key] = {k: [round(v[0], 3), round(v[1], 3)] for k, v in meta['extra'].items()}
        path = os.path.join(public, sheet + '.webp')
        page.save(path, quality=84, alpha_quality=88, method=5)
        data['sheets'].append('/assets/film/' + sheet + '.webp')
        print(sheet, page.size, f'{len(items)} sprites, used {area / width / height:.0%}, {os.path.getsize(path) // 1024} KB')
    if not data['anchors']:
        del data['anchors']
    json.dump(data, open(os.path.join(manifest, name + '.json'), 'w', newline='\n'), separators=(',', ':'))
