// Every line in the game, in English and Vietnamese. {n} gets filled in.
// Dish names are Vietnamese in both. The screens keep their own new lines in src/view/words.js.
import { EN, VI } from '../view/words.js';
import { NAMES, STORIES } from './stories.js';
import { LAST } from '../levels/index.js';

const DISHES = {
  'dish.pho': 'Phở Bò',
  'dish.banhmi': 'Bánh Mì Thập Cẩm',
  'dish.buncha': 'Bún Chả Hà Nội',
  'dish.goicuon': 'Gỏi Cuốn',
  'dish.caphe': 'Cà Phê Sữa Đá',
  'dish.trada': 'Trà Đá',
  'dish.comtam': 'Cơm Tấm Sài Gòn',
  'dish.nuocmia': 'Nước Mía',
  'person.vy': 'Chị Vy',
  'person.man': 'Anh Khoa',
  'person.grandma': 'Bà Năm',
  'person.na': 'Bé Na',
  'person.hoa': 'Cô Hoa',
  'person.tu': 'Ông Tư',
  'pop.ngon': 'Ngon!',
  'pop.delivered': 'Đã giao!',
  'lang.en': 'English',
  'lang.vi': 'Tiếng Việt',
};

// Lines that live somewhere else: names and stories.
function other(l) {
  const out = {};
  for (const id in STORIES) {
    out['reg.' + id] = NAMES[id];
    out['reg.' + id + '.who'] = STORIES[id].who[l];
    for (const n of [1, 3, 5]) out['story.' + id + '.' + n] = STORIES[id][n][l];
  }
  return out;
}

