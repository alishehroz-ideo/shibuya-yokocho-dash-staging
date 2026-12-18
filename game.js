const el = document.querySelector('canvas'),
  c = el.getContext('2d'),
  pi = Math.PI,
  N = '#102f40',
  R = '#dd2832',
  W = '#fff9e5',
  Y = '#ffcf39',
  G = '#8dda46';
c.scale(2, 2);
function local(x, y, s, f, a = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(s, s);
  f();
  c.restore();
}
function paint(k, b, l) {
  if (k) {
    c.fillStyle = k;
    c.fill();
  }
  if (b) {
    c.lineWidth = l;
    c.strokeStyle = b;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.stroke();
  }
}
function box(x, y, w, h, r, k, b, l = 2) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  paint(k, b, l);
}
function oval(x, y, w, h, k, b, l = 2) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, 2 * pi);
  paint(k, b, l);
}
function path(p, k, b, l = 2) {
  c.beginPath();
  for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  paint(k, b, l);
}
function txt(t, x, y, z, k = W, b = '', l = 4, a = 'center') {
  c.font = '1000 ' + z + 'px "Arial Black","Yu Gothic","Hiragino Sans","Meiryo",sans-serif';
  c.textAlign = a;
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  if (b) {
    c.strokeStyle = b;
    c.lineWidth = l;
    c.strokeText(t, x, y);
  }
  c.fillStyle = k;
  c.fillText(t, x, y);
}
function star(x, y, s, k = W) {
  local(x, y, s, () => path([0, -13, 3, -3, 11, 0, 3, 3, 0, 13, -3, 3, -11, 0, -3, -3], k));
}

