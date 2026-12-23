// juju 提醒小幫手 — 免費卡片範本（直式 3:4，1080×1440）
// 所有圖案都是程式畫的，不用下載任何圖片，所以完全免費、沒有版權問題。

export const W = 1080;
export const H = 1440;

export const THEMES = {
  christmas: { name: '聖誕節', emoji: '🎄', title: '聖誕快樂', styles: 3 },
  newyear:   { name: '新年',   emoji: '🧧', title: '新年快樂', styles: 3 },
  birthday:  { name: '生日',   emoji: '🎂', title: '生日快樂', styles: 3 },
  thanks:    { name: '感謝',   emoji: '💐', title: '謝謝你',   styles: 3 },
  love:      { name: '祝福',   emoji: '💌', title: '給你的祝福', styles: 3 },
};

export const COLORS = ['classic', 'warm', 'cool', 'soft'];
export const COLOR_NAMES = { classic: '經典', warm: '溫暖', cool: '清爽', soft: '柔和' };

// 每個主題 × 色調的配色：bg 背景漸層、ink 文字、accent 主裝飾色、accent2 次裝飾色、frame 外框
const PALETTES = {
  christmas: {
    classic: { bg: ['#0E3B2C', '#1B5A43'], ink: '#FFF8EC', accent: '#E0B05A', accent2: '#C8423B', frame: '#E0B05A' },
    warm:    { bg: ['#6E1A1A', '#A8322C'], ink: '#FFF6E6', accent: '#F0C46A', accent2: '#2E6B4E', frame: '#F0C46A' },
    cool:    { bg: ['#10294A', '#24507C'], ink: '#F2F7FC', accent: '#DCE8F5', accent2: '#9CC3E8', frame: '#DCE8F5' },
    soft:    { bg: ['#FBF4EA', '#EEDCC6'], ink: '#3B2E28', accent: '#B5473A', accent2: '#2F6B4F', frame: '#C9A36A' },
  },
  newyear: {
    classic: { bg: ['#8E1616', '#C62E28'], ink: '#FFF4D6', accent: '#F2C14E', accent2: '#FFDF8C', frame: '#F2C14E' },
    warm:    { bg: ['#B23A1E', '#E0662F'], ink: '#FFF6E2', accent: '#FFD36B', accent2: '#FFF0B8', frame: '#FFD36B' },
    cool:    { bg: ['#3A1238', '#7A1F4E'], ink: '#FFF0F4', accent: '#F2C14E', accent2: '#F7A8B8', frame: '#F2C14E' },
    soft:    { bg: ['#FFF6E8', '#FBE2C6'], ink: '#8A1C1C', accent: '#D4483B', accent2: '#E7B14A', frame: '#D9A24A' },
  },
  birthday: {
    classic: { bg: ['#FFEFF3', '#FFD9E3'], ink: '#5A2A3A', accent: '#F27C9B', accent2: '#7CCBBB', frame: '#F2A7BA', multi: ['#F27C9B', '#7CCBBB', '#F6C25B', '#9DB7F0', '#C79BF0'] },
    warm:    { bg: ['#FFF3E4', '#FFDDBA'], ink: '#5C3418', accent: '#F28C4B', accent2: '#F6C25B', frame: '#F2A66B', multi: ['#F28C4B', '#F6C25B', '#E86A6A', '#7CCBBB', '#F2A7BA'] },
    cool:    { bg: ['#EEF5FF', '#D6E6FB'], ink: '#24344F', accent: '#6E9BE8', accent2: '#7CCBBB', frame: '#9DB7F0', multi: ['#6E9BE8', '#7CCBBB', '#C79BF0', '#F6C25B', '#9DD3F0'] },
    soft:    { bg: ['#FBF6F0', '#F1E6DA'], ink: '#4A3B36', accent: '#E3A595', accent2: '#A8D5CB', frame: '#D9C2A8', multi: ['#E3A595', '#A8D5CB', '#EBCB8B', '#B9C7E8', '#D7B8E8'] },
  },
  thanks: {
    classic: { bg: ['#F3FBF8', '#D8F1EA'], ink: '#24473F', accent: '#3FAE9C', accent2: '#F3B49C', frame: '#7CCBBB' },
    warm:    { bg: ['#FFF7EE', '#FCE3CF'], ink: '#5A3A28', accent: '#E3917A', accent2: '#8FBF7A', frame: '#E8B49A' },
    cool:    { bg: ['#F1F6FC', '#DCE8F5'], ink: '#26384D', accent: '#5D8FC9', accent2: '#A9C8E6', frame: '#A9C8E6' },
    soft:    { bg: ['#FBF6F0', '#F3ECE4'], ink: '#3E3A36', accent: '#9CB89A', accent2: '#F0C2B0', frame: '#D6CBBE' },
  },
  love: {
    classic: { bg: ['#FFF5F0', '#FCE2D6'], ink: '#5A2E2A', accent: '#E3786A', accent2: '#F3B49C', frame: '#EAA595' },
    warm:    { bg: ['#FFF0E8', '#FFD2C0'], ink: '#6A2A1E', accent: '#D9564A', accent2: '#F6A77E', frame: '#E5896E' },
    cool:    { bg: ['#F5F2FF', '#E2DBFB'], ink: '#35295A', accent: '#8C78E0', accent2: '#C3B5F2', frame: '#B0A2EC' },
    soft:    { bg: ['#FBF6F0', '#F4E9E2'], ink: '#4A3A36', accent: '#D9A3A0', accent2: '#BFD9CF', frame: '#E0C9C0' },
  },
};

