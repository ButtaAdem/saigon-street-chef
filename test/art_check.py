"""T139. Every name on the art list is there, inside its picture and not empty, and ART.md says where it came from."""
import json, os, re, sys
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
A = lambda *p: os.path.join(ROOT, 'assets', *p)
ok = []
def say(good, text): print(('ok    ' if good else 'FAIL  ') + text); ok.append(bool(good))

PEOPLE = 'student driver tourist office mom kid auntie_c'.split()
FACES = 'happy wait worried angry eat blink'.split()
KITCHEN = [f'cust_{p}_{x}' for p in PEOPLE for x in ['body', 'head'] + FACES] + '''
bike_couple bike_man bike_woman dish_pho dish_banhmi dish_buncha dish_goicuon dish_caphe dish_trada
bowl_empty bowl_noodles bowl_broth beef_slices herb_pinch noodle_clump noodle_soggy
oven bread_whole bread_toasted bread_burnt bread_open fill_pate fill_mayo fill_chalua fill_dochua fill_cucumber fill_cilantro
tub_pork tub_bun skewer_raw skewer_cooked skewer_burnt patty_raw patty_cooked patty_burnt buncha_plate buncha_bun buncha_pork buncha_herbs
mat ricepaper ricepaper_stack tub_shrimp water_bowl roll_lettuce roll_bun roll_shrimp roll_half roll_done
phin glass_empty glass_milk glass_coffee milk_can serve_tray
chili_bottle lime trash_open money_pile coin cash star star_empty lucky_cat lucky_cat_arm trophy chef auntie lantern_red lantern_yellow lantern_blue lock
up_pot_1 up_pot_2 up_pot_3 up_grill_1 up_grill_2 up_grill_3 up_banhmi_1 up_banhmi_2 up_banhmi_3 up_coffee_1 up_coffee_2 up_coffee_3 up_fan up_trada up_dochua boost_chili boost_tea boost_cash'''.split()
DELIVERY = '''ob_scooter_red ob_scooter_white ob_driver_back ob_dog_1 ob_dog_2 ob_cone ob_pothole sd_tree sd_plant sd_cart sd_parked sd_parked_red sd_pole sd_table sd_cat
customer_vy customer_vy_happy customer_man customer_grandma pin arrow_turn xeom_side xeom_speed thermal_box helmet'''.split()

PEOPLE13 = 'student office driver tourist mom kid auntie_c na tuan hoa minh ben tu'.split()
REG = 'na tuan hoa minh ben tu'.split()
GEAR = 'gear_pot_1 gear_pot_2 gear_pot_3 gear_grill_1 gear_grill_2 gear_grill_3 gear_oven_1 gear_oven_2 gear_oven_3 gear_coffee_1 gear_coffee_2 gear_coffee_3 gear_fan gear_fan_blades gear_cooler gear_dochua gear_cane gear_cane_wheel gear_rice gear_jug'.split()
DECO = 'deco_wood deco_neon deco_neon_on deco_lanterns deco_bulbs deco_bulbs_on deco_plants deco_board deco_bamboo_table deco_bamboo_stool deco_cloth sea_tree sea_santa sea_mai sea_lixi'.split()
FX = ('fx_heart fx_note fx_sweat fx_anger fx_thumb fx_ribbon fx_gift_1 fx_gift_2 fx_gift_3 fx_dust_1 fx_dust_2 fx_dust_3 fx_smokeface fx_leaf_1 fx_leaf_2 fx_leaf_3 fx_bird_1 fx_bird_2 fx_drop fx_bag fx_steam_1 fx_steam_2 fx_steam_3 stamp_perfect stamp_ngon place_alley place_market place_river '
      + ' '.join(f'fx_confetti_{i}' for i in range(1, 7)) + ' ' + ' '.join(f'badge_{i}' for i in range(1, 21))).split()
