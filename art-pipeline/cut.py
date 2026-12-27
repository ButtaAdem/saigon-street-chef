"""Cut-out tools: ISNet mattes (onnx) plus outline tricks for cartoon art."""
from paths import HOME, ASSETS
import numpy as np, cv2, onnxruntime as ort
M=HOME+'models/'; _s={}
def isnet(rgb,model='isnet-anime',size=1024):
    """rgb uint8 -> soft matte 0..1 the size of the picture."""
    if model not in _s:
        o=ort.SessionOptions(); o.intra_op_num_threads=2; _s[model]=ort.InferenceSession(M+model+'.onnx',o,providers=['CPUExecutionProvider'])
    s=_s[model]; h,w=rgb.shape[:2]; k=size/max(h,w); nh,nw=round(h*k),round(w*k)
    c=np.zeros((size,size,3),np.float32); y,x=(size-nh)//2,(size-nw)//2
    r=cv2.resize(rgb,(nw,nh),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    if model!='isnet-anime': c[:]=0.5
    c[y:y+nh,x:x+nw]=r
    t=(c-0.5) if model!='isnet-anime' else (c-np.array([.485,.456,.406],np.float32))
    o=s.run(None,{s.get_inputs()[0].name:t.transpose(2,0,1)[None].astype(np.float32)})[0][0,0]
    o=(o-o.min())/(o.max()-o.min()+1e-6)
    return cv2.resize(o[y:y+nh,x:x+nw],(w,h),interpolation=cv2.INTER_LINEAR)
