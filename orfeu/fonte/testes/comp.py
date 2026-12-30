import sys
from PIL import Image
a=[Image.open('/tmp/t_%s_%s.png'%(sys.argv[1],i)) for i in sys.argv[2].split(',')]; c=int(sys.argv[3]); f=float(sys.argv[4]); a=[i.resize((int(i.width*f),int(i.height*f)),Image.LANCZOS) for i in a]; W=a[0].width+8;H=max(i.height for i in a)+8
im=Image.new('RGB',(W*c,H*((len(a)+c-1)//c)),'white')
for k,i in enumerate(a): im.paste(i,((k%c)*W,(k//c)*H))
im.save('/tmp/comp.png')