FOOD2 = ('tub_rice tub_egg chop_raw chop_cooked chop_burnt tam_plate tam_rice tam_chop tam_egg tam_pickle dish_comtam cane_stick mia_glass mia_half dish_nuocmia ' + ' '.join('hero_' + d for d in 'pho banhmi buncha goicuon caphe trada comtam nuocmia'.split())).split()
WALKERS = [f'walk_{p}_{i}' for p in PEOPLE13 for i in range(8)] + [f'{x}_{p}' for p in PEOPLE13 for x in ('stand', 'hop', 'cheer')]
SEATED = [f'cust_{p}_{x}' for p in REG for x in ['body', 'head', 'joy'] + FACES] + [f'cust_{p}_joy' for p in PEOPLE] + [f'photo_{p}' for p in REG] + [f'cust_{p}_sit' for p in PEOPLE13] + [f'sarm_{p}_{x}' for p in PEOPLE13 for x in ('rest', 'eat0', 'eat1', 'tap', 'thumb', 'wave_up', 'wave_fore')]
RIDERS = 'ob_scooter_red ob_scooter_white ob_driver_back ob_dog_1 ob_dog_2 sd_tree sd_pole customer_na customer_na_happy customer_hoa customer_hoa_happy customer_tu customer_tu_happy'.split()
# From the UI pass: cloths for what opens later, the tray, everything on the map, Cô Ba and the chef
PROPS = ('cover_pot cover_flat cover_glass cover_jug tray_wood ' + ' '.join(f'map_tube{i}' for i in range(1, 6)) + ' map_house1 map_house2 map_house3 map_stall1 map_stall2 map_stall3 map_church map_pagoda map_palm map_boat map_boat2 map_pond map_bush auntie chef').split()
SHEETS = [('props', PROPS), ('kitchen', KITCHEN), ('delivery', DELIVERY), ('people', WALKERS), ('regulars', SEATED), ('riders', RIDERS), ('gear', GEAR), ('decor', DECO), ('fx', FX), ('food2', FOOD2)]
for sheet, names in SHEETS:
    info = json.load(open(A(sheet + '.json'))); info = info.get('sprites', info); img = Image.open(A(sheet + '.webp')).convert('RGBA')
    missing = [n for n in names if n not in info]
    say(not missing, f'{sheet}: all {len(names)} names on the list are there {missing[:5]}')
    outside, empty = [], []
    for n in names:
        s = info.get(n)
        if not s: continue
        if s['x'] < 0 or s['y'] < 0 or s['x'] + s['w'] > img.width + 1 or s['y'] + s['h'] > img.height + 1: outside.append(n)
        a = img.crop((int(s['x']), int(s['y']), int(s['x'] + s['w']), int(s['y'] + s['h']))).getchannel('A').histogram()
        if sum(a[128:]) < 0.002 * s['w'] * s['h'] or sum(a[128:]) < 40: empty.append(n)
    say(not outside, f'{sheet}: every piece is inside the picture {outside[:5]}')
    say(not empty, f'{sheet}: no piece is empty {empty[:5]}')

PARTS = ('day', 'night')
SIZES = {'title-clean.webp': (2688, 1512), 'thumb.png': (1200, 630), 'shop-room.webp': None, 'cockpit.webp': None}
SIZES.update({f'{n}-{q}.webp': None for n in ('facade', 'sky', 'stall', 'awning', 'furniture', 'furniture-bamboo') for q in PARTS})
SIZES.update({f'street-{pl}-{q}.webp': None for pl, qs in (('alley', PARTS), ('market', PARTS), ('river', ('day', 'sunset', 'night'))) for q in qs})
bad = []
for f, size in SIZES.items():
    if not os.path.exists(A(f)) or (size and Image.open(A(f)).size != size): bad.append(f)
say(not bad, f'the {len(SIZES)} big pictures are there in the right size {bad}')
cock = json.load(open(A('delivery.json'))).get('cockpit', {})
say(all(k in cock for k in ('phone', 'needle', 'mirrors')), 'the cockpit says where the phone, needle and mirrors are')

text = open(A('ART.md')).read()
say('UI pass' in text and all(f in text for f in ('props.webp', 'shop-room.webp', 'facade-day', 'title-clean')), 'ART.md says what the UI pass changed and where that came from')
shipped = sorted(f for f in os.listdir(A()) if f.endswith(('.webp', '.png'))); unknown = [f for f in shipped if f not in SIZES and f.split('.')[0] not in [n for n, _ in SHEETS]]
say(not unknown, f'every one of the {len(shipped)} picture files is on this list {unknown}')
say(all(f.split('.')[0].split('-')[0] in text for f in SIZES), 'ART.md lists every picture')
say(re.search(r'where it came from', text, re.I) and 'Assets/reference' in text and 'No outside art' in text, 'ART.md says where each piece came from')
print('PASS' if all(ok) else 'FAIL', f'({sum(ok)} of {len(ok)})')
sys.exit(0 if all(ok) else 1)
