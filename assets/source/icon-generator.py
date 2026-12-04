# Sinh các SVG từ một bản vẽ gà duy nhất
import sys
def head(scale=1.0, tx=0, ty=0, mono=None):
    """mono=None: màu đầy đủ; mono='#fff': hình bóng một màu (khoét mắt/miệng trong suốt)"""
    def c(col): return mono if mono else col
    g = []
    g.append(f'<g transform="translate({tx} {ty}) translate(512 512) scale({scale}) translate(-512 -512)">')
    if mono:
        g.append('<mask id="m"><rect x="0" y="0" width="1024" height="1024" fill="#fff"/>'
                 # mắt + lông mày + miệng khoét rỗng
                 '<path d="M352 470 L470 520 L462 548 L340 500 Z" fill="#000"/>'
                 '<path d="M672 470 L554 520 L562 548 L684 500 Z" fill="#000"/>'
                 '<circle cx="420" cy="572" r="30" fill="#000"/><circle cx="604" cy="572" r="30" fill="#000"/>'
                 '<rect x="250" y="388" width="524" height="20" fill="#000"/>'
                 '<path d="M444 630 L580 630 L512 702 Z" fill="#000"/>'
                 '</mask><g mask="url(#m)">')
    # mào
    g.append(f'<path d="M400 300 C380 220 450 190 480 250 C480 170 560 160 565 245 C590 180 670 200 640 290 Z" fill="{c("#B30000")}"/>')
    # đầu
    g.append(f'<path d="M512 280 C690 280 770 400 770 560 C770 720 660 800 512 800 C364 800 254 720 254 560 C254 400 334 280 512 280 Z" fill="{c("#F2EDE4")}"/>')
    # băng đô
    g.append(f'<path d="M262 410 C400 370 624 370 762 410 L766 470 C624 432 400 432 258 470 Z" fill="{c("#FF1A1A")}"/>')
    if not mono:
        g.append('<path d="M262 410 C400 370 624 370 762 410 L763 424 C624 386 400 386 261 424 Z" fill="#FF6B4A"/>')
    # đuôi băng đô bay
    g.append(f'<path d="M752 420 C820 380 880 400 930 350 C915 420 860 450 790 455 Z" fill="{c("#FF1A1A")}"/>')
    g.append(f'<path d="M756 450 C830 470 880 520 940 510 C900 560 830 545 770 480 Z" fill="{c("#C40000")}"/>')
    if not mono:
        # lông mày giận
        g.append('<path d="M352 470 L470 520 L462 548 L340 500 Z" fill="#070707"/>')
        g.append('<path d="M672 470 L554 520 L562 548 L684 500 Z" fill="#070707"/>')
        # mắt
        g.append('<circle cx="420" cy="572" r="30" fill="#070707"/><circle cx="604" cy="572" r="30" fill="#070707"/>')
        g.append('<circle cx="430" cy="562" r="9" fill="#fff"/><circle cx="614" cy="562" r="9" fill="#fff"/>')
    # mỏ há (đang quát)
    g.append(f'<path d="M424 608 L600 608 L512 684 Z" fill="{c("#FFC23D")}"/>')
    if not mono:
        g.append('<path d="M444 630 L580 630 L512 702 Z" fill="#3A0000"/>')
    g.append(f'<path d="M460 662 L564 662 L512 742 Z" fill="{c("#FF5A1F")}"/>')
    # yếm
    g.append(f'<path d="M500 728 C470 760 480 812 512 812 C544 812 554 760 524 728 Z" fill="{c("#FF1A1A")}"/>')
    if mono: g.append('</g>')
    g.append('</g>')
    return ''.join(g)

BG = ('<defs><radialGradient id="glow" cx="50%" cy="55%" r="55%">'
      '<stop offset="0" stop-color="#5A0000"/><stop offset="0.6" stop-color="#1A0202"/><stop offset="1" stop-color="#070707"/>'
      '</radialGradient></defs><rect width="1024" height="1024" fill="url(#glow)"/>')
svg = lambda body: f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">{body}</svg>'

files = {
  'icon.svg':          svg(BG + head(1.12, -26, 6)),
  'fg.svg':            svg(head(0.66, -16, 8)),        # adaptive: nằm gọn trong vùng an toàn 66%
  'bg.svg':            svg(BG),
  'mono.svg':          svg(head(0.66, -16, 8, mono='#fff')),
  'notif.svg':         svg(head(1.12, -26, 0, mono='#fff')),
  'splash.svg':        svg(head(0.9, -20, 0)),
}
for k, v in files.items(): open(k, 'w').write(v)
