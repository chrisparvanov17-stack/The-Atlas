# depth of a painting: near = 1, far = 0; written as a grey picture next to it
import sys,torch,numpy as np
from PIL import Image
from transformers import AutoModelForDepthEstimation,AutoImageProcessor
torch.set_num_threads(2);P='/tmp/n/depth';m=AutoModelForDepthEstimation.from_pretrained(P).eval();pr=AutoImageProcessor.from_pretrained(P)
for f in sys.argv[2:]:
    im=Image.open(f).convert('RGB');i=pr(images=im,return_tensors='pt',size={'height':518,'width':924})
    with torch.inference_mode(): d=m(**i).predicted_depth[None]
    d=torch.nn.functional.interpolate(d,size=(im.height,im.width),mode='bicubic')[0,0].numpy();d=(d-d.min())/(d.max()-d.min())
    n=f.split('/')[-1].rsplit('.',1)[0];Image.fromarray((d*255).round().astype('uint8')).save(f'{sys.argv[1]}/{n}_d.png');print(n,flush=True)
