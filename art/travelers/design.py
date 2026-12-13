"""Editable ink motifs and shading atlas. Run using Python 3 and Inkscape."""
from math import *
from pathlib import Path
import random,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
palette=['172849 486dba 94d9ee','38121f 9a2720 ff7c3c','211745 6450aa f1affb','193365 4885ab c6efff','602b19 cb7429 ffe37c','0a3030 156550 92d488','752248 d85f88 fbb6cd','121d32 253f69 5caec6','13463e 409c80 cde993','531e28 c24123 ffa949','121c56 3053bc 81e5ff','4a2823 966633 f8dd9a','21194b 57348f d1adff','211b27 724337 d88765','65162e c52423 ff9146','190f35 642e7b d1acf7']
# Each glyph occupies a 200 by 200 ink field.
drawings=[
'M18 54 Q72 57 92 88 Q103 16 170 17 Q111 29 112 95 Q141 94 190 60 L139 105 L189 96 L112 125 Q79 138 56 174 Q63 143 92 115 Q48 109 18 54Z M73 102 Q52 89 37 70 M113 108 L160 92 M103 75 Q88 15 144 25 M69 137 L26 176 M86 135 L54 188',
'M28 59 L110 19 L143 52 L137 72 L155 78 L176 102 L145 124 L124 103 L118 84 L97 85 L54 66 L32 76Z M93 85 L43 163 L56 177 L111 86 M43 52 L73 61 L112 35 M100 143 Q154 135 185 159 Q139 148 90 180 Q114 154 100 143Z',
'M100 9 Q111 87 186 103 Q110 114 100 191 Q86 115 14 103 Q88 86 100 9Z M100 62 L115 102 L100 138 L85 102Z M30 48 Q-3 140 121 161 Q198 161 171 100 M30 48 L68 20 L159 42 L179 71 M153 36 L161 25 L164 38 L179 41 L165 47 L160 59 L155 48 L143 43Z',
'M100 10 L100 190 M64 32 L100 68 L136 32 M62 170 L100 132 L138 170 M24 55 L176 145 M24 145 L176 55 M23 94 L67 80 L56 34 M177 94 L133 80 L144 34 M23 106 L67 120 L56 166 M177 106 L133 120 L144 166 M100 68 L133 80 L133 120 L100 132 L67 120 L67 80Z',
'M100 8 C85 62 66 68 34 34 Q62 81 6 100 Q64 113 34 166 Q86 137 100 192 Q115 134 166 166 Q136 113 194 100 Q139 80 166 34 Q114 64 100 8Z M100 55 A45 45 0 1 0 100.1 55Z M100 74 Q105 95 133 101 Q104 108 100 126 Q96 108 68 101 Q95 94 100 74Z',
'M30 181 C64 110 111 94 166 19 M50 146 C-4 36 83 82 166 19 Q173 157 50 146Z M59 136 Q49 85 64 74 M82 110 Q107 122 144 98 M97 92 L94 62 M120 70 L147 67 M58 159 Q138 184 167 111 Q188 176 58 159Z',
'M101 77 C78 61 62 13 91 12 L101 24 L112 12 Q143 16 101 77Z M124 91 Q143 46 187 70 L177 83 L190 93 Q166 125 124 91Z M113 119 Q175 116 153 170 L138 166 L131 183 Q103 174 113 119Z M87 118 Q96 179 67 180 L65 164 L42 171 Q24 128 87 118Z M75 92 C38 120 3 96 10 84 L28 81 L17 62 Q50 45 75 92Z M99 84 A16 16 0 1 0 99.2 84Z',
'M100 52 A18 18 0 1 1 100.1 52Z M92 52 L92 146 Q51 149 35 116 L55 118 L14 79 L8 136 L22 123 Q38 160 100 186 Q162 160 178 123 L192 136 L186 79 L145 118 L165 116 Q149 149 108 146 L108 52 M54 74 L146 74 M61 83 L139 83',
'M52 51 Q100 30 148 51 L143 65 L124 67 Q116 98 156 116 C216 194 1 194 44 116 Q82 91 76 67 L58 65Z M47 120 Q62 100 98 124 Q123 141 151 119 M100 148 Q117 77 93 30 Q72 3 37 23 Q42 60 91 31 M103 76 Q120 16 176 19 Q163 63 103 76',
'M90 9 Q215 88 141 158 C165 96 91 94 90 9Z M74 48 C-36 128 103 214 139 152 Q95 175 79 135 Q55 98 74 48Z M45 60 Q13 16 24 96 M115 191 Q198 157 181 87 M104 98 Q86 123 113 144 Q141 125 104 98Z',
'M99 171 Q43 110 18 142 Q-3 76 34 64 Q30 26 75 37 Q99 5 125 37 Q169 26 167 64 Q205 76 181 142 Q148 109 99 171Z M99 171 Q27 60 75 37 M99 171 Q171 60 125 37 M99 171 Q24 105 34 64 M99 171 Q175 105 167 64 M99 171 L100 51 M76 176 Q99 193 122 176',
'M99 27 A73 73 0 1 0 99.1 27Z M99 43 A57 57 0 1 0 99.1 43Z M100 54 L100 100 L137 119 M91 100 A9 9 0 1 0 109 100 A9 9 0 1 0 91 100 M47 47 L31 30 L47 17 L62 35 M153 47 L169 30 L153 17 L138 35 M42 147 L24 166 L50 181 L62 162 M158 147 L176 166 L150 181 L138 162',
'M23 30 L85 61 L123 13 L108 73 L187 52 L140 103 L173 107 L102 152 L114 113 L46 135 L64 111 L17 94 L51 87Z M143 32 L65 101 L107 91 L67 181 L138 76 L102 81Z',
'M14 151 L56 75 L76 95 L111 25 L186 151Z M55 150 L81 100 L109 130 L141 87 M70 67 L110 10 L155 62 M32 167 L169 167 L100 190Z M88 76 L111 95 L127 64',
'M100 174 Q82 118 27 80 Q76 103 64 64 Q33 59 11 20 Q87 37 99 84 Q127 11 185 21 Q169 54 135 69 Q126 103 181 64 Q112 132 100 174Z M22 53 L49 73 M88 134 Q34 86 18 122 Q5 148 25 164 Q14 119 54 136 L96 188 M123 138 Q186 87 183 148 Q170 122 148 141 L105 190 M94 68 L100 22 L107 56',
'M129 17 A83 83 0 1 0 181 128 C122 183 20 66 129 17Z M137 40 Q143 77 184 84 Q146 90 137 133 Q128 91 92 84 Q126 79 137 40Z M100 168 Q31 128 54 69 M153 23 L162 36 L173 30 L167 46 L179 55 L158 53Z']
def atlas(k):
 rng=random.Random(116+k)
 base,mid,light=['#'+x for x in palette[k].split()]
 gold='#fff4cc' if k not in (3,7,10,12,15) else '#ecf9ff'
 parts=[];add=parts.append
 add(f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="2048" height="2048" viewBox="0 0 2048 2048">
 <defs>
 <path id="sigil" d="{drawings[k]}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
 <linearGradient id="dye" x1="0" x2=".28" y1="0" y2="1"><stop stop-color="{base}"/><stop offset=".52" stop-color="{mid}"/><stop offset="1" stop-color="{base}"/></linearGradient>
 <linearGradient id="strand" x2="0" y2="1"><stop stop-color="#a08cae"/><stop offset=".23" stop-color="#ede4ff"/><stop offset=".37" stop-color="white"/><stop offset=".61" stop-color="#d8cee8"/><stop offset=".95" stop-color="white"/></linearGradient>
 <radialGradient id="rouge"><stop stop-color="#ff97a8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
 <clipPath id="hem"><rect width="1024" height="1024"/></clipPath>
 <clipPath id="locks"><rect y="1024" width="1024" height="1024"/></clipPath>
 <pattern id="jacquard" patternUnits="userSpaceOnUse" width="256" height="256">
 <path fill="none" stroke="#977797" stroke-width="5" d="M128 0 Q123 116 0 128 Q125 139 128 256 Q132 142 256 128 Q132 115 128 0Z"/>
 <use xlink:href="#sigil" transform="translate(65 65) scale(.63)" stroke="#73516a" stroke-width="8"/>
 <path fill="#9a7282" d="M0 0H46L0 46ZM256 0H210L256 46ZM0 256H46L0 210ZM256 256H210L256 210Z"/>
 </pattern></defs>
 <rect width="2048" height="2048" fill="#fff"/>
 <rect x="1024" width="1024" height="1024" fill="url(#jacquard)" opacity=".365"/>
 <g clip-path="url(#hem)"><rect width="1024" height="1024" fill="url(#dye)"/>
 <rect width="1024" height="1024" fill="url(#jacquard)" opacity=".15"/>''')
 for i in range(95):
  x=rng.randrange(-100,1024)
  add(f'<path fill="{light}" opacity="{rng.uniform(.025,.078):.3f}" d="M{x} 0 q-64 300 0 1030 q-38 -400 36 -1030Z"/>')
 for j in (1,-1):
  add(f'<g transform="translate({0 if j==1 else 1024},0) scale({j},1)"><path d="M0 251 C294 272 226 86 500 61 C319 69 258 170 0 171Z M21 994 C436 985 176 548 426 576 C219 604 425 1004 21 994Z" fill="{light}" opacity=".55"/>')
  add(f'<path d="M35 0 V838 Q42 924 148 926 Q225 906 208 838 C193 774 122 777 116 818 Q112 877 163 848 M59 0 V707 Q88 757 128 713 C215 617 100 538 73 625 M0 951 Q298 981 259 799 C215 676 297 623 366 601" stroke="{gold}" opacity=".82" stroke-width="5" fill="none"/>')
  for q in range(6):
   add(f'<path transform="translate({95+q*25} {602-q*70}) rotate({22-q*8})" fill="{light}" d="M0 0 Q-14 -72 50 -93 Q47 -18 0 0 M0 0 Q17 -34 30 -44 Q6 -9 0 0" fill-rule="evenodd"/>')
  add('</g>')
 add(f'<use xlink:href="#sigil" transform="translate(244 209) scale(2.68)" stroke="{base}" stroke-width="9"/><use xlink:href="#sigil" transform="translate(244 205) scale(2.68)" stroke="{gold}" stroke-width="5"/>')
 for i in range(42):
  x=rng.randrange(42,980);y=rng.randrange(55,982)
  if abs(x-512)<280 and 216<y<741:continue
  add(f'<path d="M{x} {y}l7 15 -7 15 -7 -15Z" fill="{gold}"/>')
 add('</g><g clip-path="url(#locks)"><rect y="1024" width="1024" height="1024" fill="url(#strand)"/>')
 for j in range(255):
  x=rng.randrange(-22,1050);y=1024+rng.randrange(-120,270);w=rng.uniform(1.4,15);a=32*sin(x*.02)+rng.uniform(-15,20)
  color=rng.choice(['#76638a','#fff','#fff','#372549'])
  add(f'<path fill="{color}" opacity="{rng.uniform(.08,.39)}" d="M{x} {y}q{a:.2f} 361 -5 1022 q{a+w:.2f} -523 5 -1022"/>')
 for j in range(110):
  x=rng.randrange(1024);y=1360+int(35*sin(x*.018))+rng.randrange(50)
  add(f'<path fill="white" opacity=".63" d="M{x} {y}l6 -13 9 2 -12 {rng.randrange(14,59)}Z"/>')
 add('</g><g transform="translate(1024,1024)">')
 for x in (264,760):
  add(f'<ellipse cx="{x}" cy="657" rx="188" ry="75" fill="url(#rouge)" opacity=".45"/><ellipse cx="{x}" cy="491" rx="168" ry="83" fill="url(#rouge)" opacity=".36"/>')
  for q in range(6):
   add(f'<path d="M{x+q*9-23} {654+q%2*4} l-9 17" stroke="#ec8a88" opacity=".26" stroke-width="2"/>')
 add('<ellipse cx="512" cy="738" rx="45" ry="32" fill="url(#rouge)" opacity=".25"/></g></svg>')
 p=Path('paint')/('%02d'%k)
 p.with_suffix('.svg').write_text(''.join(parts))
 subprocess.run(['inkscape',str(p)+'.svg','-o',str(p)+'.png'],check=True)
if __name__=='__main__':
 Path('paint').mkdir(exist_ok=True)
 with ThreadPoolExecutor(max_workers=4) as pool:list(pool.map(atlas,range(16)))
