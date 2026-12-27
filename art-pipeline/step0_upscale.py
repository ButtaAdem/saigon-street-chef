"""Step 0: sharpen every reference picture 4x (Real-ESRGAN anime). Slow, about 2 minutes each on 2 cores."""
import sys,cv2,time,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import ai
from paths import HOME, ASSETS
R=HOME+'reference/'; O=HOME+'up/'
for n in sys.argv[1:] or ['mockup-day-kitchen','mockup-night-kitchen','sheet-dining-delivery','sheet-kitchen','sheet-upgrades','mockup-delivery']:
    t=time.time(); im=cv2.cvtColor(cv2.imread(R+n+'.jpg'),cv2.COLOR_BGR2RGB)
    cv2.imwrite(O+n+'.png',cv2.cvtColor(ai.up4(im),cv2.COLOR_RGB2BGR),[cv2.IMWRITE_PNG_COMPRESSION,1]); print(n,round(time.time()-t),flush=True)
