import sys
from PIL import Image
n=sys.argv[1:];o=Image.new('RGB',(1560,820*len(n)))
for i,q in enumerate(n):o.paste(Image.open('/tmp/h/%s.jpg'%q),(0,820*i))
o.save('/tmp/h/two.jpg')