const en = {
  ...DISHES,
  ...other('en'),
  'game.sub': 'Hương Vị Việt',
  'loading': 'Warming up the pot...',
  'play': 'Play',
  'continue': 'Continue',
  'back': 'Back',
  'close': 'Close',

  'who.student': 'Student', 'who.office': 'Office Worker', 'who.driver': 'Xe Ôm Driver',
  'who.tourist': 'Tourist', 'who.mom': 'Mom & Kid',
  'ticket.title': 'Customer {n}',
  'hud.combo': 'x{n} Combo!',
  'hud.endless': 'Endless Kitchen',
  'hud.endlessRide': 'Endless Ride',


  'intro.new': 'NEW', 'intro.customers': '{n} customers', 'intro.stops': '{n} stops',
  'intro.cook': 'Start cooking', 'intro.ride': 'Start riding',

  'station.pho': 'PHỞ STATION', 'station.grill': 'CHARCOAL GRILL', 'station.banhmi': 'BÁNH MÌ STATION',
  'station.drinks': 'DRINKS', 'station.trash': 'TRASH',
  'roll': 'Roll',
  'dripping': 'It drips by itself...',
  'cook.cooking': 'COOKING', 'cook.ready': 'READY!', 'cook.hurry': 'HURRY!',

  'pop.perfect': 'PERFECT!', 'pop.good': 'Good!', 'pop.ok': 'Okay', 'pop.early': 'Too early', 'pop.soggy': 'Soggy',
  'pop.short': 'Too little', 'pop.long': 'Too much', 'pop.flip': 'FLIP!',
  'pop.closing': 'Closing time!', 'pop.newBest': 'New best!', 'pop.go': 'Open!',
  'no.raw': 'Not yet', 'no.full': 'No room', 'no.nobody': 'Nobody ordered it', 'no.hold': 'Hold it!',
  'no.wrong': 'Not mine!', 'no.walkout': 'Too slow!', 'no.notyet': 'Not done yet', 'no.nothing': 'Nothing to put it on', 'no.away': 'Not on the menu today',
  'stamp.perfect': 'Perfect!', 'stamp.ngon': 'Ngon!', 'stamp.ok': 'OK', 'stamp.hmm': 'Hmm...',

  'hand.oven': 'Toast the bread', 'hand.ovenOut': 'Take it out', 'hand.pate': 'Add pâté', 'hand.mayo': 'Add mayo',
  'hand.chalua': 'Add chả lụa', 'hand.dochua': 'Add đồ chua', 'hand.cucumber': 'Add cucumber', 'hand.cilantro': 'Add cilantro',
  'hand.serve': 'Tap to serve', 'hand.jug': 'Pour the tea', 'hand.noodles': 'Drop the noodles', 'hand.basket': 'Into the bowl',
  'hand.beef': 'Add beef', 'hand.herbs': 'Add herbs', 'hand.pot': 'Hold, let go in the green', 'hand.release': 'Let go!',
  'hand.milk': 'Pour the milk', 'hand.phin': 'Start the phin', 'hand.ice': 'Add ice', 'hand.pork': 'Pork on the grill',
  'hand.flip': 'Flip it', 'hand.takeOff': 'Take it off', 'hand.bun': 'Add bún', 'hand.paper': 'Wet the paper',
  'hand.shrimp': 'Add shrimp', 'hand.roll': 'Swipe to roll', 'hand.money': 'Grab the money', 'hand.wait': 'Wait for the green...',
  'hand.chili': 'Add chili', 'hand.lime': 'Add lime', 'hand.trash': 'Throw it out',
  'hand.chop': 'Chop on the grill', 'hand.rice': 'Add rice', 'hand.egg': 'Add the egg', 'hand.cane': 'Hold, let go in the green',

  'ride.heat': 'Food Heat: {n}%', 'ride.customer': 'Customer: {name}',
  'ride.meters': '{n}m', 'ride.ahead': 'AHEAD', 'ride.here': 'BRAKE!', 'ride.closer': 'CLOSER!', 'ride.drop': 'DROP OFF!',
  'ride.go': 'GO! DRIVE!', 'ride.boost': 'BOOST!', 'ride.brake': 'BRAKE', 'ride.speed': 'km/h',
  'ride.crash': 'Ouch!', 'ride.pothole': 'Pothole!', 'ride.missTurn': 'Missed the turn!', 'ride.missStop': 'Missed it! Long way back',
  'ride.cold': 'The food is cold', 'ride.perfect': 'Perfect Delivery!',
  'ride.keepLeft': 'Keep left', 'ride.keepRight': 'Keep right',
  'ride.howSteer': 'Hold left or right to steer', 'ride.ready': 'Green zone ahead, get ready to brake', 'ride.howBrake': 'Now hold the brake!', 'ride.howCloser': 'Let go of the brake and roll into the green',

  'result.over': 'Closed for tonight',
  'result.cold': 'It got cold on the way. Try again!',
  'tip.walkouts': 'Red bars first. Those people are about to leave.', 'tip.late': 'Take food out while the bar is green.', 'tip.toppings': 'Check the toppings on the ticket.',
  'tip.slow': 'Cook ahead, so the next dish is ready.', 'tip.combo': 'Serve the next dish inside 5 seconds. A combo pays extra.', 'tip.bumps': 'Fewer bumps keep the food hot.',
  'tip.longWay': 'A missed turn or stop costs a lot of time.', 'tip.boost': 'Boost when the road is clear.',
  'result.served': 'Dishes served', 'result.combo': 'Best combo', 'result.walkouts': 'Walked out',
  'result.stops': 'Delivered',
  'result.heat': 'Food heat', 'result.crashes': 'Bumps', 'result.time': 'Time',
  'next': 'Next', 'retry': 'Retry', 'map': 'Map', 'shop': 'Shop',

  'map.kitchen': 'Endless Kitchen', 'map.ride': 'Endless Ride',
  'map.best': 'Best {n}',

  'shop.title': "Cô Ba's Shop", 'shop.hello': 'What do you need, dear?', 'shop.thanks': 'Good choice, dear!', 'shop.poor': 'Not enough money yet, dear.',
  'shop.upgrade': 'UPGRADE', 'shop.buy': 'BUY', 'shop.max': 'MAX', 'shop.have': 'Got it', 'shop.level': 'Lv.{n}', 'shop.count': '{n}/3',
  'up.pot': 'Phở Pot', 'up.pot.1': 'Noodles 35% faster', 'up.pot.2': 'A second bowl',
  'up.grill': 'Charcoal Grill', 'up.grill.1': '4 spots, not 2', 'up.grill.2': 'Cooks 25% faster',
  'up.banhmi': 'Bánh Mì Cart', 'up.banhmi.1': 'Toasts 40% faster', 'up.banhmi.2': 'A second bread',
  'up.coffee': 'Coffee Phins', 'up.coffee.1': '3 phins, not 1', 'up.coffee.2': 'Drips 25% faster',
  'up.dochua': 'Đồ Chua Box', 'up.dochua.1': 'Goes on by itself',
  'up.fan': 'Sidewalk Fan', 'up.fan.1': '20% more patience',
  'up.trada': 'Trà Đá Cooler', 'up.trada.1': 'Free tea, 25% more patience',
  'up.fire': 'Bigger Fire', 'up.fire.1': 'Cooks 4% faster', 'up.fire.2': 'Cooks 8% faster', 'up.fire.3': 'Cooks 12% faster', 'up.fire.4': 'Cooks 16% faster', 'up.fire.5': 'Cooks 20% faster',
  'up.rice': 'Rice Cooker', 'up.rice.1': 'Rice goes on by itself',
  'up.cane': 'Cane Motor', 'up.cane.1': 'A much wider green part',
  'up.done': 'All done!',
  'deco.cloth': 'Checkered Cloth', 'deco.wood': 'Wooden Sign', 'deco.plants': 'Potted Plants', 'deco.board': 'Blackboard Menu',
  'deco.bulbs': 'String Lights', 'deco.lanterns': 'Hội An Lanterns', 'deco.bamboo': 'Bamboo Set', 'deco.neon': 'Neon Sign',
  'deco.all': 'Pretty! Everybody waits 2% longer.',
  'boost.chili': 'Speed Chili', 'boost.chili.1': 'Instant cooking, 8 s',
  'boost.tea': 'Tea Freeze', 'boost.tea.1': 'Patience stops, 8 s',
  'boost.cash': 'Cash Ticket', 'boost.cash.1': 'Double money, 10 s',

  'book.title': 'Recipe Book', 'book.locked': 'Opens on day {n}',
  'book.banhmi': 'Toast the bread|Take it out when it is green|Tap the fillings on the ticket|Tap the bread to serve',
  'book.trada': 'Tap the jug|Tap the glass to serve',
  'book.pho': 'Noodles in the basket|Out in the green, into the bowl|Beef and herbs|Hold the pot, let go in the green',
  'book.caphe': 'Pour the milk|Start the phin, it drips by itself|Add ice|Tap the glass to serve',
  'book.buncha': 'Pork on the grill|Flip in the green|Take it off in the green|Add bún and herbs',
  'book.goicuon': 'Wet the rice paper|Bún, cilantro and shrimp|Swipe twice to roll|Tap it to serve',
  'book.comtam': 'Chop on the grill|Flip in the green|Take it off in the green|Add rice, egg and đồ chua',
  'book.nuocmia': 'Hold the press|Let go in the green|Tap the glass to serve',
  'book.tip': 'Tip', 'book.tipText': 'Serve the next dish inside 5 seconds. Every good one pays more, up to x5.',

  'badge.charcoal': 'Charcoal Chef', 'badge.charcoal.how': 'Burn 10 breads',
  'badge.moon': 'Moon Rider', 'badge.moon.how': 'Hit 10 potholes',
  'badge.raccoon': "Raccoon's Best Friend", 'badge.raccoon.how': 'Throw away 15 dishes',
  'badge.trophy': 'Picky Is Happy', 'badge.trophy.how': '3 stars on a night when Ông Tư comes last',
  'badge.heart': 'Family', 'badge.heart.how': 'Get one regular to 5 stars',
  'badge.flame': 'On Fire', 'badge.flame.how': 'Reach combo x5',
  'badge.coins': 'Millionaire', 'badge.coins.how': 'Earn 1,000,000đ in one level',
  'badge.coffee': 'Wide Awake', 'badge.coffee.how': 'Serve 50 cà phê',
  'badge.cane': 'Sweet Tooth', 'badge.cane.how': 'Serve 30 nước mía',
  'badge.helmet': 'Not a Scratch', 'badge.helmet.how': 'Win a ride without a single bump',
  'badge.clock': 'Right on Time', 'badge.clock.how': 'Win 10 kitchens where nobody walks out',
  'badge.star': 'Master Chef', 'badge.star.how': 'Serve 50 dishes with a score of 95 or more',
  'badge.camera': 'Say Cheese', 'badge.camera.how': 'Get the photos of all six regulars',
  'badge.cat': 'Cat Person', 'badge.cat.how': 'Tap the cat 20 times',
  'badge.umbrella': 'Rain or Shine', 'badge.umbrella.how': '3 stars on a rainy level',
  'badge.chili': 'Hot Stuff', 'badge.chili.how': 'Serve 20 dishes with extra chili',
  'badge.bowl': 'Phở Master', 'badge.bowl.how': 'Serve 100 bowls of phở',
  'badge.chopsticks': 'Tasted It All', 'badge.chopsticks.how': 'Serve all eight dishes',
  'badge.lantern': 'Night Owl', 'badge.lantern.how': 'Win 5 night levels',
  'badge.crown': 'King of Saigon', 'badge.crown.how': `3 stars on all ${LAST} levels`,

  'pause.title': 'Paused', 'pause.resume': 'Resume', 'pause.restart': 'Restart', 'pause.quit': 'Quit to map',
  'settings.title': 'Settings', 'settings.lang': 'Language', 'settings.music': 'Music', 'settings.sound': 'Sound',
  'settings.full': 'Full screen', 'on': 'On', 'off': 'Off',

  'note.nosave': "This browser blocks saving. You can still play.",
  'note.turn': 'Turn your phone sideways', 'note.turnSub': 'The stall is wide!', 'note.anyway': 'Play anyway',
};

