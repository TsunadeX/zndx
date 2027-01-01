/* Raw Launcher tabs + RAZE champions + Zazastan world map */
(() => {
  /* ---------- launcher window ---------- */
  const caps = {
    home: 'Home: your games, what you played last and what is new.',
    raze: 'RAZE: install it once, then one button updates or starts the game.',
    zazastan: 'Zazastan: one button that installs, updates or starts the game.',
    newsletter: 'Newsletter: every launcher change and every game update, version by version.',
    login: 'Login: create an account on your PC. Your username becomes your display name in the games.'
  };
  const tabs = [...document.querySelectorAll('.lx__tabs button')], cap = document.querySelector('.lx__cap');
  const pick = t => {
    tabs.forEach(b => { const on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    document.querySelectorAll('.lx__win img').forEach(i => i.classList.toggle('on', i.dataset.v === t.dataset.v));
    cap.textContent = caps[t.dataset.v];
  };
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => pick(b));
    b.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); pick(n);
    });
  });

  /* ---------- RAZE champions ---------- */
  const champs = [...document.querySelectorAll('.rz-champs button')], put = (id, t) => { document.getElementById(id).textContent = t; };
  champs.forEach(b => b.addEventListener('click', () => {
    champs.forEach(x => x.setAttribute('aria-pressed', x === b));
    put('rzName', b.textContent); put('rzGun', b.dataset.gun); put('rzUltra', b.dataset.ultra); put('rzText', b.dataset.text);
  }));

  /* ---------- world map: x/z are game coordinates, the map covers 1600 x 1600 ---------- */
  const isl = { 1: 'Old Zazastan', 2: 'Za Skyreach', 3: 'Sativa Outlands', 4: 'Yartayev Gate', 5: 'Zazayevs Rift', 6: 'Arena Isle' };
  const places = [
    ['village', 'Zrozny', 4, 55, -7, 'The main town. General store, bakery, café, armory, blacksmith, gym and the Kaiken Blades sword shop, all around the fountain.'],
    ['falls', 'Silver Falls', 4, 87, -172, 'The spring above Zrozny. The river starts here, runs through town and drops off the edge of the island.'],
    ['voidspring', 'Void Spring', 4, -4, 50, 'A stream leaves the rocks, turns two water wheels and drops into the void. There is a campfire and a log to sit on.'],
    ['cowfarm', 'Yartayev Cow Farm', 4, 38, 88, 'A pasture at the southern tip of the island. Eight cows, a hay shelter and all the milk you can carry.'],
    ['bridgew', 'Bridge to Sativa Outlands', 4, -85, -127, 'A long wooden bridge over the void, right next to the airboat port. A stone gate and a guard stand at each end.'],
    ['bridgee', 'Bridge to Zazayevs Rift', 4, 271, -54, 'The way east. Railings and lanterns line the whole crossing, and the void is a long way down.'],
    ['arena', 'Zazanum Arena', 6, 306, -246, 'A stone arena on its own island. Only dragons fly here, and only from level 50.'],
    ['katar', 'Katar Yurt', 5, 345, 140, 'A mountain village on a plateau with no road up. Take the wooden lift, then buy honey or a sniper rifle.'],
    ['sayfstan', 'Sayfstan', 5, 593, 200, 'A dairy village at the river bend. Milk the cows, sell the milk, shop at the market and visit the mosque.'],
    ['mill', 'Millstead', 5, 273, 240, 'Windmill and wheat fields below the cliffs of Katar Yurt.'],
    ['camp', 'Lumber Camp', 5, 595, 97, 'Tents and timber on the road between the forests.'],
    ['zaroy', 'Zaroy-Yurt', 5, 730, 232, 'A small village on the eastern edge with a wooden watchtower.'],
    ['oakmere', 'Oakmere', 5, 579, 352, 'A quiet village in the woods, halfway down the river.'],
    ['riverbend', 'Riverbend', 5, 258, 409, 'Farmhouses at the end of the southern road.'],
    ['lamanstan', 'Lamanstan', 5, 628, 628, 'The southernmost village, deep in the forest.'],
    ['brookhollow', 'Zazablanca', 3, -222, 169, 'The harbour town. Three rings of houses around a paved square, with a fish shop and a harbour trader.'],
    ['lake', 'Fishing Lake', 3, -278, 188, 'A quiet lake between the pines, with geese on the water. Cast from the end of the pier for better catches and four times the XP.'],
    ['fishmarket', 'Harbour Fish Market', 3, -290, 240, 'Six stalls under striped awnings, fish grilling over open fires, and sky ships moored at the piers next door.'],
    ['watchtower', 'Watchtower', 3, -206, -70, 'Two stone towers joined by a gate, with the road running through. Climb the ladder, or warm up at the fire bowl on the square.'],
    ['castle', 'Oakfell Farm', 3, -379, 90, 'A farm in a mountain bowl with two grow tents, a kush field and a shop. Rasta sits by the fire.'],
    ['ashford', 'Ashford', 3, -522, -40, 'A village far out west with tents and campfires around it. The stables sell companions you can ride, and the huntsman sells gear.'],
    ['northwind', 'Zatar-Yurt', 1, -392, -462, 'A trading town with a statue on the square, a wheat farm and a forge. The north quarter has a café, a GreenDream shop and the Samurai House.'],
    ['ruins', 'Old Zazastan Farm', 1, -267, -465, 'Two grow houses, a big outdoor field and three farmhouses, where the ruins of the first settlement used to be.'],
    ['mines', 'Zazastan Mines', 1, -226, -633, 'North Mine and South Mine face each other across the valley. Dig for iron, coal and gold while ore buckets ride the ropeways overhead.'],
    ['daymokh', 'Daymokh', 1, 50, -545, 'The biggest town on the upper island, with a general store, a samurai store and a smithy. A path leads north to a temple with a glass dome.'],
    ['cloudrest', 'Zanimystan', 2, 495, -382, 'A village around a paved square with a fountain, a bronze statue and market stalls. It also has an armory and an airboat port.'],
    ['skyreach', 'Skyreach Temple', 2, 610, -495, 'A pale temple with stone horns, spires and glowing crystals, on one of the highest ridges in the world.'],
    ['zvoni', 'Zvonistan', 2, 440, -540, 'A paved path climbs from the fountain square to a large church you can walk into. White stairs lead east into a tunnel through the mountain.'],
    ['riverride', 'River Ride', 2, 527, -558, 'Behind the Zvonistan tunnel a waterfall drops into the river. Pay the River Guard and a wooden boat takes you downstream.']
  ];
  const map = document.querySelector('.zz-map'), $ = id => document.getElementById(id);
  if (!map) return;
  let cur = 0;
  const pins = places.map(([, name, , x, z], i) => {
    const b = document.createElement('button'), s = document.createElement('span');
    b.type = 'button'; b.className = 'zz-pin' + (x > 540 ? ' flip' : ''); s.textContent = name; b.append(s);
    b.setAttribute('aria-label', name);
    b.style.left = (x / 1600 + .5) * 100 + '%'; b.style.top = (z / 1600 + .5) * 100 + '%';
    b.addEventListener('click', () => go(i)); map.append(b); return b;
  });
  function go(i) {
    cur = (i + places.length) % places.length;
    const [key, name, k, , , text] = places[cur];
    pins.forEach((p, j) => { p.classList.toggle('on', j === cur); p.setAttribute('aria-pressed', j === cur); });
    $('zzPic').src = `assets/img/zazastan/places/${key}.jpg?v=112`; $('zzPic').alt = name + ' in Zazastan';
    $('zzName').textContent = name; $('zzIsle').textContent = isl[k]; $('zzText').textContent = text;
  }
  $('zzPrev').addEventListener('click', () => go(cur - 1));
  $('zzNext').addEventListener('click', () => go(cur + 1));
  go(0);
})();
