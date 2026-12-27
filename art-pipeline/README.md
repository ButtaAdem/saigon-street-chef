# Art pipeline

Makes everything in `../assets/` from the pictures in `Assets/reference/`. Python 3, all free.

`pip install numpy opencv-python pillow torch cairocffi onnxruntime fonttools brotli`

## Models (not in this folder, download them yourself into `models/`, see Folder below)

- `big-lama.pt` erases things: https://github.com/enesmsahin/simple-lama-inpainting/releases/tag/v0.1.0
- `esrgan-anime.pth` (RealESRGAN_x4plus_anime_6B.pth, renamed) sharpens 4x: https://github.com/xinntao/Real-ESRGAN/releases/tag/v0.2.2.4
- `isnet-anime.onnx`, `isnet-general.onnx` (isnet-general-use.onnx, renamed) cut people out: https://github.com/danielgatis/rembg/releases

Check that you got the same files, with `sha256sum models/*`:

| File | SHA-256 |
|---|---|
| `big-lama.pt` | `7ba7aa7ac37a4d41fdbbeba3a2af7ead18058552997e3a3cd1a3b2210c9e6b4c` |
| `esrgan-anime.pth` | `f872d837d3c90ed2e05227bed711af5671a6fd1c9f7d7e91c911a61f155e99da` |
| `isnet-anime.onnx` | `f15622d853e8260172812b657053460e20806f04b9e05147d49af7bed31a6e99` |
| `isnet-general.onnx` | `60920e99c45464f2ba57bee2ad08c919a52bbf852739e96947fbb4358c0d964a` |

## Folder

There is one setting, `ART_HOME`. It's the folder the scripts work in. Without it they use `art-pipeline/local/`, which git ignores.

```
export ART_HOME=/path/to/your/folder
```

Put the pictures in `reference/` and the models in `models/` inside that folder. The scripts make the rest: `up/`, `work/`, `v/` and `check/`. The finished art always goes to `../assets/`.

## Order

| Step | Does |
|---|---|
| `step0_upscale.py` | sharpens all reference pictures 4x |
| `step1_plate_1x.py day abcd`, `night abc` | erases people, food, tickets and text |
| `step1b_sharpen.py day`, `night` | sharpens the erased picture |
| `step2_furniture.py` | clean tables and stools |
| `step3_plate_day.py`, `step4_plate_night.py` | repaint what erasing can't fix, put it together |
| `step5_run.py` | customers: body, head, hands, six faces each |
| `step6_items.py` | food, tools, shop, street bikes |
| `step8_up16.py`, `step9_street.py`, `step10_facades.py` | delivery sprites, cockpit, walls, skies |
| `step7_pack.py`, `step7_pack.py delivery` | packs the two sheets and writes the json |
| `step11_export.py` | saves the plates as webp |
| `step12_title.py` | title picture and thumb |
| `check_scenes.py` | test pictures made only from the finished files |

`ai.py` = erase and sharpen. `cut.py` = cut-outs. `draw.py` = drawing helpers.