// 每一款的版面：文字放在哪個高度（裝飾在上方的款式，文字就往下放）
const LAYOUTS = {
  christmas: [{ title: 0.24, msg: 0.35 }, { title: 0.46, msg: 0.57 }, { title: 0.40, msg: 0.70 }],
  newyear:   [{ title: 0.40, msg: 0.52 }, { title: 0.47, msg: 0.58 }, { title: 0.34, msg: 0.46 }],
  birthday:  [{ title: 0.30, msg: 0.42 }, { title: 0.36, msg: 0.48 }, { title: 0.40, msg: 0.52 }],
  thanks:    [{ title: 0.38, msg: 0.50 }, { title: 0.40, msg: 0.52 }, { title: 0.36, msg: 0.48 }],
  love:      [{ title: 0.40, msg: 0.52 }, { title: 0.36, msg: 0.48 }, { title: 0.42, msg: 0.54 }],
};

/** 預設的卡片內容 */
export function defaultCard(theme = 'christmas') {
  const t = THEMES[theme] || THEMES.love;
  return { theme: THEMES[theme] ? theme : 'love', style: 0, color: 'classic', title: t.title, message: '', signature: 'juju', toName: '' };
}

/** 合併修改（只改有給的欄位） */
export function mergeCard(card, patch = {}) {
  const c = { ...card };
  if (patch.theme && THEMES[patch.theme] && patch.theme !== c.theme) {
    c.theme = patch.theme;
    c.style = 0;
    if (!patch.title) c.title = THEMES[patch.theme].title;
  }
  for (const k of ['title', 'message', 'signature']) if (typeof patch[k] === 'string') c[k] = patch[k].trim();
  if (typeof patch.to_name === 'string') c.toName = patch.to_name.trim();
  if (patch.color && COLORS.includes(patch.color)) c.color = patch.color;
  if (Number.isInteger(patch.style)) c.style = ((patch.style % 3) + 3) % 3;
  if (patch.next_style) c.style = (c.style + 1) % THEMES[c.theme].styles;
  return c;
}