// ご当地料理と福銭の描画
const towns=['北海道','東北','関東','北陸','東海','近畿','中国','四国','九州','沖縄'];
const plates=[[0,1,6],[2,1,7],[1,5,8],[3,1,7],[5,9,8],[5,6,1],[1,7,8],[6,8,10],[10,1,6],[11,1,9]];
const ink='#210f1b',cream='#fff4da';
function lamp(x,y,s,letter='',tilt=0){
  local(x,y,s,()=>{
    const halo=c.createRadialGradient(0,0,9,0,0,48);
    halo.addColorStop(0,'#ff772a88');halo.addColorStop(1,'#ff740000');
    oval(0,0,48,48,halo);
    box(-13,-34,26,68,3,ink);
    box(-21,-28,42,56,17,grad(-28,56,'#cf1518','#ff5122','#e01416'),ink,2);
    for(let v=-20;v<=20;v+=5)box(-19,v,38,1,1,'#74142166');
    box(-16,-19,3,30,2,'#ffc86c99');
    if(letter)txt(letter,0,0,23,cream,ink,2);
    box(-8,32,16,2,1,'#ecb452')
  },tilt)
}
function sumo(x,y,s){
 local(x,y,s,()=>{
  oval(0,-22,8,5,ink);oval(0,-10,16,12,ink);
  oval(0,9,19,16,'#ffbd82',ink,2);
  oval(0,-5,15,11,'#ffcf9a',ink,1.6);
  for(let d of [-1,1]){
   path([d*3,-6,d*8,-9],null,ink,2);oval(d*6,-4,1.4,1.4,ink);
   oval(d*17,8,5,6,'#ffbc89',ink,1.5)
  }
  box(-17,15,34,8,3,ink);box(-6,16,12,9,1,R,Y,1)
 })
}
function dish(x,y,s,i,a=0){
  local(x,y,s,()=>{
    oval(0,15,32,9,'#06051866');
    if(i===4){
      oval(0,7,33,12,'#ce7215',ink,2);oval(0,3,34,12,Y,W,2);
      oval(0,-6,18,18,'#ffae0d',ink,2);oval(0,-7,15,15,'#ffe64b',W,2);
      txt('福',0,-6,19,'#b12a13');star(18,-17,.65);return
    }
    oval(0,8,33,11,'#c6b4ae',ink,2);oval(0,4,34,12,cream,ink,2);oval(0,4,28,8,null,'#2d5383',1.6);
    if(i===0){
      for(let d of [-1,1]){for(let k=0;k<3;k++)path([d*13,k*4-7,d*26,k*5-9,d*30,k*5-5],null,'#d84013',3);
      oval(d*20,-15,7,7,'#f13913',ink,1.6);path([d*18,-22,d*21,-16,d*24,-23],W)}
      oval(0,-4,19,14,'#f4521e',ink,2);oval(0,-7,15,8,'#98642d','#ffc569',2);
      for(let k=-1;k<=1;k++)oval(k*6,-7+k,3,2,'#a3d74b')
    }else if(i===1||i===7||i===11){
      box(-23,-11,46,24,11,i===7?'#213e59':'#bd231d',ink,2);box(-20,2,40,3,1,W);
      oval(0,-10,26,11,W,ink,2);oval(0,-10,22,8,i===7?'#582814':'#db812c');
      for(let k=-14;k<=7;k+=7)path([k,-6,k+5,-13,k+9,-6],null,Y,2);
      oval(10,-12,8,7,W);oval(10,-12,4,4,'#ff9a12');oval(-10,-14,8,5,'#e59676','#943e2d',2);
      for(let k=-1;k<=1;k++)oval(k*4,-14+k*2,2,2,'#659733');
      if(i===11){box(-14,-18,22,10,3,'#9d3c1c',ink,1);box(-13,-15,20,3,0,'#f8bf81');path([-10,-8,0,-6,5,-9],null,'#ff294a',3)}
      if(i===7)for(let n=-2;n<=2;n++)oval(n*5,-15,2.4,2.4,'#e9ffd2','#338541',1);
      for(let d of [-1,1])path([d*7,-20,d*9,-24,d*6,-27],null,'#fff9ddbb',1.7)
    }else if(i===5){
      for(let j=-1;j<=1;j++)local(j*16,j===0?-10:-2,1,()=>{
        shape('M-12 4 Q-12 -11 0 -10 Q10 -10 12 4 Q0 12 -12 4Z','#ffdd89',ink,1.8);
        for(let k=-1;k<=1;k++)path([k*4,-7,k*4+2,-1],null,'#ad5a24',1.6);
        path([-8,3,0,5,8,3],null,'#c15717',2)
      },j*.34);
      oval(17,6,9,5,'#76270d',W,1.8)
    }else if(i===2){
      for(let j=-1;j<=1;j++)local(j*16,j===0?-8:-2,1,()=>{
        oval(0,1,11,10,i===2?'#9da0b5':'#e18b31',ink,1.8);
        oval(0,-2,10,8,W);oval(0,-1,7,5,i===2?'#b79360':'#f8ca72');
        for(let k=-1;k<=1;k++)path([k*4-1,-7,k*4+1,-2],null,i===2?'#7f9941':'#ad6325',1.6)
      },j*.3)
    }else if(i===6||i===8){
      for(let j=0;j<2;j++)local(-1,j*12-12,1,()=>{
        path([-25,0,32,0],null,'#ffc278',3);
        for(let k=-2;k<2;k++){box(k*12,-7,12,13,4,k===0&&i===6?'#9aaa48':i===6?'#bc5020':'#f1a136',ink,1.4);box(k*12+2,-4,7,2,1,'#ffdf91')}
      },-.17)
    }else if(i===10){
      path([6,-6,23,-18],null,ink,8);path([6,-6,23,-18],null,W,5);
      oval(24,-18,5,5,W);oval(20,-21,4,4,W);
      oval(-6,-4,19,13,'#9d3d17',ink,2);oval(-8,-8,15,8,'#db6f1d');
      for(let k=-2;k<=1;k++)path([k*6-4,-10,k*6+1,-5],null,'#682715',2)
    }else{
      oval(0,-3,24,13,i===3?'#ffce3f':'#b45a21',ink,2);
      for(let k=0;k<10;k++)oval(Math.cos(k*3)*16,Math.sin(k*2)*7-4,5,3,i===9&&k%2?'#61a232':'#ffd557');
      if(i===3)path([-18,-7,-4,-3,3,-10,18,-6],null,R,4);
    }
  },a)
}
let who=0,burst=[],hurt=0,land=0;
function shape(d,fill,stroke=ink,w=1.7){
  const p=new Path2D(d);c.fillStyle=fill;c.fill(p);
  if(stroke){c.lineWidth=w;c.lineJoin='round';c.strokeStyle=stroke;c.stroke(p)}
}
function staff(id,x,y,h,angle,rear,j=0,ouch=false){
 local(x,y-h*.50,h/105,()=>{
  const coat=id?'#e83731':'#2264ac',deep=id?'#9a1325':'#102856',hair=id?'#4d2928':'#252137',skin='#ffcf98',trim=id?'#de2333':'#204e98';
  for(let d of [-1,1])local(d*9,31,1,()=>{
    box(-6,1,12,15,3,deep,ink,2);box(-7,11,14,9,4,W,ink,2);box(-6,16,12,3,1,ink)
  },-d*(j*.73+.12));
  for(let d of [-1,1]){
    let raised=!rear&&d===(id?1:-1);
    local(d*15,12,1,()=>{
      box(-6,2,12,19,5,skin,ink,2);
      oval(0,23,6.4,6.6,skin,ink,1.7);
      oval(d*4.4,20,2.4,3.2,skin);
      box(-9,-3,18,18,3,coat,ink,2);
      box(-8,8,16,4,1,deep);box(-8,9,16,1.4,0,W)
    },-d*(raised?1.95+j*.29:.52+j*.99+(ouch?.45:0)))
  }
  shape('M-16 5 L16 5 L20 39 L-20 39 Z',coat);
  box(-18,32,36,5,1,deep);for(let i=-16;i<18;i+=6)box(i,33,3,3,0,W);
  if(rear){
    oval(0,20,11,11,W,deep,1.5);txt('渋',0,20,16,deep,deep,.4);
  }else{
    path([-12,8,0,25,12,8],null,deep,8);path([-12,8,0,25,12,8],null,cream,2);
    box(-17,25,34,7,1,'#241b2c');box(-9,26,18,4,1,'#ffc240')
  }
  if(id){oval(14,-39,13,12,hair,ink,2);oval(16,-44,6,2,'#865248');box(2,-36,21,5,2,'#ea342c',ink,1)}
  else shape('M-26 -26 L-30 -40 L-19 -37 L-13 -47 L-4 -42 L7 -51 L10 -43 L23 -46 L21 -37 L30 -36 L24 -24Z',hair);
  oval(0,-17,30,28,hair,ink,2.2);
  if(!rear){
    for(let d of [-1,1])oval(d*27,-5,5,7,skin,ink,1.6);
    oval(0,-10,26,23,skin,ink,1.8);
    shape(id?'M-28 -25 Q0 -46 28 -25 L26 -5 Q17 -12 12 -20 Q7 -12 -13 -10 L-6 -17 Q-20 -15 -25 -6Z':'M-28 -24 L-8 -33 L27 -25 L25 -7 L18 -17 L13 -13 L10 -19 L-4 -14 L-3 -19 L-17 -14 L-15 -18 L-25 -8Z',hair,null);
    for(let d of [-1,1]){
      oval(d*11,-5,3.6,5.1,ink);oval(d*11-1,-7,1.4,1.6,'#fff');
      oval(d*18,1,4,2,'#f68768');
      path([d*6,-11,d*14,-13],null,hair,id?1.6:2.6);
      if(id)path([d*12,-7,d*16,-9],null,ink,1.4)
    }
    shape('M-6 2 Q0 4 6 2 Q5 9 0 9 Q-5 9 -6 2Z','#dc393c',ink,1.4)
  }else{
    for(let d of [-1,1])path([d*24,-14,d*22,-3,d*14,6],null,id?'#704037':'#3a3853',2.6);
    path([-6,7,0,12,5,6],hair,hair,2)
  }
  for(let i=-5;i<=5;i++)local(i*5.5,-24+.005*(i*5.5)**2,1,()=>{
    oval(0,0,5,3.8,i%2?trim:cream,ink,1)
  },.55+i*.04);
  if(rear){
    shape('M0 -24 L-19 -11 L-8 -10 L0 -19 L10 -8 L19 -12 Z',W);
    oval(0,-23,5.4,5.4,trim,W,2)
  }
 },angle)
}
function actor(i,x,y,h,a=0){staff(i%2,x,y,h,a,false,.5)}
function back(x,y,h,lean,j,ouch){staff(who,x,y,h,lean,true,j,ouch)}

