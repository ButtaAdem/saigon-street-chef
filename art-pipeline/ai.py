"""Free art tools: LaMa (erase things from a picture) and Real-ESRGAN anime (sharp 4x upscaling)."""
from paths import HOME, ASSETS
import numpy as np, torch, cv2
import torch.nn as nn, torch.nn.functional as F
torch.set_grad_enabled(False)
M=HOME+'models/'
_l=_e=None
def lama(rgb, mask, dilate=0):
    """rgb uint8 HxWx3, mask uint8 HxW (>0 = erase). Returns uint8 RGB, untouched outside the mask."""
    global _l
    if _l is None: _l=torch.jit.load(M+'big-lama.pt',map_location='cpu').eval()
    if dilate: mask=cv2.dilate(mask,np.ones((dilate,dilate),np.uint8))
    h,w=rgb.shape[:2]; H,W=(h+7)//8*8,(w+7)//8*8
    a=cv2.copyMakeBorder(rgb,0,H-h,0,W-w,cv2.BORDER_REFLECT)
    m=cv2.copyMakeBorder(mask,0,H-h,0,W-w,cv2.BORDER_REFLECT)
    t=torch.from_numpy(a.copy()).permute(2,0,1)[None].float()/255
    k=(torch.from_numpy(m.copy())[None,None]>0).float()
    o=_l(t,k)[0].permute(1,2,0).numpy()[:h,:w]
    o=np.clip(o*255,0,255).astype(np.uint8)
    s=cv2.GaussianBlur((mask>0).astype(np.float32),(5,5),0)[...,None]
    s=np.maximum(s,(mask>0)[...,None])
    return (rgb*(1-s)+o*s).astype(np.uint8)
class RDB(nn.Module):
    def __init__(s,n=64,g=32):
        super().__init__()
        for i in range(5): setattr(s,f'conv{i+1}',nn.Conv2d(n+i*g,g if i<4 else n,3,1,1))
    def forward(s,x):
        l=lambda t:F.leaky_relu(t,0.2); f=[x]
        for i in range(4): f.append(l(getattr(s,f'conv{i+1}')(torch.cat(f,1))))
        return s.conv5(torch.cat(f,1))*0.2+x
class RRDB(nn.Module):
    def __init__(s):
        super().__init__(); s.rdb1,s.rdb2,s.rdb3=RDB(),RDB(),RDB()
    def forward(s,x): return s.rdb3(s.rdb2(s.rdb1(x)))*0.2+x
class Net(nn.Module):
    def __init__(s,b=6):
        super().__init__(); c=lambda a,b:nn.Conv2d(a,b,3,1,1)
        s.conv_first=c(3,64); s.body=nn.Sequential(*[RRDB() for _ in range(b)]); s.conv_body=c(64,64)
        s.conv_up1=c(64,64); s.conv_up2=c(64,64); s.conv_hr=c(64,64); s.conv_last=c(64,3)
    def forward(s,x):
        l=lambda t:F.leaky_relu(t,0.2)
        f=s.conv_first(x); f=f+s.conv_body(s.body(f))
        f=l(s.conv_up1(F.interpolate(f,scale_factor=2,mode='nearest')))
        f=l(s.conv_up2(F.interpolate(f,scale_factor=2,mode='nearest')))
        return s.conv_last(l(s.conv_hr(f)))
def up4(rgb,tile=256,pad=12):
    """4x upscale, tiled."""
    global _e
    if _e is None:
        _e=Net(); d=torch.load(M+'esrgan-anime.pth',map_location='cpu',weights_only=True); _e.load_state_dict(d.get('params_ema',d)); _e.eval()
    h,w=rgb.shape[:2]; out=np.zeros((h*4,w*4,3),np.uint8)
    p=cv2.copyMakeBorder(rgb,pad,pad,pad,pad,cv2.BORDER_REFLECT)
    for y in range(0,h,tile):
        for x in range(0,w,tile):
            th,tw=min(tile,h-y),min(tile,w-x)
            t=torch.from_numpy(p[y:y+th+2*pad,x:x+tw+2*pad].copy()).permute(2,0,1)[None].float()/255
            o=(_e(t)[0].permute(1,2,0).numpy().clip(0,1)*255).round().astype(np.uint8)
            out[y*4:(y+th)*4,x*4:(x+tw)*4]=o[pad*4:(pad+th)*4,pad*4:(pad+tw)*4]
    return out
