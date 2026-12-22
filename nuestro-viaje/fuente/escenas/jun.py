import sys
from PIL import Image
F=[Image.open('/tmp/claude-0/s/049639084399/scratchpad/bl/out/'+f+'.png').convert('RGB') for f in sys.argv[1:]]; w,h=F[0].size; c=2 if len(F)>1 else 1
M=Image.new('RGB',(w*c,h*((len(F)+c-1)//c)))
for i,a in enumerate(F): M.paste(a,(i%c*w,i//c*h))
M.save('/tmp/claude-0/s/049639084399/scratchpad/bl/m.png')