/* ================= 畫圖 ================= */

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const isLatin = (s) => /^[\x00-\x7F\s’'!,.&-]+$/.test(s || '');
const SERIF = '"Noto Serif TC", "Songti TC", serif';
const SANS = '"Noto Sans TC", "PingFang TC", sans-serif';
const SCRIPT = '"Great Vibes", cursive';

export async function loadFonts(card) {
  if (!document.fonts) return;
  const sample = `${card.title}${card.message}${card.signature}${card.toName}給—`;
  await Promise.all([
    document.fonts.load(`700 100px "Noto Serif TC"`, sample),
    document.fonts.load(`500 50px "Noto Serif TC"`, sample),
    document.fonts.load(`400 40px "Noto Sans TC"`, sample),
    document.fonts.load(`140px "Great Vibes"`, 'Merry Christmas'),
  ]).catch(() => {});
}

/** 把卡片畫到 canvas 上 */
export async function renderCard(canvas, card) {
  await loadFonts(card);
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const p = PALETTES[card.theme][card.color] || PALETTES[card.theme].classic;
  const layout = LAYOUTS[card.theme][card.style] || LAYOUTS[card.theme][0];
  const rand = rng(card.theme.length * 97 + card.style * 13 + 7);

  // 背景
  const g = ctx.createLinearGradient(0, 0, W * 0.3, H);
  g.addColorStop(0, p.bg[0]);
  g.addColorStop(1, p.bg[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // 柔光
  glow(ctx, W * 0.5, H * layout.title, 620, hexA(p.ink, 0.10));

  DECOR[card.theme](ctx, p, card.style, rand);

  // 外框
  ctx.strokeStyle = hexA(p.frame, 0.85);
  ctx.lineWidth = 4;
  roundRect(ctx, 44, 44, W - 88, H - 88, 36);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = hexA(p.frame, 0.5);
  roundRect(ctx, 60, 60, W - 120, H - 120, 26);
  ctx.stroke();

  drawText(ctx, card, p, layout);
  return canvas;
}

/** 輸出成 JPEG（base64，不含開頭），給雲端存檔用 */
export function toJpegBase64(canvas, quality = 0.9) {
  return canvas.toDataURL('image/jpeg', quality).split(',')[1];
}

function drawText(ctx, card, p, layout) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = p.ink;

  // 給 ○○
  if (card.toName) {
    ctx.font = `500 46px ${SERIF}`;
    ctx.globalAlpha = 0.85;
    ctx.fillText(`給 ${card.toName}`, W / 2, H * layout.title - 120);
    ctx.globalAlpha = 1;
  }

  // 標題
  const title = card.title || '';
  if (isLatin(title)) {
    fitFont(ctx, title, SCRIPT, '', 150, W - 220);
  } else {
    fitFont(ctx, title, SERIF, '700', 120, W - 220);
  }
  ctx.shadowColor = hexA('#000000', 0.12);
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 3;
  ctx.fillText(title, W / 2, H * layout.title);
  ctx.shadowColor = 'transparent';

  // 小分隔線
  const yLine = H * layout.title + 82;
  ctx.strokeStyle = hexA(p.accent, 0.9);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 70, yLine);
  ctx.lineTo(W / 2 - 14, yLine);
  ctx.moveTo(W / 2 + 14, yLine);
  ctx.lineTo(W / 2 + 70, yLine);
  ctx.stroke();
  ctx.fillStyle = p.accent;
  diamond(ctx, W / 2, yLine, 8);
  ctx.fillStyle = p.ink;

  // 祝福語
  if (card.message) {
    ctx.font = `500 50px ${SERIF}`;
    const lines = wrap(ctx, card.message, W - 280);
    const lh = 82;
    let y = H * layout.msg + 30;
    for (const line of lines.slice(0, 6)) { ctx.fillText(line, W / 2, y); y += lh; }
  }

  // 署名
  if (card.signature) {
    ctx.textAlign = 'right';
    ctx.font = `500 46px ${SERIF}`;
    ctx.globalAlpha = 0.9;
    const yy = Math.min(H - 150, H * layout.msg + 30 + 82 * Math.max(1, wrapCount(ctx, card.message)) + 70);
    ctx.fillText(`— ${card.signature}`, W - 170, yy);
    ctx.globalAlpha = 1;
  }
}

function fitFont(ctx, text, family, weight, size, maxW) {
  let s = size;
  do {
    ctx.font = `${weight} ${s}px ${family}`.trim();
    if (ctx.measureText(text).width <= maxW) return;
    s -= 6;
  } while (s > 40);
}

function wrapCount(ctx, text) {
  if (!text) return 0;
  ctx.font = `500 50px ${SERIF}`;
  return Math.min(6, wrap(ctx, text, W - 280).length);
}

// 中文逐字換行；遇到換行符號或標點後自然斷行
function wrap(ctx, text, maxW) {
  const out = [];
  for (const para of String(text).split(/\n/)) {
    let line = '';
    for (const ch of para) {
      const test = line + ch;
      if (ctx.measureText(test).width > maxW && line) {
        // 不要讓標點跑到行首
        if (/[，。！？、；：」』）,.!?]/.test(ch)) { out.push(test); line = ''; continue; }
        out.push(line);
        line = ch;
      } else line = test;
    }
    if (line) out.push(line);
  }
  return out;
}

/* ================= 各主題的裝飾 ================= */

const DECOR = {
  christmas(ctx, p, style, r) {
    // 雪花點點
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = hexA(p.ink, 0.15 + r() * 0.35);
      dot(ctx, r() * W, r() * H, 2 + r() * 6);
    }
    if (style === 0) {
      // 底部一棵聖誕樹
      const cx = W / 2, base = H - 140;
      ctx.fillStyle = hexA(p.accent2 === '#C8423B' ? '#2F7A58' : p.accent2, 0.95);
      for (let i = 0; i < 4; i++) {
        const w = 360 - i * 78, y = base - i * 88;
        tri(ctx, cx, y - 150, cx - w / 2, y, cx + w / 2, y);
      }
      ctx.fillStyle = '#7A4A2A';
      ctx.fillRect(cx - 28, base, 56, 50);
      ctx.fillStyle = p.accent;
      star(ctx, cx, base - 3 * 88 - 165, 36, 5);
      const colors = [p.accent, p.accent2, p.ink];
      for (let i = 0; i < 16; i++) {
        const lvl = Math.floor(r() * 4);
        const w = (360 - lvl * 78) * 0.42;
        ctx.fillStyle = colors[i % 3];
        dot(ctx, cx + (r() * 2 - 1) * w, base - lvl * 88 - 25 - r() * 50, 9);
      }
    } else if (style === 1) {
      // 上方垂掛的彩球
      const n = 6;
      for (let i = 0; i < n; i++) {
        const x = 150 + (i * (W - 300)) / (n - 1);
        const len = 140 + r() * 200;
        ctx.strokeStyle = hexA(p.accent, 0.7);
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x, 44); ctx.lineTo(x, len); ctx.stroke();
        ctx.fillStyle = i % 2 ? p.accent2 : p.accent;
        dot(ctx, x, len + 34, 34);
        ctx.fillStyle = hexA('#FFFFFF', 0.35);
        dot(ctx, x - 11, len + 22, 9);
        ctx.fillStyle = p.accent;
        ctx.fillRect(x - 12, len - 4, 24, 12);
      }
    } else {
      // 圍繞標題的花圈
      const cx = W / 2, cy = H * 0.40, rad = 340;
      for (let i = 0; i < 70; i++) {
        const a = (i / 70) * Math.PI * 2;
        ctx.fillStyle = i % 2 ? '#2F7A58' : '#3E9A70';
        if (p === PALETTES.christmas.cool) ctx.fillStyle = i % 2 ? '#BFD6EE' : '#E6EFF8';
        leaf(ctx, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, 46, 18, a + Math.PI / 2);
      }
      for (let i = 0; i < 18; i++) {
        const a = r() * Math.PI * 2;
        ctx.fillStyle = p.accent2 === '#2F6B4F' ? '#B5473A' : p.accent2;
        dot(ctx, cx + Math.cos(a) * (rad + (r() - 0.5) * 30), cy + Math.sin(a) * (rad + (r() - 0.5) * 30), 11);
      }
      ctx.fillStyle = p.accent;
      bow(ctx, cx, cy + rad + 10, 60);
    }
  },

  newyear(ctx, p, style, r) {
    if (style === 0) {
      // 煙火
      for (let k = 0; k < 5; k++) {
        const cx = 160 + r() * (W - 320), cy = 170 + r() * 380, rad = 70 + r() * 90;
        const n = 24;
        ctx.strokeStyle = k % 2 ? p.accent : p.accent2;
        ctx.lineWidth = 3;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * rad * 0.35, cy + Math.sin(a) * rad * 0.35);
          ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
          ctx.stroke();
          ctx.fillStyle = ctx.strokeStyle;
          dot(ctx, cx + Math.cos(a) * (rad + 10), cy + Math.sin(a) * (rad + 10), 3);
        }
      }
      cloudsBottom(ctx, p);
    } else if (style === 1) {
      // 燈籠
      const xs = [210, W / 2, W - 210];
      xs.forEach((x, i) => {
        const y = i === 1 ? 260 : 210;
        ctx.strokeStyle = p.accent; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x, 44); ctx.lineTo(x, y - 90); ctx.stroke();
        lantern(ctx, x, y, i === 1 ? 1.15 : 0.95, p);
      });
      cloudsBottom(ctx, p);
    } else {
      // 金色圓點與祥雲花紋
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = hexA(p.accent, 0.25 + r() * 0.4);
        dot(ctx, r() * W, r() * H, 3 + r() * 7);
      }
      ctx.strokeStyle = hexA(p.accent, 0.8); ctx.lineWidth = 4;
      for (let i = 0; i < 3; i++) cloud(ctx, 170 + i * 370, H - 200 - (i % 2) * 60, 1.1);
      for (let i = 0; i < 2; i++) cloud(ctx, 300 + i * 480, 220 + i * 40, 0.9);
    }
  },

  birthday(ctx, p, style, r) {
    const multi = p.multi;
    // 彩紙
    for (let i = 0; i < 70; i++) {
      ctx.save();
      ctx.translate(r() * W, r() * H);
      ctx.rotate(r() * Math.PI);
      ctx.fillStyle = hexA(multi[i % multi.length], 0.55);
      ctx.fillRect(-7, -3, 14 + r() * 8, 6);
      ctx.restore();
    }
    if (style === 0) {
      // 下方氣球
      const xs = [220, 400, 560, 720, 880];
      xs.forEach((x, i) => {
        const y = H - 380 - (i % 2) * 90 - r() * 40;
        balloon(ctx, x, y, 70 + r() * 18, multi[i % multi.length], p);
      });
    } else if (style === 1) {
      // 上方三角旗
      bunting(ctx, 60, 120, W - 60, 120, 11, multi);
      bunting(ctx, 60, 220, W - 60, 220, 9, multi.slice().reverse());
      cake(ctx, W / 2, H - 260, p);
    } else {
      // 四個角落的氣球
      balloon(ctx, 190, 300, 80, multi[0], p);
      balloon(ctx, W - 190, 320, 80, multi[1], p);
      balloon(ctx, 230, H - 330, 66, multi[2], p);
      balloon(ctx, W - 230, H - 310, 66, multi[3], p);
    }
  },

  thanks(ctx, p, style, r) {
    const corner = (x, y, rot, scale) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
      for (let i = 0; i < 7; i++) {
        ctx.fillStyle = hexA(i % 2 ? p.accent : p.accent2, 0.75);
        leaf(ctx, i * 34, -i * 10 + Math.sin(i) * 20, 70, 26, -0.5 + i * 0.12);
      }
      flower(ctx, 40, 40, 34, p.accent2, p);
      ctx.restore();
    };
    if (style === 0) { corner(120, 140, 0.3, 1.9); corner(W - 120, H - 140, Math.PI + 0.3, 1.9); }
    else if (style === 1) {
      for (let i = 0; i < 7; i++) flower(ctx, 160 + i * 127, H - 210 - (i % 2) * 60, 44 + r() * 12, i % 2 ? p.accent : p.accent2, p);
      corner(120, 140, 0.3, 1.7);
    } else {
      for (let i = 0; i < 26; i++) {
        ctx.fillStyle = hexA(i % 2 ? p.accent : p.accent2, 0.35);
        leaf(ctx, r() * W, r() * H, 80 + r() * 40, 30, r() * Math.PI);
      }
    }
  },

  love(ctx, p, style, r) {
    if (style === 0) {
      for (let i = 0; i < 26; i++) {
        ctx.fillStyle = hexA(i % 2 ? p.accent : p.accent2, 0.25 + r() * 0.4);
        heart(ctx, r() * W, r() * H, 18 + r() * 34);
      }
    } else if (style === 1) {
      ctx.fillStyle = hexA(p.accent, 0.22);
      heart(ctx, W / 2, H * 0.50, 430);
      for (let i = 0; i < 10; i++) { ctx.fillStyle = hexA(p.accent2, 0.6); heart(ctx, 120 + r() * (W - 240), 140 + r() * 120, 18 + r() * 14); }
    } else {
      for (let i = 0; i < 8; i++) {
        const x = 140 + i * 115, y = H - 210 - Math.sin(i / 7 * Math.PI) * 90;
        ctx.fillStyle = i % 2 ? p.accent : p.accent2;
        heart(ctx, x, y, 46);
      }
      for (let i = 0; i < 8; i++) {
        const x = 140 + i * 115, y = 210 + Math.sin(i / 7 * Math.PI) * 60;
        ctx.fillStyle = hexA(i % 2 ? p.accent2 : p.accent, 0.8);
        heart(ctx, x, y, 34);
      }
    }
  },
};