function sparkle(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    let a = i * 2 * pi / count,
      v = 60 + Math.random() * 108;
    burst.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 88,
      color,
      at: now
    });
  }
}
function particles() {
  burst = burst.filter(p => now - p.at < .55);
  for (let p of burst) {
    let d = now - p.at;
    star(p.x + p.vx * d, p.y + p.vy * d + 220 * d * d, .5 * (1 - d / .55), p.color);
  }
}
const music = new Audio('data:audio/wav;base64,' + ASSETS['audio/music.wav']);
music.loop = true;
music.volume = .14;
function bgm() {
  if (mode == 'play' && sound) music.play().catch(() => {});else music.pause();
}
let warned = false,
  deliveries = 0,
  round = 0,
  flash = 0,
  pulse = 0,
  notice = "",
  ride = 0;
let pending = null;
let mode = 'home',
  sound = true,
  best = [],
  audio,
  clips = {},
  t = 0,
  sec = 60,
  score = 0,
  row = 0,
  col = 3,
  high = 0,
  cam = 0,
  lanes = [],
  got = new Set(),
  jump = 0,
  inv = 0,
  fx = [],
  ox,
  oy,
  start,
  now = 0,
  last = 0,
  seed,
  checkpoint = 0,
  hits = 0,
  coins = 0;
try {
  best = JSON.parse(localStorage.yokocho60v1 || '[]');
} catch {}
const tracks = {
  jump: ASSETS['audio/jump.wav'],
  coin: ASSETS['audio/coin.wav'],
  hit: ASSETS['audio/hit.wav'],
  end: ASSETS['audio/end.wav']
};
function unlock() {
  try {
    if (!audio) {
      audio = new AudioContext();
      for (let k in tracks) audio.decodeAudioData(Uint8Array.from(atob(tracks[k]), v => v.charCodeAt()).buffer, b => clips[k] = b);
    }
    audio.resume();
  } catch {}
}
function play(k) {
  if (!sound || !audio || !clips[k]) return;
  let src = audio.createBufferSource(),
    g = audio.createGain();
  g.gain.value = .35;
  src.buffer = clips[k];
  src.connect(g);
  g.connect(audio.destination);
  src.start();
}

// プレイ開始・リセット
let cheerUntil=0;
function begin() {
  cheerUntil=0;
  mode = 'play';
  warned = false;
  deliveries = round = flash = pulse = ride = 0;
  pending = null;
  hurt = land = 0;
  burst = [];
  music.volume = .17; music.currentTime = 0;
  bgm();
  start = performance.now();
  sec = 60;
  score = row = high = cam = jump = inv = checkpoint = hits = coins = 0;
  col = 3;
  lanes = [];
  got.clear();
  fx = [];
  seed = 729;
  play('jump');
}
function rand() {
  seed = seed * 16807 % 2147483647;
  return seed / 2147483647;
}
const courses = [[3, 2], [4, 3], [2, 3], [4, 2], [3, 3], [5, 2]];

