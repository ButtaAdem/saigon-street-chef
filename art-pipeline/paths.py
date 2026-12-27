"""One setting for every script. ART_HOME is your working folder with reference/ (the pictures) and models/ in it.
The scripts add up/, work/, v/ and check/. Without the setting it is art-pipeline/local/, which git ignores."""
import os
_here = os.path.dirname(os.path.abspath(__file__))
HOME = os.path.join(os.path.abspath(os.environ.get('ART_HOME') or os.path.join(_here, 'local')), '')
ASSETS = os.path.join(os.path.dirname(_here), 'assets', '')
for _d in ('up', 'work', 'v', 'check'): os.makedirs(HOME + _d, exist_ok=True)
