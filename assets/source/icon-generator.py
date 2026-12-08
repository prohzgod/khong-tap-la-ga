import sys
HEAD = ("M360 520 C380 390 480 300 612 300 C765 300 862 412 862 562 C862 652 842 722 812 772 "
        "Q802 842 732 822 Q702 882 632 846 Q590 898 532 852 Q482 884 450 822 "
        "C402 792 372 722 364 662 Z")
COMB = ("M466 342 C430 285 470 238 520 262 C522 198 594 192 604 252 C622 196 698 206 686 270 "
        "C728 244 772 290 742 334 C700 352 520 364 466 342 Z")
BEAK_UP = "M376 536 C330 540 272 566 236 602 L376 604 Z"
BEAK_LO = "M376 604 L252 608 C288 636 334 646 376 642 Z"
WATTLE = "M384 640 C348 664 340 744 388 758 C430 768 440 690 414 644 Z"
BROW = "M408 432 C450 432 500 448 528 470 L518 492 C490 474 446 462 404 462 Z"

def chicken(scale=1, tx=0, ty=0, brow=False, outline=None, mono=None):
    t = f'translate({tx} {ty}) translate(512 512) scale({scale}) translate(-512 -512)'
    if mono:
        cut = f'<circle cx="474" cy="482" r="32" fill="#000"/>' + (f'<path d="{BROW}" fill="#000"/>' if brow else '') \
              + '<path d="M376 604 L262 606" stroke="#000" stroke-width="14" stroke-linecap="round"/>' \
              + '<path d="M376 540 L376 650" stroke="#000" stroke-width="10"/>'
        return (f'<mask id="mk"><rect x="-2000" y="-2000" width="6000" height="6000" fill="#fff"/><g transform="{t}">{cut}</g></mask>'
                f'<g mask="url(#mk)"><g transform="{t}" fill="{mono}"><path d="{COMB}"/><path d="{HEAD}"/>'
                f'<path d="{BEAK_UP}"/><path d="{BEAK_LO}"/><path d="{WATTLE}"/></g></g>')
    o = ''
    if outline:
        sw = 34
        o = (f'<g fill="{outline}" stroke="{outline}" stroke-width="{sw}" stroke-linejoin="round">'
             f'<path d="{COMB}"/><path d="{HEAD}"/><path d="{BEAK_UP}"/><path d="{BEAK_LO}"/><path d="{WATTLE}"/></g>')
    return (f'<g transform="{t}">{o}'
      f'<path d="{COMB}" fill="url(#comb)"/>'
      f'<path d="{HEAD}" fill="url(#head)"/>'
      # bóng gáy
      f'<path d="M760 360 C840 430 866 520 860 600 C850 700 820 760 790 800 Q760 840 730 822 C790 740 820 640 800 520 C792 450 780 400 760 360 Z" fill="#000" opacity="0.07"/>'
      # má hồng
      f'<ellipse cx="560" cy="590" rx="46" ry="30" fill="#FF6B6B" opacity="0.35"/>'
      f'<path d="{BEAK_UP}" fill="url(#beak)"/><path d="{BEAK_LO}" fill="#E8890F"/>'
      f'<path d="{WATTLE}" fill="url(#comb)"/>'
      f'<circle cx="474" cy="482" r="32" fill="#0B0B0B"/><circle cx="486" cy="470" r="11" fill="#fff"/>'
      + (f'<path d="{BROW}" fill="#0B0B0B"/>' if brow else '') + '</g>')

DEFS = ('<defs>'
  '<linearGradient id="head" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E6DFD3"/></linearGradient>'
  '<linearGradient id="comb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF3B30"/><stop offset="1" stop-color="#C40E0E"/></linearGradient>'
  '<linearGradient id="beak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD24A"/><stop offset="1" stop-color="#FFB020"/></linearGradient>'
  '<radialGradient id="dark" cx="50%" cy="48%" r="62%"><stop offset="0" stop-color="#4A0505"/><stop offset="0.55" stop-color="#170303"/><stop offset="1" stop-color="#070707"/></radialGradient>'
  '<radialGradient id="red" cx="40%" cy="35%" r="80%"><stop offset="0" stop-color="#FF3B2F"/><stop offset="1" stop-color="#A80000"/></radialGradient>'
  '</defs>')
svg = lambda body: f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">{DEFS}{body}</svg>'
BG = {'dark': '<rect width="1024" height="1024" fill="url(#dark)"/>', 'red': '<rect width="1024" height="1024" fill="url(#red)"/>'}

OPTS = {
  'A': dict(bg='dark', brow=False, outline=None),
  'B': dict(bg='dark', brow=True,  outline=None),
  'C': dict(bg='red',  brow=True,  outline='#0B0B0B'),
}
if __name__ == '__main__':
    for k, o in OPTS.items():
        open(f'opt{k}.svg', 'w').write(svg(BG[o['bg']] + chicken(1.05, -8, -40, o['brow'], o['outline'])))
        open(f'opt{k}_fg.svg', 'w').write(svg(chicken(0.64, 0, -26, o['brow'], o['outline'])))
        open(f'opt{k}_bg.svg', 'w').write(svg(BG[o['bg']]))
    open('notif3.svg','w').write(svg(chicken(1.1, 0, -40, True, mono='#fff')))

def export_B():
    o = OPTS['B']
    out = {
      'B_icon.svg':   svg(BG['dark'] + chicken(1.05, -8, -40, True)),
      'B_fg.svg':     svg(chicken(0.64, 0, -26, True)),
      'B_bg.svg':     svg(BG['dark']),
      'B_mono.svg':   svg(chicken(0.64, 0, -26, True, mono='#fff')),
      'B_notif.svg':  svg(chicken(1.1, 0, -40, True, mono='#fff')),
      'B_splash.svg': svg(chicken(0.85, 0, -30, True)),
    }
    for k, v in out.items(): open(k, 'w').write(v)