// コース生成と難易度
function lane(r) {
  while (lanes.length <= r) {
    let n = lanes.length,
      prev = lanes[n - 1],
      stage = prev ? prev.stage + (prev.end ? 1 : 0) : 0,
      pos = prev ? prev.end ? 1 : prev.pos + 1 : 0;
    let [belts, waters] = courses[stage % courses.length],
      end = pos === belts + waters + 2;
    let type = pos === 0 || pos === belts + 1 || end ? 'safe' : pos <= belts ? 'belt' : 'river';
    let dir = (pos + stage) % 2 ? 1 : -1,
      fast = stage > 0 && pos === 2 && stage % 2;
    let tier = type === 'river' ? Math.min(2, pos - belts - 2 + Math.floor(stage / 2)) : 0;
    let speed = dir * (type === 'river' ? [72, 108, 152][tier] + Math.min(28, stage * 4) : fast ? 152 + Math.min(stage * 6, 42) : 61 + rand() * 36 + Math.min(stage * 9, 68));
    lanes.push({
      stage,
      pos,
      end,
      type,
      fast,
      speed,
      tier,
      gap: type === 'river' ? 242 + rand() * 14 + Math.min(26, stage * 4) : fast ? 310 : 213 + rand() * 54,
      offset: n === 1 ? 85 : rand() * 240,
      kind: (pos - 1) * 4 + stage * 3,
      bonus: type === 'belt' && (pos === 2 || pos === 4) ? Math.floor(rand() * 7) : -1
    });
  }
  return lanes[r];
}
const X = i => 45 + i * 60,
  H = i => 738 - 70 * (i - cam) + .46 * (i - cam) ** 2,
  scaleAt = y => 1 + (y - 738) * .00019,
  safe = r => lane(r).type === 'safe',
  river = r => lane(r).type === 'river';
function boat(r, f) {
  let b = lane(r),
    x = (b.offset + b.speed * (60 - sec)) % b.gap;
  if (x > 0) x -= b.gap;
  for (; x < 540; x += b.gap) f(x, b.speed);
}
function deliver(points) {
  if (!audio || !sound || sec < 10.8) return;
  let notes = points === 300 ? [659, 831, 988, 1319] : [784, 1047];
  notes.forEach((freq, i) => {
    let t = audio.currentTime + .22 + i * .115;
    for (let harmonic of [1, 2]) {
      let o = audio.createOscillator(),
        g = audio.createGain();
      o.frequency.value = freq * harmonic;
      g.gain.setValueAtTime(.0001, t);
      g.gain.exponentialRampToValueAtTime(.105 / harmonic ** 3, t + .012);
      g.gain.exponentialRampToValueAtTime(.0001, t + .36);
      o.connect(g);
      g.connect(audio.destination);
      o.start(t);
      o.stop(t + .38);
    }
  });
}
function warning() {
  if (!sound || !audio) return;
  for (let i = 0; i < 3; i++) {
    let a = audio.currentTime + i * .175,
      o = audio.createOscillator(),
      g = audio.createGain();
    o.type = 'sine';
    o.frequency.value = i === 2 ? 1175 : 880;
    g.gain.setValueAtTime(.0001, a);
    g.gain.exponentialRampToValueAtTime(.2, a + .012);
    g.gain.exponentialRampToValueAtTime(.0001, a + .155);
    o.connect(g);
    g.connect(audio.destination);
    o.start(a);
    o.stop(a + .16);
  }
}
function message(t) {
  notice = t;
  flash = now + 1;
}
function finishGame() {
  mode = 'result';
  bgm();
  sparkle(225, 275, Y, 36);
  best = [...best, score].sort((a, b) => b - a).slice(0, 3);
  try {
    localStorage.yokocho60v1 = JSON.stringify(best);
  } catch {}
  play('end');
  return;
}
function miss(t) {
  pending = null;
  hits++;
  if (hits >= 3) {
    finishGame();
    return;
  }
  message(t + '  残り' + (3 - hits));
  play('hit');
  sparkle(X(col), H(row), W, 16);
  row = checkpoint;
  cam = Math.max(0, row - 1.65);
  col = 3;
  ride = 0;
  inv = now + .58;
  hurt = now + .32;
}
const menu = [3, 5, 6, 7, 2, 11, 1, 9, 0, 12, 8, 10];
function each(r, f) {
  let b = lane(r),
    base = b.offset + b.speed * (60 - sec),
    j = Math.floor((-40 - base) / b.gap);
  for (; base + j * b.gap < 490; j++) f(base + j * b.gap, menu[((b.kind + j) % 12 + 12) % 12]);
}
function pop(msg, k) {
  fx.push({
    x: Math.max(60, Math.min(390, X(col))),
    y: H(row) - 30,
    msg,
    k,
    at: now
  });
}
function move(dx, dy) {
  if (mode != 'play' || hurt > now || performance.now() >= start + 60000) return;
  if (jump > now) {
    if (jump - now < .12) pending = [dx, dy];
    return;
  }
  let i = col + dx,
    r = row + dy;
  if (r < checkpoint || i < -.38 || i > 6.38) return;
  if (!river(r)) i = Math.max(0, Math.min(6, Math.round(i)));
  ride = 0;
  ox = col;
  oy = row;
  row = r;
  col = i;
  jump = now + .16;
  land = jump;
  play('jump');
}

