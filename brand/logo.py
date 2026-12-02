# Sinh logo Smart Personal Caddie: ghim định vị (cá nhân, dẫn đường) chứa quả bóng golf có mạch "thông minh" + tia sáng AI
import math
def svg(bg="#0E5A4F", bg2="#14806E", acc="#F4C430", uid="sc"):
    dots=[];lines=[]
    cx,cy,R=256,222,92
    pts=[]
    for row in range(-3,4):
        for col in range(-3,4):
            x=cx+col*26+(13 if row%2 else 0); y=cy+row*23
            if (x-cx)**2+(y-cy)**2 < (R-12)**2: pts.append((x,y))
    hub=[(cx-52,cy+46),(cx-26,cy),(cx-13,cy-23),(cx+26,cy),(cx+65,cy-23)]
    for x,y in pts:
        on=any(abs(x-a)<1 and abs(y-b)<1 for a,b in hub)
        dots.append(f'<circle cx="{x}" cy="{y}" r="{8 if on else 6}" fill="{acc if on else "#A9CEC4"}"/>')
    path=" L".join(f"{a} {b}" for a,b in hub)
    lines=f'<path d="M{path}" fill="none" stroke="{acc}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
    star=lambda x,y,s:f'<path d="M{x} {y-s}C{x+s*.18} {y-s*.18} {x+s*.18} {y-s*.18} {x+s} {y}C{x+s*.18} {y+s*.18} {x+s*.18} {y+s*.18} {x} {y+s}C{x-s*.18} {y+s*.18} {x-s*.18} {y+s*.18} {x-s} {y}C{x-s*.18} {y-s*.18} {x-s*.18} {y-s*.18} {x} {y-s}Z" fill="{acc}"/>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" aria-hidden="true"><defs><linearGradient id="{uid}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{bg2}"/><stop offset="1" stop-color="{bg}"/></linearGradient><clipPath id="{uid}c"><rect width="512" height="512" rx="112"/></clipPath></defs>
<rect width="512" height="512" rx="112" fill="url(#{uid}g)"/>
<g clip-path="url(#{uid}c)"><path d="M-10 430C110 372 300 368 522 410V522H-10Z" fill="#3FA35B" opacity=".9"/><path d="M-10 470C140 430 330 436 522 462V522H-10Z" fill="#2E8048"/></g>
<ellipse cx="93" cy="440" rx="24" ry="6" fill="#1F5E35"/><rect x="88" y="226" width="10" height="214" rx="5" fill="#fff"/><path d="M98 230L170 258L98 286Z" fill="#E5483F"/><g transform="translate(300 262) scale(.86) translate(-256 -262)"><ellipse cx="256" cy="444" rx="70" ry="14" fill="#000" opacity=".18"/>
<path d="M256 82C170 82 108 146 108 226C108 330 256 440 256 440S404 330 404 226C404 146 342 82 256 82Z" fill="#fff"/>
<circle cx="{cx}" cy="{cy}" r="{R}" fill="#F7FBFA" stroke="#CFE3DE" stroke-width="4"/>
{lines}{''.join(dots)}</g>
{star(436,92,36)}{star(466,160,14)}
</svg>'''
if __name__=="__main__":
    open("logo.svg","w").write(svg())