/* ================= 小圖形 ================= */

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
function dot(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
function tri(ctx, x1, y1, x2, y2, x3, y3) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill(); }
function diamond(ctx, x, y, s) { ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s, y); ctx.closePath(); ctx.fill(); }
function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function star(ctx, x, y, r, n) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const rr = i % 2 ? r * 0.45 : r, a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath(); ctx.fill();
}
function leaf(ctx, x, y, len, wid, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath(); ctx.moveTo(0, -len / 2);
  ctx.quadraticCurveTo(wid, 0, 0, len / 2); ctx.quadraticCurveTo(-wid, 0, 0, -len / 2);
  ctx.fill(); ctx.restore();
}
function bow(ctx, x, y, s) {
  ctx.beginPath(); ctx.ellipse(x - s * 0.55, y, s * 0.55, s * 0.32, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + s * 0.55, y, s * 0.55, s * 0.32, 0.3, 0, Math.PI * 2); ctx.fill();
  dot(ctx, x, y, s * 0.2);
}
function heart(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x - s, y - s * 0.4, x - s * 0.45, y - s * 1.05, x, y - s * 0.45);
  ctx.bezierCurveTo(x + s * 0.45, y - s * 1.05, x + s, y - s * 0.4, x, y + s * 0.35);
  ctx.closePath(); ctx.fill();
}
function balloon(ctx, x, y, r, color, p) {
  ctx.strokeStyle = hexA(p.ink, 0.35); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y + r * 1.2);
  ctx.bezierCurveTo(x - 20, y + r * 1.8, x + 20, y + r * 2.3, x, y + r * 3);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.85, r * 1.05, 0, 0, Math.PI * 2); ctx.fill();
  tri(ctx, x, y + r * 1.0, x - 10, y + r * 1.22, x + 10, y + r * 1.22);
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.4, r * 0.16, r * 0.28, -0.4, 0, Math.PI * 2); ctx.fill();
}
function bunting(ctx, x1, y1, x2, y2, n, colors) {
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, y1 + 50, x2, y2); ctx.stroke();
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, x = x1 + (x2 - x1) * t, y = y1 + 4 * 50 * t * (1 - t) / 2 + 2;
    ctx.fillStyle = colors[i % colors.length];
    tri(ctx, x - 34, y, x + 34, y, x, y + 70);
  }
}
function cake(ctx, x, y, p) {
  ctx.fillStyle = p.multi[0]; roundRect(ctx, x - 170, y - 60, 340, 110, 18); ctx.fill();
  ctx.fillStyle = p.multi[2]; roundRect(ctx, x - 120, y - 140, 240, 90, 16); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 7; i++) dot(ctx, x - 150 + i * 50, y - 55, 14);
  for (let i = 0; i < 3; i++) {
    const cx = x - 60 + i * 60;
    ctx.fillStyle = p.multi[(i + 1) % p.multi.length]; ctx.fillRect(cx - 7, y - 200, 14, 60);
    ctx.fillStyle = '#F6C25B'; leaf(ctx, cx, y - 218, 30, 12, 0);
  }
}
function lantern(ctx, x, y, s, p) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#D42A22';
  if (p.bg[0] === '#8E1616' || p.bg[0] === '#B23A1E') ctx.fillStyle = '#FF5A3D';
  ctx.beginPath(); ctx.ellipse(0, 0, 95, 80, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = hexA(p.accent, 0.8); ctx.lineWidth = 3;
  for (const k of [-0.55, 0, 0.55]) { ctx.beginPath(); ctx.ellipse(0, 0, 95 * Math.abs(k || 0.02), 80, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.fillStyle = p.accent; ctx.fillRect(-40, -92, 80, 16); ctx.fillRect(-40, 76, 80, 16);
  for (let i = -3; i <= 3; i++) ctx.fillRect(i * 9 - 2, 92, 4, 54);
  ctx.restore();
}
function cloud(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath();
  ctx.arc(-60, 0, 40, Math.PI * 0.9, Math.PI * 2.1);
  ctx.arc(0, -20, 50, Math.PI, Math.PI * 2);
  ctx.arc(60, 0, 40, Math.PI * 0.9, Math.PI * 2.1);
  ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -20, 22, Math.PI * 0.2, Math.PI * 1.6); ctx.stroke();
  ctx.restore();
}
function cloudsBottom(ctx, p) {
  ctx.strokeStyle = hexA(p.accent, 0.75); ctx.lineWidth = 4;
  cloud(ctx, 220, H - 190, 1.1); cloud(ctx, W - 220, H - 230, 1.0); cloud(ctx, W / 2, H - 150, 0.8);
}
function flower(ctx, x, y, r, color, p) {
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.55, r * 0.35, a, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = hexA(p.ink, 0.15); dot(ctx, x, y, r * 0.28);
  ctx.fillStyle = '#F6D36B'; dot(ctx, x, y, r * 0.2);
}
