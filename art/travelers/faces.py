import sys
from PIL import Image,ImageDraw,ImageFont
def get(key,old=False):
 d={'__name__':'proof'}
 sys.argv=["",key]
 exec(open('src/proof.py').read().replace("file='out/","file='../v8/out/" if old else "file='out/").replace("Image.open('paint/","Image.open('../v8/paint/" if old else "Image.open('paint/"),d)
 return d['view']
def row(id,L=298):
 a=Image.new('RGB',(5*L,L))
 for k,(suffix,angle) in enumerate([('',0),('_sculpt',0),('',0),('_sculpt',60),('_sculpt',90)]):
  a.paste(get(id+suffix,k==0)(2*L,2*L,.355,1.573,angle),(k*L,0))
 return a
if __name__=='__main__':
 ids=sys.argv[1:]
 im=Image.new('RGB',(1250,250*len(ids)))
 for j,i in enumerate(ids):im.paste(row(i,250),(0,250*j))
 im.save('/tmp/f.jpg',quality=95)
