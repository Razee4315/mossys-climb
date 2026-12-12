// Dawn over Mossmore. Bake the landscape and lettering once at native resolution.
const INK = '#112936';
function pixelBox(g, x, y, w, h, fill, cut = 2) {
  g.fillStyle = fill;
  g.fillRect(x, y + cut, w, h - cut * 2);
  for (let i = 0; i < cut; i++) {
    const d = cut - i;
    g.fillRect(x + d, y + i, w - d * 2, 1);
    g.fillRect(x + d, y + h - 1 - i, w - d * 2, 1);
  }
}
function paintTools(g) {
  function box(x, y, w, h, c) {
    g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function oval(x, y, w, h, c) {
    for (let j = -h; j <= h; j++) {
      const r = Math.round(w * Math.sqrt(1 - (j / (h + 0.25)) ** 2));
      box(x - r, y + j, 2 * r + 1, 1, c);
    }
  }
  function stroke(x, y, u, v, c, w = 1) {
    const n = Math.max(1, Math.abs(x - u), Math.abs(y - v));
    for (let i = 0; i <= n; i++) box(lerp(x, u, i / n), lerp(y, v, i / n), w, w, c);
  }
  return { box, oval, stroke };
}

function paintWordmark(g, cx) {
  // Eight-row block letters with inset highlights and a carved lower edge.
  const letters = {
    M: ['##...##','###.###','#######','#######','##.#.##','##...##','##...##','##...##'],
    O: ['.####.','######','##..##','##..##','##..##','##..##','######','.####.'],
    S: ['.####','#####','##...','####.','.####','...##','#####','####.'],
    Y: ['##..##','##..##','##..##','.####.','..##..','..##..','..##..','..##..'],
    "'": ['##','##','#.','..','..','..','..','..'],
    C: ['.#####','######','##....','##....','##....','##....','######','.#####'],
    L: ['##...','##...','##...','##...','##...','##...','#####','#####'],
    I: ['##','##','##','##','##','##','##','##'],
    B: ['#####.','######','##..##','#####.','######','##..##','######','#####.'],
  };
  const {box, stroke, oval} = paintTools(g);
  for (const [word, y, s, face, shade, edge] of [
    ["MOSSY'S", 17, 3, '#d3ff79', '#91df54', '#33965c'],
    ['CLIMB', 47, 4, '#fffbd4', '#ffdc73', '#e67b38'],
  ]) {
    const width = [...word].reduce((n, c) => n + (letters[c][0].length + 1) * s, -s);
    for (let pass = 0; pass < 3; pass++) {
      let x = cx - Math.floor(width / 2);
      for (const c of word) {
        const rows = letters[c];
        rows.forEach((r, j) => [...r].forEach((p, i) => {
          if (p !== '#') return;
          const u = x + i * s, v = y + j * s;
          if (!pass) box(u - 3, v - 3, s + 6, s + 10, INK);
          else if (pass === 1) box(u, v + 3, s, s, edge);
          else {
            box(u, v, s, s, j < 5 ? face : shade);
            if (!j || rows[j - 1][i] !== '#') box(u, v, s, 1, '#ffffee');
          }
        }));
        x += (rows[0].length + 1) * s;
      }
    }
  }
  // A sprout growing from the M.
  const sx = cx - 51;
  for (const d of [1,-1]) {
    const y = d === 1 ? 6 : 9;
    stroke(sx, 14, sx + d * 7, y, INK, 3);
    oval(sx + d * 8, y, 6, 4, INK);
    oval(sx + d * 8, y, 4, 2, '#80da46');
    stroke(sx, 14, sx + d * 9, y - 1, '#caff78', 2);
  }
}

function valleyScene() {
  const c = newCanvas(VW, VH), g = c.getContext('2d'), rng = mulberry32(812);
  const {box, oval, stroke} = paintTools(g);
  const hx = Math.round(VW * .738), cx = Math.round(VW * .263);
  const sky = g.createLinearGradient(0, 0, 0, 145);
  sky.addColorStop(0, '#479ec5'); sky.addColorStop(.42, '#9ce1dd');
  sky.addColorStop(.72, '#ffe7ad'); sky.addColorStop(1, '#ffac80');
  box(0, 0, VW, VH, sky);
  const sun = hx - 49;
  for (const r of [52, 40, 32, 25]) oval(sun, 58, r, r, r === 25 ? '#fffcd4' : '#fff2ae42');
  for (let n = 0; n < 23; n++) {
    const x = rng() * VW, y = 12 + rng() * 90, w = 8 + rng() * 46;
    box(x, y, w, 1, '#fff8d6');
    for (let i = 2; i < w - 4; i += 4) {
      const h = Math.floor(1 + Math.sin(i / w * Math.PI) * rng() * 7);
      oval(x + i, y - 1, 5, h, '#fff5d9');
    }
    box(x + 3, y + 2, w * .6, 1, '#ffdfba');
  }
  // Jagged ridges, morning light on the ridgelines, snow in the gullies.
  for (let i = 0; i < 3; i++) {
    const colors = [['#779cbb','#a5c4d2','#ffedce'],['#51859a','#76aeb1','#bdd6d3'],['#29687a','#3c8590','#82b9ad']][i];
    const peaks = [[-12,110],[VW*.24,65],[VW*.39,92],[VW*.51,46],[VW*.63,100],[VW*.88,52],[VW+12,80]];
    for (let x = 0; x < VW; x++) {
      let top = 250, slope = 0;
      for (const [px, py] of peaks) {
        const d = x - px + i * 41;
        const y = py + i * 33 + Math.abs(d) * (1.03 - i * .18);
        if (y < top) { top = y; slope = d; }
      }
      top = Math.round(top + Math.sin(x * .3) * 2 + Math.sin(x * .69) * 1.6 + rng() * 2);
      box(x, top, 1, VH, colors[0]);
      const lit = slope < 0 ? 18 + Math.sin(x * .4) * 8 : 3;
      box(x, top, 1, lit + rng() * 5, colors[1]);
      const snow = (82 + i * 19 - top) * .54 + Math.sin(x * .52) * 4;
      if (snow > 0) box(x, top, 1, snow, slope < 0 ? colors[2] : colors[1]);
    }
    for (let n = 0; n < 18; n++) box(rng() * VW, 98 + i*30 + rng()*25, 18 + rng()*54, 1, '#fff5cb52');
  }
  function pine(x, base, h, color) {
    box(x, base - h, 1, h, color);
    for (let j = 0; j < 7; j++) {
      const y = base - h + j * h * .105, w = h * (.042 + j * .022);
      for (let k = 0; k < h * .22; k++) {
        const s = Math.round(w * (k / (h * .22)) * (.75 + rng() * .42));
        box(x - s, y + k, 1 + 2*s, 1, color);
      }
    }
  }
  for (let i = 0; i < 3; i++) {
    const col = ['#286c70','#155359','#103b47'][i];
    for (let x = -5; x < VW + 6; x += 2 + rng() * 5) {
      const y = 129 + i * 22 + Math.sin(x / 58 + i * .45 - 2) * 15;
      pine(x, y + 5, 8 + rng() * (18 + 6*i), col);
      box(x - 4, y+4, 10, VH, col);
    }
  }
  for (const x of [-1, 24, 45, VW-18, VW+2]) pine(x, 195, x < 5 || x >= VW ? 203 : 116 + rng()*42, '#113440');
  // The flowered overlook.
  for (let x = 0; x < VW; x++) {
    const d = x - hx, y = Math.round(161 + Math.min(47, Math.max(0, -d - 34) * .83) + Math.sin(d * .09) * 2 + rng() * 3);
    box(x, y, 1, 90, '#112d39');
    box(x, y, 1, 14 + rng() * 12, '#16534c');
    box(x, y, 1, 10 + rng()*4, '#308350');
    box(x, y, 1, 5 + rng()*3, '#80c447');
    box(x, y, 1, 2, '#daf25e');
    if (rng() < .5) stroke(x,y,x + Math.round(rng()*6-3), y - Math.round(rng()*5), '#bcdf51');
  }
  for (let i = 0; i < 200; i++) {
    const x = Math.floor(rng()*VW), y = 213 - rng()*30;
    const h = 2 + Math.floor(rng()*6);
    for (let j=0;j<h;j++) box(x+j, y-j, 1, Math.round(Math.sin(j/h*Math.PI)*h*.65), pick2(['#236756','#419254','#11483f'],rng()));
  }
  for (let i = 0; i < 35; i++) {
    const x = Math.floor(rng()*VW), y = 177 + rng()*32;
    if (x < cx + 78 || Math.abs(x - hx) < 22) continue;
    stroke(x, y, x-2, y+10, '#65b64b', 2);
    const col = i%3 === 0 ? '#fffac7' : i%3 === 1 ? '#ff8b4a' : '#ff5360';
    oval(x,y,4,1,col); oval(x,y,1,4,col); oval(x,y,2,2,'#ffcc41');
  }
  for (let i = 0; i < 3; i++) {
    const x = hx - 82 + i*10, y = 28 - (i%2)*5 + i*2;
    stroke(x-3,y-2,x,y,'#385673'); stroke(x,y,x+3,y-2,'#385673');
  }
  oval(hx,164,39,4,'#16433ddd');
  paintWordmark(g, cx);
  return c;
}

// A separate portrait lets the scarf flutter independently of the breathing pose.
function frogPortrait(blink) {
  const c = newCanvas(54, 54), { box, oval, stroke } = paintTools(c.getContext('2d'));
  const green = '#8bdf49', mint = '#d3ff74', leaf = '#4eb94c', jade = '#208659';
  function shape(x,y,w,h,col) {
    oval(x,y,w+1,h+1,INK); oval(x,y,w,h,col);
  }
  shape(29,38,14,11,jade); oval(27,37,12,10,green);
  oval(25,39,10,9,'#fff0a6');
  for (const x of [16,36]) {
    shape(x,45,7,5,jade); oval(x-1,44,6,4,leaf);
    shape(x-3,49,7,2,green); box(x-8,48,6,1,mint);
  }
  shape(41,34,5,7,'#904630'); oval(42,32,4,4,'#cf7736'); box(43,34,3,2,'#ffcd51');
  shape(28,33,15,4,'#b32343'); oval(27,32,14,3,'#f04445'); stroke(15,31,33,32,'#ff8760');
  shape(26,21,20,12,jade); oval(25,20,19,11,leaf); oval(24,19,18,10,green);
  oval(21,26,14,5,'#fff1ab'); oval(20,25,14,4,'#fff9cb');
  for (const x of [14,34]) {
    shape(x,13,9,10,leaf); oval(x-1,12,8,9,green); oval(x-2,10,7,7,mint);
    if (!blink) {
      oval(x-1,13,7,8,'#fffbe4'); oval(x-3,13,4,6,INK);
      oval(x-4,11,1,2,'#ffffff'); box(x-2,16,2,1,'#6fa7ac');
    } else { oval(x-1,13,8,8,green); stroke(x-6,15,x-3,13,INK); stroke(x-3,13,x+3,15,INK); }
  }
  oval(36,23,4,1,'#ff8868'); oval(8,22,2,1,'#ff8868');
  box(18,21,1,1,jade); box(22,21,1,1,jade);
  stroke(14,24,17,26,INK); box(18,26,7,1,INK); stroke(25,26,29,23,INK);
  box(37,18,2,2,mint); box(40,17,1,1,mint);
  shape(34,41,4,5,leaf); oval(33,40,3,4,green); oval(32,39,1,2,mint);
  shape(15,40,3,4,leaf); oval(14,39,2,3,green);
  return c;
}

const Valley = {
  draw(t) {
    if (!this.scene) {
      this.scene = valleyScene();
      this.frog = [frogPortrait(false), frogPortrait(true)];
    }
    ctx.drawImage(this.scene, 0, 0);
    const x = Math.round(VW * .738), y = 61 + Math.round(Math.sin(t * 3));
    const {box} = paintTools(ctx);
    for (let i = 0; i < 63; i++) {
      const top = y + 60 - i*.36 + Math.sin(t*4 - i*.1)*4;
      const w = 12 - (i > 47 ? Math.floor((i-47)*.53) : 0);
      box(x+23+i,top-2,1,w+4,INK); box(x+23+i,top,1,w,'#af2440');
      box(x+23+i,top,1,w*.7,'#f54444'); box(x+23+i,top,1,2,'#ff9965');
    }
    ctx.drawImage(this.frog[t%4.5>4.34?1:0],x-54,y,108,108);
    for (let i=0;i<22;i++) {
      const u = (i*43 + t*7)%VW, v = 130 + 52*Math.sin(i*5 + t*.46);
      if (u < VW*.49 || Math.abs(u-x)<48) continue;
      box(u, v, 2, 2, '#fff390'); box(u+1,v-1,1,4,'#fff9c5');
    }
  },
};

function paintCamp() {
  const c = newCanvas(84,56), {box,oval,stroke}=paintTools(c.getContext('2d'));
  // Pine silhouette, cloth shelter, guylines and a string of pennants.
  for(const [x,h] of [[4,54],[15,44],[49,34]]) {
    stroke(x,54,x,57-h,'#573c39',3);
    for(let k=0;k<4;k++) {
      const y=56-h+k*7;
      for(let i=0;i<14;i++) {
        const r=Math.floor(i*(.4+.13*k));
        box(x-r,y+i,r*2+1,1,'#246553');
        box(x,y+i,r+1,1,i<10?'#429358':'#337558');
      }
    }
  }
  stroke(21,25,68,36,'#72463c');
  for(let j=0;j<4;j++) {
    const x=35+j*8,y=29+j*2;
    for(let i=0;i<5;i++) box(x+Math.floor(i/2),y+i,5-i,1,j%2?'#ffba49':'#e3514d');
  }
  stroke(68,33,68,55,'#5b3833',2);
  for(let i=0;i<25;i++) {
    const start=24-Math.floor(i*.72);
    box(start,30+i,17+Math.floor(i*1.38),1,'#603537');
    box(start+1,30+i,14+Math.floor(i*1.38),1,i%6===0?'#dd8246':'#f5a34b');
    box(39-i*.55,30+i,2+Math.floor(i*1.16),1,'#ffe49b');
    box(40-i*.41,31+i,Math.floor(i*.76),1,'#854438');
    if(i>3) box(40-i*.32,31+i,Math.floor(i*.58),1,'#352a30');
  }
  stroke(22,28,5,55,'#ffd774');
  stroke(40,28,56,55,'#d45d36',2);
  stroke(39,29,23,54,'#ffdc7c',2);
  for(let i=0;i<8;i++) oval(4+i*3,53,4,3+i%3,i%2?'#328350':'#6bb944');
  box(65,39,8,10,INK); box(66,41,6,6,'#ff9b37'); box(67,41,4,5,'#fff598');
  return c;
}

function drawStandards(A,type,t) {
  const col={bramble:'#80dc76',ignis:'#ff944e',glacia:'#9fe6ff',boss:'#e5b4ff'}[type];
  const {box} = paintTools(ctx);
  for (const dir of [-1,1]) {
    const x=A.x+A.w/2+dir*123, y=A.y+62;
    for(let i=-9;i<=9;i++) {
      const h=38-Math.abs(i)+Math.round(Math.sin(i*.19+t*2));
      box(x+i,y+2,1,h,Math.abs(i)===8?col:'#172836dc');
      box(x+i,y+h,1,2,col);
    }
    box(x-11,y,23,2,'#ac7140'); box(x-13,y-1,3,4,'#ffda71'); box(x+11,y-1,3,4,'#ffda71');
    for(const d of [-1,1]) box(x+d*8,y-48,1,48,'#503339');
    Font.draw('👑',x,y+10,{align:'center',color:col});
  }
}