// 時間、当たり判定、得点の更新
function tick(ms) {
  now = ms / 1000;
  let dt = Math.min(.08, now - last);
  last = now;
  if (mode != 'play') return;
  sec = Math.min(60, Math.max(0, 60 - (ms - start) / 1000));
  if (!sec) {
    finishGame();
    return;
  }
  if (sec <= 10 && !warned) {
    warned = true; music.volume = .10;
    warning();
  }
  let target = Math.max(0, row - 1.65);
  cam += (target - cam) * (1 - Math.exp(-dt * 11));
  if (now < jump) return;
  let perfect = false;
  if (river(row)) {
    if (ride) col += ride * dt / 60;
    let support = 0;
    boat(row, (x, v) => {
      if (Math.abs(X(col) - x) < 74) {
        support = v;
        perfect = Math.abs(X(col) - x) <= 20;
      }
    });
    if (!support || col < -.4 || col > 6.4) {
      miss('お盆に乗ろう！');
      return;
    }
    ride = support;
  } else if (!safe(row) && now >= inv) {
    let hit = false;
    each(row, x => {
      if (Math.abs(X(col) - x) < 43) hit = true;
    });
    if (hit) {
      miss('料理に注意！');
      return;
    }
  }
  if (safe(row)) checkpoint = row;
  let plus = 0;
  if (row > high) {
    high = row;
    plus = river(row) ? reward[lane(row).tier] * (perfect ? 2 : 1) : 10;
    if (lane(row).end) {
      deliveries++;
      let extra = deliveries % 3 === 0 ? 300 : 100;
      plus += extra;
      deliver(extra);cheerUntil=now+.8;
    }
  }
  if (lane(row).bonus === col && !got.has(row)) {
    got.add(row);
    coins++;
    plus += 50;
    play('coin');
  }
  if (plus) {
    pulse = now;
    sparkle(X(col), H(row), plus > 10 ? Y : W, plus > 10 ? 18 : 5);
    score += plus;
    pop((perfect ? '中央！ ' : '') + '+' + plus, plus > 10 ? Y : W);
  }
  if (pending) {
    let d = pending;
    pending = null;
    move(...d);
  }
}
function waves() {
  box(0, 0, 450, 800, 0, N);
  for (let j = 0; j < 26; j++) for (let i = -1; i < 8; i++) for (let h of [31, 23, 15, 7]) {
    c.beginPath();
    c.arc(64 * i + j % 2 * 32, 32 * j, h, pi, 2 * pi);
    paint(N, '#204456', 2);
  }
}
const brand=new Image();
brand.src='data:image/svg+xml;base64,'+ASSETS['images/logo.svg'];
function logo(x,y,w){
 let h=w*60/258;
 box(x-w/2-8,y-h/2-5,w+16,h+10,6,'#fff9e5',ink,2);
 if(brand.naturalWidth)c.drawImage(brand,x-w/2,y-h/2,w,h)
}
function curtain(){
 box(0,0,450,70,0,ink);
 for(let x=0;x<450;x+=50){box(x+1,-12,48,76,6,'#aa1326');box(x+2,56,46,2,0,Y)}
 logo(225,31,176);lamp(48,30,.88,'祭');txt(sound?'♪':'×',414,32,28,W)
}
function paper(x,y,s){
 local(x,y,s,()=>{
  box(-15,-61,30,122,3,ink);
  box(-24,-53,48,106,20,grad(-53,106,'#ffbb61','#fffce4','#ffecb0','#ffbb61'),ink,2.6);
  for(let v=-44;v<46;v+=5)box(-22,v,44,1,1,'#932f142c');
  [...'渋谷横丁'].forEach((t,i)=>txt(t,0,i*22-33,21,ink,ink,1.1));
  box(-11,-58,22,2,1,Y);box(-11,56,22,2,1,Y)
 })
}
function sign(x,y,label,s,color,tilt=0){
 local(x,y,s,()=>{
  let h=label.length*23+14;
  box(-19,3,38,h,4,ink);box(-18,0,36,h,4,color,ink,2);
  box(-15,3,30,h-6,3,null,cream,1.4);
  [...label].forEach((v,i)=>txt(v,0,19+23*i,20,cream,cream,.3))
 },tilt)
}
function alley(){
 box(0,0,450,800,0,grad(0,800,'#120e22','#44213a','#11142c'));
 for(let side of [-1,1]){
   c.save();c.translate(225,0);c.scale(side,1);
   for(let i=5;i>=0;i--){
    let x=18+Math.pow(1.79,5-i)*10,w=x*.81,y=230-x*.64;
    box(x,y,w,380,0,'#411824',ink,2);
    box(x,y+42,w,200,0,grad(y+42,190,'#ffbc64','#a6280e','#3c1322'));
    for(let k=0;k<5;k++)box(x+k*w*.2,y+54,3,220,0,'#371223');
    path([x,y+19,x+w,y-18,x+w,y+22,x,y+52],ink);
    path([x,y+22,x+w,y-15],null,'#ff7246',3);
    box(x,y+48,5,235,0,ink)
   }
   path([0,277,225,400,225,800,0,800],'#3d1e2d');
   for(let i=0;i<12;i++)path([0,277+i*i*2,225,400+i*i*2],null,'#ad604133',2);
   for(let m=0;m<3;m++){
    path([0,200+m*15,225,18+m*40],null,'#110d16',3);
    for(let k=0;k<8;k++){
     let x=24+k*29,y=200+m*15+x*(-182+25*m)/225;
     oval(x,y,7,9,'#ffa64633');oval(x,y,2+k*.44,3+k*.5,'#ffecac')
    }
   }
   c.restore()
 }
 for(let side of [-1,1])for(let i=0;i<5;i++)lamp(225+side*(22+i*39),240-i*7,.33+i*.13,'',side*.1);
 sign(57,190,'力士めし',.79,'#285fb0',.05);sign(393,184,'喫茶スナック',.74,'#ce2160',-.055);
 sign(197,230,'九州食市',.5,'#bb2621');sign(253,230,'近畿食市',.5,'#107b79');
 paper(22,255,.82);paper(428,255,.82);
}
let alleyCache;
function night(){
 if(!alleyCache){alley();alleyCache=document.createElement('canvas');alleyCache.width=900;alleyCache.height=1600;alleyCache.getContext('2d').drawImage(el,0,0)}
 c.drawImage(alleyCache,0,0,450,800)
}
function title(x,y,s){
 local(x,y,s,()=>{
  box(-181,-36,362,73,10,'#371127',ink,5);
  box(-178,-33,356,66,9,null,'#ff6060',3);box(-173,-28,346,56,6,null,'#ffcd86',1.3);
  for(let d of [-1,1])for(let i=0;i<3;i++)oval(d*160,i*16-16,3,3,'#fff59d');
  txt('横丁',-92,1,48,cream,cream,1);
  local(52,1,1,()=>{c.transform(1,0,-.18,1,0,0);txt('DASH!',0,3,47,'#db292a');txt('DASH!',0,0,47,'#ffdb58')})
 },-.045)
}

