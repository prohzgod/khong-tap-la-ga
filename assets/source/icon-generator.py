# Gà nhìn nghiêng (quay trái), phẳng, đơn giản
def chick(scale=1.0, tx=0, ty=0, mono=None, brow=True):
    c = (lambda col: mono) if mono else (lambda col: col)
    g = [f'<g transform="translate({tx} {ty}) translate(512 512) scale({scale}) translate(-512 -512)">']
    EYE = '<circle cx="455" cy="500" r="34" fill="{f}"/>'
    BROW = '<path d="M390 430 L530 465 L522 495 L382 462 Z" fill="{f}"/>'
    if mono:
        g.append('<mask id="m"><rect width="1024" height="1024" fill="#fff"/>'
                 + EYE.format(f='#000') + (BROW.format(f='#000') if brow else '')
                 + '<path d="M300 590 L372 590" stroke="#000" stroke-width="14"/>'   # khe mỏ
                 + '</mask><g mask="url(#m)">')
    # mào
    g.append(f'<path d="M470 330 C440 250 520 215 545 285 C550 205 640 200 640 280 C670 215 750 240 720 320 C700 360 500 370 470 330 Z" fill="{c("#E01515")}"/>')
    # đầu + cổ (cổ chạy ra mép dưới phải)
    g.append(f'<path d="M600 300 C770 305 870 430 870 590 C870 700 900 820 980 1000 L1120 2200 L540 2200 L540 1000 C530 860 440 790 395 700 C360 640 350 600 352 560 C352 410 460 298 600 300 Z" fill="{c("#F2EDE4")}"/>')
    if not mono:
        # bóng nhẹ phía sau gáy
        g.append('<path d="M770 350 C845 420 872 510 870 600 C868 710 900 820 980 1000 L1120 2200 L960 2200 L860 1000 C800 860 800 760 825 640 C840 540 815 430 770 350 Z" fill="#D9D2C6"/>')
    # mỏ
    g.append(f'<path d="M372 520 L372 660 L240 592 Z" fill="{c("#FFC23D")}"/>')
    if not mono:
        g.append('<path d="M372 592 L372 660 L240 592 Z" fill="#F29A1F"/>')
    # yếm
    g.append(f'<path d="M380 650 C340 680 345 770 395 775 C440 778 450 700 420 655 Z" fill="{c("#E01515")}"/>')
    if not mono:
        g.append(EYE.format(f='#070707') + '<circle cx="466" cy="489" r="10" fill="#fff"/>')
        if brow: g.append(BROW.format(f='#070707'))
    if mono: g.append('</g>')
    g.append('</g>')
    return ''.join(g)

BG = ('<defs><radialGradient id="glow" cx="50%" cy="50%" r="60%">'
      '<stop offset="0" stop-color="#5A0000"/><stop offset="0.6" stop-color="#1A0202"/><stop offset="1" stop-color="#070707"/>'
      '</radialGradient></defs><rect width="1024" height="1024" fill="url(#glow)"/>')
svg = lambda body, clip=False: (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">'
        + ('<clipPath id="cp"><rect width="1024" height="1024"/></clipPath><g clip-path="url(#cp)">' if clip else '<g>') + body + '</g></svg>')

import sys
brow = '--nobrow' not in sys.argv
files = {
  'icon.svg':   svg(BG + chick(1.0, -10, 40, brow=brow), True),
  'fg.svg':     svg(chick(0.6, 0, 20, brow=brow), True),
  'bg.svg':     svg(BG),
  'mono.svg':   svg(chick(0.6, 0, 20, mono='#fff', brow=brow), True),
  'notif.svg':  svg(chick(1.0, 40, 40, mono='#fff', brow=brow), True),
  'splash.svg': svg(chick(0.8, 0, 0, brow=brow), True),
}
for k, v in files.items(): open(k, 'w').write(v)