const vi = {
  ...DISHES,
  ...other('vi'),
  'game.sub': 'Saigon Street Chef',
  'loading': 'Đang nhóm bếp...',
  'play': 'Chơi',
  'continue': 'Chơi tiếp',
  'back': 'Quay lại',
  'close': 'Đóng',

  'who.student': 'Học sinh', 'who.office': 'Dân văn phòng', 'who.driver': 'Tài xế xe ôm',
  'who.tourist': 'Khách du lịch', 'who.mom': 'Hai mẹ con',
  'ticket.title': 'Khách {n}',
  'hud.combo': 'Combo x{n}!',
  'hud.endless': 'Bếp không nghỉ',
  'hud.endlessRide': 'Chạy không nghỉ',


  'intro.new': 'MỚI', 'intro.customers': '{n} khách', 'intro.stops': '{n} chỗ giao',
  'intro.cook': 'Nấu thôi', 'intro.ride': 'Lên xe',

  'station.pho': 'QUẦY PHỞ', 'station.grill': 'BẾP THAN', 'station.banhmi': 'QUẦY BÁNH MÌ',
  'station.drinks': 'QUẦY NƯỚC', 'station.trash': 'RÁC',
  'roll': 'Cuốn',
  'dripping': 'Cà phê đang nhỏ giọt...',
  'cook.cooking': 'ĐANG TRỤNG', 'cook.ready': 'CHÍN RỒI!', 'cook.hurry': 'NHANH LÊN!',

  'pop.perfect': 'TUYỆT VỜI!', 'pop.good': 'Khá lắm!', 'pop.ok': 'Tạm được', 'pop.early': 'Còn sống', 'pop.soggy': 'Nhão rồi',
  'pop.short': 'Hơi ít', 'pop.long': 'Hơi nhiều', 'pop.flip': 'LẬT!',
  'pop.closing': 'Hết giờ rồi!', 'pop.newBest': 'Kỷ lục mới!', 'pop.go': 'Mở cửa!',
  'no.raw': 'Chưa chín', 'no.full': 'Hết chỗ', 'no.nobody': 'Chưa ai gọi món này', 'no.hold': 'Giữ lâu hơn!',
  'no.wrong': 'Không phải món này!', 'no.walkout': 'Lâu quá!', 'no.notyet': 'Chưa xong', 'no.nothing': 'Chưa có món để bỏ vô', 'no.away': 'Hôm nay không bán món này',
  'stamp.perfect': 'Tuyệt vời!', 'stamp.ngon': 'Ngon!', 'stamp.ok': 'OK', 'stamp.hmm': 'Hmm...',

  'hand.oven': 'Nướng bánh mì', 'hand.ovenOut': 'Lấy bánh ra', 'hand.pate': 'Thêm pa tê', 'hand.mayo': 'Thêm sốt bơ',
  'hand.chalua': 'Thêm chả lụa', 'hand.dochua': 'Thêm đồ chua', 'hand.cucumber': 'Thêm dưa leo', 'hand.cilantro': 'Thêm ngò',
  'hand.serve': 'Chạm để đưa khách', 'hand.jug': 'Rót trà đá', 'hand.noodles': 'Trụng bánh phở', 'hand.basket': 'Bỏ vô tô',
  'hand.beef': 'Thêm thịt bò', 'hand.herbs': 'Thêm hành ngò', 'hand.pot': 'Nhấn giữ, thả ở vạch xanh', 'hand.release': 'Thả tay!',
  'hand.milk': 'Rót sữa đặc', 'hand.phin': 'Pha phin', 'hand.ice': 'Thêm đá', 'hand.pork': 'Đặt thịt lên bếp',
  'hand.flip': 'Lật thịt', 'hand.takeOff': 'Gắp ra', 'hand.bun': 'Thêm bún', 'hand.paper': 'Nhúng bánh tráng',
  'hand.shrimp': 'Thêm tôm', 'hand.roll': 'Vuốt để cuốn', 'hand.money': 'Lấy tiền', 'hand.wait': 'Chờ tới vạch xanh...',
  'hand.chili': 'Thêm ớt', 'hand.lime': 'Thêm chanh', 'hand.trash': 'Bỏ đi',
  'hand.chop': 'Đặt sườn lên bếp', 'hand.rice': 'Thêm cơm', 'hand.egg': 'Thêm trứng', 'hand.cane': 'Nhấn giữ, thả ở vạch xanh',

  'ride.heat': 'Độ nóng: {n}%', 'ride.customer': 'Khách: {name}',
  'ride.meters': '{n}m', 'ride.ahead': 'PHÍA TRƯỚC', 'ride.here': 'THẮNG LẠI!', 'ride.closer': 'TỚI NỮA!', 'ride.drop': 'GIAO Ở ĐÂY!',
  'ride.go': 'ĐI THÔI!', 'ride.boost': 'LÊN GA!', 'ride.brake': 'THẮNG', 'ride.speed': 'km/h',
  'ride.crash': 'Ui da!', 'ride.pothole': 'Ổ gà!', 'ride.missTurn': 'Lỡ ngã rẽ rồi!', 'ride.missStop': 'Lố rồi! Phải đi vòng',
  'ride.cold': 'Đồ ăn nguội mất rồi', 'ride.perfect': 'Giao quá đỉnh!',
  'ride.keepLeft': 'Đi bên trái', 'ride.keepRight': 'Đi bên phải',
  'ride.howSteer': 'Giữ trái hoặc phải để lái', 'ride.ready': 'Sắp tới chỗ xanh, chuẩn bị thắng', 'ride.howBrake': 'Giữ thắng ở chỗ xanh', 'ride.howCloser': 'Thả thắng ra, chạy tới chỗ màu xanh',

  'result.over': 'Đóng cửa rồi',
  'result.cold': 'Đồ ăn nguội dọc đường. Thử lại nha!',
  'tip.walkouts': 'Làm cho khách thanh đỏ trước, họ sắp bỏ đi.', 'tip.late': 'Lấy đồ ra khi thanh còn xanh.', 'tip.toppings': 'Coi kỹ nhân và rau trên phiếu.',
  'tip.slow': 'Nấu sẵn để món kế có liền.', 'tip.combo': 'Đưa món kế trong 5 giây. Có combo là có thêm tiền.', 'tip.bumps': 'Ít va quẹt thì đồ ăn nóng lâu hơn.',
  'tip.longWay': 'Lỡ ngã rẽ hay chỗ giao là mất nhiều thời gian.', 'tip.boost': 'Đường trống thì lên ga.',
  'result.served': 'Món đã bán', 'result.combo': 'Combo cao nhất', 'result.walkouts': 'Khách bỏ đi',
  'result.stops': 'Đơn đã giao',
  'result.heat': 'Độ nóng', 'result.crashes': 'Va quẹt', 'result.time': 'Thời gian',
  'next': 'Tiếp', 'retry': 'Chơi lại', 'map': 'Bản đồ', 'shop': 'Tiệm',

  'map.kitchen': 'Bếp không nghỉ', 'map.ride': 'Chạy không nghỉ',
  'map.best': 'Kỷ lục {n}',

  'shop.title': 'Tiệm Cô Ba', 'shop.hello': 'Con cần gì, coi đi con!', 'shop.thanks': 'Con khéo chọn ghê!', 'shop.poor': 'Chưa đủ tiền rồi con ơi.',
  'shop.upgrade': 'NÂNG CẤP', 'shop.buy': 'MUA', 'shop.max': 'TỐI ĐA', 'shop.have': 'Đã có', 'shop.level': 'Cấp {n}', 'shop.count': '{n}/3',
  'up.pot': 'Nồi Phở', 'up.pot.1': 'Trụng nhanh hơn 35%', 'up.pot.2': 'Thêm một tô',
  'up.grill': 'Bếp Than', 'up.grill.1': 'Nướng 4 phần thay vì 2', 'up.grill.2': 'Chín nhanh hơn 25%',
  'up.banhmi': 'Xe Bánh Mì', 'up.banhmi.1': 'Nướng nhanh hơn 40%', 'up.banhmi.2': 'Thêm một ổ',
  'up.coffee': 'Phin Cà Phê', 'up.coffee.1': '3 phin thay vì 1', 'up.coffee.2': 'Nhỏ giọt nhanh hơn 25%',
  'up.dochua': 'Hộp Đồ Chua', 'up.dochua.1': 'Tự thêm vô món',
  'up.fan': 'Quạt Vỉa Hè', 'up.fan.1': 'Khách chờ lâu hơn 20%',
  'up.trada': 'Bình Trà Đá', 'up.trada.1': 'Mời trà, khách chờ thêm 25%',
  'up.fire': 'Lửa Lớn', 'up.fire.1': 'Chín nhanh hơn 4%', 'up.fire.2': 'Chín nhanh hơn 8%', 'up.fire.3': 'Chín nhanh hơn 12%', 'up.fire.4': 'Chín nhanh hơn 16%', 'up.fire.5': 'Chín nhanh hơn 20%',
  'up.rice': 'Nồi Cơm', 'up.rice.1': 'Cơm tự xới ra dĩa',
  'up.cane': 'Mô-tơ ép mía', 'up.cane.1': 'Vạch xanh rộng hơn nhiều',
  'up.done': 'Xong hết rồi!',
  'deco.cloth': 'Khăn Trải Bàn', 'deco.wood': 'Bảng Hiệu Gỗ', 'deco.plants': 'Chậu Cây Xanh', 'deco.board': 'Bảng Đen Thực Đơn',
  'deco.bulbs': 'Dây Đèn', 'deco.lanterns': 'Đèn Lồng Hội An', 'deco.bamboo': 'Bàn Ghế Tre', 'deco.neon': 'Bảng Đèn Neon',
  'deco.all': 'Đẹp ghê! Ai cũng chờ thêm 2%.',
  'boost.chili': 'Ớt Tốc Độ', 'boost.chili.1': 'Chín liền, 8 giây',
  'boost.tea': 'Trà Mát Lạnh', 'boost.tea.1': 'Khách hết sốt ruột, 8 giây',
  'boost.cash': 'Vé Nhân Đôi', 'boost.cash.1': 'Tiền gấp đôi, 10 giây',

  'book.title': 'Sổ Công Thức', 'book.locked': 'Mở ở ngày {n}',
  'book.banhmi': 'Nướng bánh mì|Lấy ra khi tới vạch xanh|Chạm vô nhân ghi trên phiếu|Chạm ổ bánh để đưa khách',
  'book.trada': 'Chạm bình trà|Chạm ly để đưa khách',
  'book.pho': 'Trụng bánh phở|Tới vạch xanh thì bỏ vô tô|Thịt bò và hành ngò|Nhấn giữ nồi, thả ở vạch xanh',
  'book.caphe': 'Rót sữa đặc|Pha phin, cà phê tự nhỏ giọt|Thêm đá|Chạm ly để đưa khách',
  'book.buncha': 'Đặt thịt lên bếp|Lật ở vạch xanh|Gắp ra ở vạch xanh|Thêm bún và rau',
  'book.goicuon': 'Nhúng bánh tráng|Bún, ngò và tôm|Vuốt hai lần để cuốn|Chạm để đưa khách',
  'book.comtam': 'Đặt sườn lên bếp|Lật ở vạch xanh|Gắp ra ở vạch xanh|Thêm cơm, trứng, đồ chua',
  'book.nuocmia': 'Nhấn giữ máy ép|Thả ở vạch xanh|Chạm ly để đưa khách',
  'book.tip': 'Mẹo', 'book.tipText': 'Đưa món kế trong 5 giây. Món ngon liên tiếp thì thưởng càng nhiều, tối đa x5.',

  'badge.charcoal': 'Vua Cháy Khét', 'badge.charcoal.how': 'Nướng cháy 10 ổ bánh mì',
  'badge.moon': 'Phi Hành Gia Ổ Gà', 'badge.moon.how': 'Sụp 10 cái ổ gà',
  'badge.raccoon': 'Bạn Thân Gấu Mèo', 'badge.raccoon.how': 'Bỏ 15 món vô thùng rác',
  'badge.trophy': 'Ông Tư Gật Đầu', 'badge.trophy.how': '3 sao ở màn ông Tư tới sau cùng',
  'badge.heart': 'Như Người Nhà', 'badge.heart.how': 'Có một khách quen đủ 5 sao',
  'badge.flame': 'Tay Bốc Lửa', 'badge.flame.how': 'Đạt combo x5',
  'badge.coins': 'Triệu Phú Vỉa Hè', 'badge.coins.how': 'Kiếm 1.000.000đ trong một màn',
  'badge.coffee': 'Tỉnh Như Sáo', 'badge.coffee.how': 'Bán 50 ly cà phê',
  'badge.cane': 'Hảo Ngọt', 'badge.cane.how': 'Bán 30 ly nước mía',
  'badge.helmet': 'Xe Không Trầy', 'badge.helmet.how': 'Giao xong mà không va quẹt lần nào',
  'badge.clock': 'Đúng Giờ Ghê', 'badge.clock.how': 'Qua 10 màn bếp mà không ai bỏ đi',
  'badge.star': 'Bếp Trưởng', 'badge.star.how': 'Bán 50 món được chấm từ 95 trở lên',
  'badge.camera': 'Cười Lên Nào', 'badge.camera.how': 'Có hình của cả sáu khách quen',
  'badge.cat': 'Con Sen Của Mèo', 'badge.cat.how': 'Vuốt con mèo 20 lần',
  'badge.umbrella': 'Mưa Cũng Bán', 'badge.umbrella.how': '3 sao ở một màn mưa',
  'badge.chili': 'Cay Xé Lưỡi', 'badge.chili.how': 'Bán 20 món thêm ớt',
  'badge.bowl': 'Trùm Phở', 'badge.bowl.how': 'Bán 100 tô phở',
  'badge.chopsticks': 'Món Gì Cũng Có', 'badge.chopsticks.how': 'Bán đủ tám món',
  'badge.lantern': 'Cú Đêm', 'badge.lantern.how': 'Qua 5 màn ban đêm',
  'badge.crown': 'Vua Sài Gòn', 'badge.crown.how': `3 sao ở cả ${LAST} màn`,

  'pause.title': 'Tạm dừng', 'pause.resume': 'Tiếp tục', 'pause.restart': 'Làm lại', 'pause.quit': 'Về bản đồ',
  'settings.title': 'Cài đặt', 'settings.lang': 'Ngôn ngữ', 'settings.music': 'Nhạc', 'settings.sound': 'Âm thanh',
  'settings.full': 'Toàn màn hình', 'on': 'Bật', 'off': 'Tắt',

  'note.nosave': 'Trình duyệt này không cho lưu. Bạn vẫn chơi được.',
  'note.turn': 'Xoay ngang điện thoại nha', 'note.turnSub': 'Quầy này rộng lắm!', 'note.anyway': 'Cứ chơi thôi',
};

export const TEXT = { en: { ...en, ...EN }, vi: { ...vi, ...VI } };
export const OWN = { en, vi };         // only for the test that no key is there twice

let lang = 'en';
export const setLang = l => { lang = l === 'vi' ? 'vi' : 'en'; };
export const getLang = () => lang;

export function t(key, fill) {
  let s = TEXT[lang][key];
  if (s === undefined) return key;
  if (fill) for (const k in fill) s = s.replace('{' + k + '}', fill[k]);
  return s;
}

// 45,000 in English, 45.000 in Vietnamese
export function num(n) {
  const mark = lang === 'vi' ? '.' : ',';
  const s = String(Math.abs(Math.round(n)));
  let out = '';
  for (let i = 0; i < s.length; i++) out += (i && (s.length - i) % 3 === 0 ? mark : '') + s[i];
  return (n < 0 ? '-' : '') + out;
}
export const money = n => num(n) + 'đ';