function button(label,y){
 box(45,y-27,360,67,15,'#830e20',ink,3);
 box(45,y-34,360,65,15,R,'#ffcb64',3);
 box(52,y-27,346,51,10,null,'#ff9048',1);
 txt(label,225,y,25,W,W,1);star(78,y,.7,Y);star(372,y,.7,Y)
}
function home(){
 night();logo(225,51,276);box(395,13,45,44,12,ink,'#ffc878',1.5);txt(sound?'♪':'×',417,34,24,W);
 title(225,141,.99);
 for(let i=0;i<2;i++){
  let x=i?311:139,active=i===who;
  oval(x,364,60,10,'#0008');
  actor(i,x,368+(active?Math.sin(now*4)*4:0),active?160:148);
  box(x-71,361,142,36,9,active?R:ink,active?Y:W,2);
  txt((active?'✓  ':'')+(i?'赤のハナ':'紺のソウタ'),x,379,17,W)
 }
 dish(43,342,1.04,6,-.35);dish(406,342,1.04,1,.32);
 box(20,432,410,185,12,'#ffefd0','#b88447',3);
 box(28,440,394,169,8,null,'#d9a45b',1.5);
 box(67,416,316,43,8,'#b51929','#f6be65',2);txt('60秒  ご当地グルメ巡り',225,438,21,W,W,.6);
 dish(77,489,.88,0);txt('流れる名物料理をよけよう！',258,488,18,ink,ink,.5);
 local(77,541,.41,()=>raft(0,0));txt('お盆の中央に乗ると２倍！',258,540,18,ink);
 txt('３ミスで終了',225,584,16,'#982016');
  box(56,628,338,47,12,ink);
 txt('青 30点　 緑 60点　 赤 100点',225,652,17,Y);button('スタート',721)
}

function grad(y, h, ...colors) {
  let g = c.createLinearGradient(0, y, 0, y + h);
  colors.forEach((k, i) => g.addColorStop(i / (colors.length - 1), k));
  return g;
}
const plateColors = [['#165dc1', '#0a3779', '#a6dbff'], ['#008c52', '#004f35', '#a7faca'], ['#e41f36', '#931331', '#ffafb1']],
  reward = [30, 60, 100];
function raft(x, y, tier = 0) {
  let [rim, edge, center] = plateColors[tier];
  local(x, y, 1, () => {
    oval(0, 10, 86, 17, '#00396399');
    for (let d of [-1, 1]) for (let i = 0; i < 3; i++) oval(d * (79 + i * 5), 8 - i * 6, 6 - i, 2, '#b6ffef');

    box(-82,-21,164,46,13,edge,ink,2);
    box(-82,-25,164,45,13,rim,'#ffdf90',2);
    box(-75,-19,150,33,9,grad(-19,33,edge,rim),center,1.5);
    for(let d of [-1,1]){box(d*62-6,-5,12,5,2,ink);star(d*38,-3,.42,center)}
    oval(0,-3,18,12,null,center,1.5);txt('祭',0,-2,16,W)
  })
}

function banner() {
  box(0, 0, 450, 128, 0, '#470b19');
  box(0, 0, 450, 118, 0, grad(0, 118, '#29152c', '#4a1628', '#190e22'));
  for (let x = 0; x < 460; x += 32) for (let r of [6, 11, 16]) {
    c.beginPath();
    c.arc(x, 117, r, pi, 2 * pi);
    paint(null, '#ffd38c66', 1.4);
  }

  logo(93,26,145);
  txt(towns[deliveries%towns.length]+'食市',93,65,18,W,W,.4);
  paper(20,80,.49);paper(166,80,.49);

  for (let i = 0; i < 3; i++) local(60 + i * 33, 95, 1, () => {
    let heart = new Path2D('M0 10 C-4 6 -12 1 -11 -5 C-10 -12 -3 -12 0 -7 C3 -12 10 -12 11 -5 C12 1 4 6 0 10Z');
    let full = i < 3 - hits;
    c.fillStyle = full ? '#fff6db' : '#761326';
    c.fill(heart);
    c.strokeStyle = full ? '#ffd474' : '#de6875';
    c.lineWidth = 1.5;
    c.stroke(heart);
  });
  box(186, 8, 131, 102, 15, '#700f1f', '#ffd979', 2);
  box(191, 13, 121, 92, 11, grad(13, 92, '#b41724', '#8a091d'), '#ec8b45', 1);
  txt('スコア', 251, 31, 15, W);
  local(251, 69, 1 + Math.max(0, 1 - (now - pulse) * 5) * .05, () => {
    let n = String(score).padStart(4, '0'),
      z = n.length > 4 ? 34 : 42;
    txt(n, 0, 3, z, '#52081a');
    txt(n, 0, 0, z, grad(-20, 40, '#fff', '#fff7db', '#ffcb50'));
  });
  let urgent = sec <= 10;
  oval(356, 59, 32, 32, urgent ? '#fff2a5' : '#800e1c', '#ffc865', 2);
  c.beginPath();
  c.arc(356, 59, 32, -pi / 2, -pi / 2 + sec * pi / 30);
  paint(null, urgent ? '#ff633b' : '#fff5bd', 4);
  txt(Math.ceil(sec), 356, 54, 27, urgent ? R : W);
  txt('秒', 356, 76, 11, urgent ? R : W);
  local(419, 59, 1, () => {
    oval(0, 0, 22, 22, '#8c101e', '#ffc18a', 1.4);
    path([-13, -4, -8, -4, -2, -10, -2, 10, -8, 4, -13, 4], W);
    if (sound) {
      for (let r of [7, 12]) {
        c.beginPath();
        c.arc(0, 0, r, -.82, .82);
        paint(null, W, 2);
      }
    } else {
      path([3, -5, 13, 5], null, W, 2);
      path([13, -5, 3, 5], null, W, 2);
    }
  });
  box(0, 119, 450 * sec / 60, 6, 3, urgent ? '#ff7153' : '#ffdb76');
}

// プレイ画面
function game() {
  box(0, 0, 450, 800, 0, N);
  c.save();
  c.beginPath();
  c.rect(0, 128, 450, 672);
  c.clip();
  for (let r = Math.floor(cam) + 11; r >= Math.max(0, Math.floor(cam) - 1); r--) {
    let y = H(r),
      b = lane(r),
      s = scaleAt(y);
    c.save();
    c.translate(225, y);
    c.scale(s, (H(r - .5) - H(r + .5) + 1) / 60);
    c.translate(-225, -y);
    box(-16, y - 30, 482, 60, 0, '#102439');
    for (let a of [-12, 453]) box(a, y - 30, 9, 60, 0, grad(y - 30, 60, '#6d8792', '#e2e8e6', '#486777'));
    if (river(r)) {
      box(0, y - 31, 450, 62, 0, grad(y - 30, 60, '#192748', '#295578', '#1c3855'));
      c.save();
      c.beginPath();
      c.rect(0, y - 30, 450, 60);
      c.clip();
      for (let i = 0; i < 35; i++) {
        let x = ((i * 73 + b.speed * (60 - sec)) % 500 + 500) % 500 - 25;
        box(x, y - 27 + i * 17 % 54, 11 + i % 4 * 5, 2, 1, '#ffcd7355');
      }
      boat(r, x => raft(x, y, b.tier));
      c.restore();
    } else if (safe(r)) {
      box(0, y - 30, 450, 60, 0, grad(y - 30, 60, '#661a24', '#cf4524', '#82192b'));
      for (let i = 0; i < 7; i++) box(16 + i * 60, y - 26, 58, 52, 6, '#fbdfae', '#b56836', 1.5);
      if (b.end) {
        for (let i = 0; i < 7; i++) {
          box(16 + i * 60, y - 27, 58, 54, 6, b.stage % 2 ? '#172f52' : '#bd1927');
          box(18 + i * 60, y + 19, 54, 2, 0, '#ffd07a');
          if(i===0||i===6)sumo(45+i*60,y,.88);
          if(i===6)for(let xx of [130,320])txt(towns[(b.stage+1)%towns.length]+'食市',xx,y,16,W,W,.4);
        }
      }
    } else {
      box(0, y - 30, 450, 60, 0, '#122f3d');
      box(0, y - 26, 450, 52, 0, b.fast ? '#7c2533' : [['#344556', '#253748'], ['#244c54', '#173c46'], ['#433855', '#352e49']][b.stage % 3][r % 2]);
      c.save();
      c.beginPath();
      c.rect(0, y - 26, 450, 52);
      c.clip();
      for (let i = -1; i < 9; i++) {
        let x = i * 60 + b.speed * (60 - sec) % 60,
          d = Math.sign(b.speed);
        box(x, y - 26, 2, 52, 0, '#0c1d2b88');
        box(x + 2, y - 26, 1, 52, 0, '#ffffff26');
      }
      c.restore();
      let shade = c.createLinearGradient(0, y - 26, 0, y + 26);
      shade.addColorStop(0, '#04182977');
      shade.addColorStop(.32, '#ffffff10');
      shade.addColorStop(1, '#00182655');
      box(0, y - 26, 450, 52, 0, shade);
      for (let v of [-27, 26]) box(0, y + v, 450, 1, 0, '#adc4bd');
      c.save();
      c.beginPath();
      c.rect(0, y - 32, 450, 64);
      c.clip();
      each(r, (x,k)=>{let choices=plates[b.stage%plates.length];dish(x,y-1,1,choices[menu.indexOf(k)%3])});
      c.restore();
    }
    if (b.bonus >= 0 && !got.has(r)) {
      let clear = true;
      each(r, x => {
        if (Math.abs(x - X(b.bonus)) < 43) clear = false;
      });
      if (clear) dish(X(b.bonus), y - 2 + Math.sin(now * 5) * 2, .83, 4);
    }
    c.restore();
  }
  let p = Math.max(0, (jump - now) / .16),
    j = Math.sin(p * pi),
    x = X(p ? col + (ox - col) * p : col),
    y = H(p ? row + (oy - row) * p : row);
  let sc = scaleAt(y);
  x = 225 + (x - 225) * sc;
  oval(x, y + 18, (24 - j * 6) * sc, 7 * sc, '#051c2966');
  if (now < inv) c.globalAlpha = .79 + .18 * Math.cos(now * 24);
  let squish = Math.max(0, 1 - (now - land) * 9);
  let lean = p ? (col - ox) * j * .24 : 0;
  back(x, y + 22 - 23 * j, (67 + 4 * j - squish * 7 + Math.sin(now * 5) * 1.2) * sc, lean, j, now < hurt);
  c.globalAlpha = 1;
  particles();
  fx = fx.filter(f => now - f.at < .62);
  for (let f of fx) {
    let age = now - f.at;
    c.globalAlpha = Math.min(1, 3 - age * 5);
    txt(f.msg, f.x, f.y - age * 63, 24, f.k, N, 5);
  }
  c.restore();
  c.globalAlpha = 1;
  box(0, 774, 450, 26, 0, '#102436');
  box(0, 774, 450, 2, 0, '#e9c685');
  banner();
  if(now<cheerUntil){
    let u=cheerUntil-now;
    c.save();c.globalAlpha=Math.min(1,u*4);
    for(let d of [-1,1]){sumo(225+196*d,180+Math.sin(u*13)*6,1.22);star(225+169*d,155,.7,Y)}
    c.restore()
  }
  if (now < flash) {
    let y = 290;
    box(42, y - 24, 366, 48, 24, '#092738ee', '#ffd67e', 2);
    txt(notice, 225, y, 21, Y);
  }
}

// 結果と端末内ランキング
function result() {
  night();
  curtain();
  actor(12 + who, 64, 178, 86);
  actor(13 - who, 386, 178, 86);
  box(101,101,248,61,12,ink,'#ffb734',2);
  txt(hits >= 3 ? 'ゲーム終了！' : 'タイムアップ！', 225, 133, 29, W, W, 1);
  box(25, 183, 400, 425, 28, W);
  txt('今回のスコア', 225, 230, 21, N);
  txt(score + ' 点', 225, 296, 55, R, R, 1);
  txt(high + ' 段　横丁 ' + deliveries + ' 軒　福銭 ' + coins + ' 枚', 225, 360, 18, N);
  box(65, 402, 320, 41, 20, N);
  txt('この端末の TOP 3', 225, 422, 18, Y);
  for (let i = 0; i < 3; i++) {
    txt(i + 1 + ' 位', 130, 478 + i * 45, 21, i ? N : R);
    txt(best[i] == null ? '―' : best[i] + ' 点', 285, 478 + i * 45, 23, N);
  }
  particles();
  button('もう一度', 680);
  txt('タイトルへ', 225, 763, 18);
}
let touch;
el.onpointercancel = () => touch = null;
el.onpointerdown = e => {
  if (!e.isPrimary) return;
  if (sound || point(e)[0] > 392 && point(e)[1] < 116) unlock();
  el.setPointerCapture(e.pointerId);
  touch = point(e);
};
function point(e) {
  let b = el.getBoundingClientRect();
  return [(e.clientX - b.left) * 450 / b.width, (e.clientY - b.top) * 800 / b.height];
}
el.onpointerup = e => {
  if (!touch || !e.isPrimary) return;
  let [x, y] = touch,
    [u, v] = point(e);
  touch = null;
  if (x > 392 && y < (mode === "play" ? 116 : 85)) {
    sound = !sound;
    bgm();
    if (audio) {
      if (sound) audio.resume();else audio.suspend();
    }
    return;
  }
  if (mode == 'home' && y > 215 && y < 403) {
    who = x < 225 ? 0 : 1;
    play('coin');
    return;
  }
  if (mode != 'play') {
    if (y > 635 && y < 760 && x > 45 && x < 405 && (mode == 'home' ? y > 680 : y < 725)) begin();else if (mode == 'result' && y > 730) mode = 'home';
    return;
  }
  let dx = u - x,
    dy = v - y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) > 18) Math.abs(dx) > Math.abs(dy) ? move(Math.sign(dx), 0) : move(0, -Math.sign(dy));else move(0, 1);
};
const dirs = [[-1, 0], [0, 1], [0, -1], [1, 0]];
onkeydown = e => {
  if (sound) unlock();
  if (mode != 'play') {
    if (!e.repeat && ['Enter', 'Space'].includes(e.code)) begin();
    return;
  }
  let d = ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight', 'KeyA', 'KeyW', 'KeyS', 'KeyD', 'Space'].indexOf(e.code);
  if (d >= 0) move(...dirs[d === 8 ? 1 : d % 4]);
};
function frame(ms) {
  tick(ms);
  (mode == 'play' ? game : mode == 'home' ? home : result)();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

