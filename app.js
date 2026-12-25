// juju 提醒小幫手 — 畫面與資料
import { VoiceSession } from './live.js';
import { THEMES, COLORS, COLOR_NAMES, defaultCard, mergeCard, renderCard, toJpegBase64 } from './card.js';

const CFG = window.APP_CONFIG || {};
const DEMO = !CFG.API_URL;               // 還沒接上雲端時，用「示範模式」在本機試用畫面
const $ = (id) => document.getElementById(id);

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* 無痕模式等情況存不了，沒關係 */ } },
  del(k) { try { localStorage.removeItem(k); } catch { /* ignore */ } },
};

let token = store.get('juju_token');
let state = { reminders: [], contacts: [], ownerBound: false, bindCode: '' };
let voice = null;
let card = null;            // 正在設計中的卡片

/* ================= 與雲端溝通 ================= */
const ERR = {
  WRONG_PASSWORD: '密碼不對，再試一次',
  LOCKED: '錯太多次了，請 15 分鐘後再試',
  NO_PASSWORD_SET: '雲端還沒設定密碼（APP_PASSWORD）',
  PAST_TIME: '這個時間已經過了',
  UNKNOWN_CONTACT: '這個人還沒登記',
  EMPTY_TEXT: '請輸入提醒內容',
  BAD_TIME: '時間格式不對',
  NOT_FOUND: '找不到這筆提醒，可能已經刪除',
  ALREADY_SENT: '這筆已經送出了，不能修改',
  NO_GEMINI_KEY: '雲端還沒設定 Gemini 金鑰（GEMINI_API_KEY）',
  GEMINI_TOKEN_FAILED: '向 Google 拿通行證失敗',
  NOT_SETUP: '雲端還沒執行 setup',
  NETWORK: '連不上雲端，請檢查網路',
  EMPTY_IMAGE: '卡片圖片是空的',
  IMAGE_TOO_BIG: '卡片圖片太大',
};
export const errText = (code) => ERR[code] || code || '發生錯誤';

async function api(action, data = {}) {
  if (DEMO) return demoApi(action, data);
  let res;
  try {
    const r = await fetch(CFG.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, token, ...data }),
    });
    res = await r.json();
  } catch {
    return { ok: false, error: 'NETWORK' };
  }
  if (res.error === 'AUTH') { logout(true); }
  return res;
}

/* ================= 登入 ================= */
$('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector('button');
  btn.disabled = true;
  $('loginError').textContent = '';
  const res = await api('login', { password: $('password').value });
  btn.disabled = false;
  if (!res.ok) { $('loginError').textContent = errText(res.error); return; }
  token = res.token;
  store.set('juju_token', token);
  $('password').value = '';
  showApp();
});

function logout(expired) {
  if (voice) voice.stop();
  if (!expired && token) api('logout');
  token = null;
  store.del('juju_token');
  $('settingsDialog').close();
  $('app').hidden = true;
  $('login').hidden = false;
  if (expired) $('loginError').textContent = '登入已過期，請重新登入';
}
$('logoutBtn').addEventListener('click', () => logout(false));

async function showApp() {
  $('login').hidden = true;
  $('app').hidden = false;
  if (DEMO) toast('示範模式：資料只存在這台裝置，不會真的傳到 LINE');
  await refresh();
}

/* ================= 讀取與畫出清單 ================= */
async function refresh() {
  const res = await api('state');
  if (!res.ok) { if (res.error !== 'AUTH') toast(errText(res.error)); return; }
  state = res;
  render();
}

const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
export function fmtTime(ms) {
  const d = new Date(ms);
  const now = new Date();
  const day0 = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diffDays = Math.round((day0(d) - day0(now)) / 864e5);
  const h = d.getHours(), m = String(d.getMinutes()).padStart(2, '0');
  const part = h < 5 ? '凌晨' : h < 12 ? '上午' : h < 13 ? '中午' : h < 18 ? '下午' : '晚上';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const clock = `${part} ${h12}:${m}`;
  const label = diffDays === 0 ? '今天' : diffDays === 1 ? '明天' : diffDays === 2 ? '後天' : diffDays === -1 ? '昨天'
    : `${d.getMonth() + 1}/${d.getDate()}（${WEEK[d.getDay()]}）`;
  return `${label} ${clock}`;
}

function rel(ms) {
  const diff = ms - Date.now();
  if (diff < 0) return '';
  const min = Math.round(diff / 60000);
  if (min < 1) return '即將送出';
  if (min < 60) return `${min} 分鐘後`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `約 ${hr} 小時後`;
  return `${Math.round(hr / 24)} 天後`;
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ICON_EDIT = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>';
const ICON_DEL = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>';

function render() {
  const pending = state.reminders.filter((r) => r.status !== '已送出').sort((a, b) => a.dueAt - b.dueAt);
  const sent = state.reminders.filter((r) => r.status === '已送出').sort((a, b) => (b.sentAt || 0) - (a.sentAt || 0));

  $('pendingList').innerHTML = pending.map((r) => `
    <li class="item ${r.status === '失敗' ? 'failed' : ''}" data-id="${esc(r.id)}">
      ${r.imageUrl ? `<img class="thumb" src="${esc(r.imageUrl + '=w200')}" alt="卡片" loading="lazy">` : '<span class="dot"></span>'}
      <div class="main">
        <div class="text">${r.imageUrl ? '🖼️ ' : ''}${esc(r.text)}</div>
        <div class="meta">
          <span>${fmtTime(r.dueAt)}</span>
          <span class="who">${r.isOwner ? '給我自己' : '給 ' + esc(r.to)}</span>
          ${r.status === '失敗' ? `<span class="err">⚠️ 送出失敗：${esc(r.note || '')}</span>` : `<span>${rel(r.dueAt)}</span>`}
        </div>
      </div>
      <div class="actions">
        <button class="edit" aria-label="修改">${ICON_EDIT}</button>
        <button class="del" aria-label="刪除">${ICON_DEL}</button>
      </div>
    </li>`).join('');
  $('pendingEmpty').hidden = pending.length > 0;
  $('pendingCount').textContent = pending.length || '';
  $('pendingCount').hidden = !pending.length;

  $('sentList').innerHTML = sent.map((r) => `
    <li class="item" data-id="${esc(r.id)}">
      ${r.imageUrl ? `<img class="thumb" src="${esc(r.imageUrl + '=w200')}" alt="卡片" loading="lazy">` : '<span class="dot"></span>'}
      <div class="main">
        <div class="text">${r.imageUrl ? '🖼️ ' : ''}${esc(r.text)}</div>
        <div class="meta">
          <span>✅ 已送出 ${r.sentAt ? fmtTime(r.sentAt) : ''}</span>
          <span class="who">${r.isOwner ? '給我自己' : '給 ' + esc(r.to)}</span>
        </div>
      </div>
      <div class="actions"><button class="del" aria-label="刪除">${ICON_DEL}</button></div>
    </li>`).join('');
  $('sentEmpty').hidden = sent.length > 0;

  // 還沒綁定自己的 LINE 時，提示綁定方式
  const banner = $('bindBanner');
  if (!state.ownerBound) {
    banner.hidden = false;
    banner.innerHTML = `還沒綁定你的 LINE：請加「${esc(state.botName || 'juju 提醒小幫手')}」好友，並傳送<br><b>綁定 ${esc(state.bindCode || '')}</b>`;
  } else banner.hidden = true;

  renderSettings();
}

for (const listId of ['pendingList', 'sentList']) {
  $(listId).addEventListener('click', async (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const id = btn.closest('.item').dataset.id;
    const r = state.reminders.find((x) => x.id === id);
    if (!r) return;
    if (btn.classList.contains('edit')) openEdit(r);
    if (btn.classList.contains('del')) {
      if (!confirm(`要刪除「${r.text}」嗎？`)) return;
      const res = await api('delete', { id });
      if (!res.ok) return toast(errText(res.error));
      toast('已刪除');
      refresh();
    }
  });
}

/* ================= 新增／修改 ================= */
let editing = null;
function toLocalInput(ms) {
  const d = new Date(ms - new Date(ms).getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 16);
}
function fillContacts(selected) {
  const opts = [`<option value="我">我自己</option>`].concat(
    state.contacts.filter((c) => !c.isOwner).map((c) => `<option value="${esc(c.name)}">${esc(c.name)}</option>`));
  $('editTo').innerHTML = opts.join('');
  $('editTo').value = selected && !state.contacts.find((c) => c.isOwner && c.name === selected) ? selected : '我';
}
function openEdit(r) {
  editing = r || null;
  $('editTitle').textContent = r ? '修改提醒' : '新增提醒';
  fillContacts(r ? (r.isOwner ? '我' : r.to) : '我');
  $('editText').value = r ? r.text : '';
  $('editWhen').value = toLocalInput(r ? r.dueAt : Date.now() + 60 * 60000);
  $('editError').textContent = '';
  $('editDialog').showModal();
}
$('openManual').addEventListener('click', () => openEdit(null));
$('editForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const dueAt = new Date($('editWhen').value).getTime();
  const data = { to: $('editTo').value, text: $('editText').value.trim(), dueAt };
  if (!editing && /卡/.test(data.text)) {
    if (isNaN(dueAt) || dueAt < Date.now() - 60000) { $('editError').textContent = errText('PAST_TIME'); return; }
    $('editDialog').close();
    await startTypedCard(data);
    return;
  }
  const res = editing ? await api('update', { id: editing.id, ...data }) : await api('create', data);
  if (!res.ok) { $('editError').textContent = errText(res.error); return; }
  $('editDialog').close();
  toast(editing ? '已修改' : '已建立提醒');
  refresh();
});
document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));

/* ================= 設定 ================= */
$('openSettings').addEventListener('click', () => { renderSettings(); $('settingsDialog').showModal(); });

function renderSettings() {
  const owner = state.contacts.find((c) => c.isOwner);
  $('ownerBox').innerHTML = owner
    ? `✅ 已綁定。給你自己的提醒會傳到你的 LINE。<br><button class="link-btn" id="rebind">換一個 LINE 帳號</button>`
    : `請加「${esc(state.botName || 'juju 提醒小幫手')}」LINE 好友，然後傳送：<div class="code">綁定 ${esc(state.bindCode || '')}</div>`;
  const rebind = document.getElementById('rebind');
  if (rebind) rebind.onclick = async () => {
    const res = await api('newBindCode');
    if (res.ok) $('ownerBox').innerHTML = `用新的 LINE 帳號傳送：<div class="code">綁定 ${esc(res.bindCode)}</div>`;
  };

  const friends = state.contacts.filter((c) => !c.isOwner);
  $('contactList').innerHTML = friends.length ? friends.map((c) => `
    <li class="contact" data-name="${esc(c.name)}">
      <span class="name">${esc(c.name)}</span>
      <button class="del">移除</button>
      <input value="${esc(c.aliases.join('、'))}" placeholder="別名（用、分隔），例如：老媽、媽咪">
    </li>`).join('') : '<li class="empty">還沒有人登記</li>';
}
$('contactList').addEventListener('click', async (e) => {
  if (!e.target.classList.contains('del')) return;
  const name = e.target.closest('.contact').dataset.name;
  if (!confirm(`要移除「${name}」嗎？之後就不能再傳提醒給他，除非他重新登記。`)) return;
  const res = await api('deleteContact', { name });
  if (!res.ok) return toast(errText(res.error));
  refresh();
});
$('contactList').addEventListener('change', async (e) => {
  if (e.target.tagName !== 'INPUT') return;
  const name = e.target.closest('.contact').dataset.name;
  const res = await api('setAliases', { name, aliases: e.target.value });
  toast(res.ok ? '別名已儲存' : errText(res.error));
  if (res.ok) refresh();
});

/* ================= 語音 ================= */
const micWrap = $('micWrap');
const STATUS_TEXT = {
  idle: '按一下麥克風，跟我說要提醒什麼',
  connecting: '連線中…',
  listening: '我在聽，請說',
  speaking: 'AI 說話中…（可以直接插話）',
};
function setVoiceState(s, msg) {
  micWrap.dataset.state = s;
  $('micStatus').textContent = msg || STATUS_TEXT[s];
  $('micBtn').setAttribute('aria-label', s === 'idle' ? '開始跟 AI 對話' : '結束對話');
}

/* ---------- 預覽版除錯紀錄（寫到試算表「紀錄」分頁） ---------- */
const logBuf = [];
let logTimer = null;
function dbg(msg) {
  console.info('[juju]', msg);
  if (!CFG.PREVIEW || DEMO) return;
  logBuf.push({ t: Date.now(), msg: String(msg) });
  clearTimeout(logTimer);
  logTimer = setTimeout(() => { const entries = logBuf.splice(0); api('log', { entries }).catch(() => {}); }, 1500);
}
const settle = (fn, ms = 1800) => { let t; return (v) => { clearTimeout(t); t = setTimeout(() => fn(v), ms); }; };
const logUser = settle((t) => dbg('🗣 你：' + t));
const logAi = settle((t) => dbg('🤖 AI：' + t));
function wrapTools(tools) {
  const out = {};
  for (const [name, fn] of Object.entries(tools)) {
    out[name] = async (a) => {
      dbg(`🔧 呼叫 ${name} ${JSON.stringify(a)}`);
      try {
        const r = await fn(a);
        dbg(`↩️ ${name} 結果 ${JSON.stringify(r).slice(0, 400)}`);
        return r;
      } catch (e) {
        dbg(`❌ ${name} 出錯 ${e && e.stack ? e.stack : e}`);
        throw e;
      }
    };
  }
  return out;
}
window.addEventListener('error', (e) => dbg('❌ 網頁錯誤 ' + e.message));
window.addEventListener('unhandledrejection', (e) => dbg('❌ 網頁錯誤 ' + (e.reason && e.reason.message || e.reason)));

$('micBtn').addEventListener('click', async () => {
  if (voice) { voice.stop(); return; }
  $('capUser').textContent = '';
  $('capAi').textContent = '';
  if (DEMO) { toast('示範模式不能語音對話，接上雲端後才能使用'); return; }
  voice = new VoiceSession({
    model: CFG.MODEL,
    owner: CFG.OWNER || 'juju',
    getToken: async () => {
      const res = await api('liveToken');
      if (!res.ok) throw new Error(errText(res.error) + (res.detail ? '：' + res.detail : ''));
      return res.token;
    },
    getContext: async () => { await refresh(); return state; },
    tools: wrapTools({
      create_reminder: async (a) => {
        if (/卡|祝福圖/.test(a.message || '')) return { error: '這是卡片，不能用 create_reminder。請改用 show_card 先做卡片給他看，他滿意後再用 schedule_card 排程。' };
        const res = await api('create', { to: a.recipient, text: a.message, dueAt: parseLocal(a.due_at) });
        if (res.ok) refresh();
        return res.ok ? { result: '已建立', reminder: { ...res.reminder, dueAt: a.due_at } } : { error: errText(res.error) };
      },
      list_reminders: async () => {
        await refresh();
        return { reminders: state.reminders.filter((r) => r.status !== '已送出').map((r) => ({ id: r.id, recipient: r.isOwner ? '我自己' : r.to, message: r.text, due_at: localStr(r.dueAt), status: r.status })) };
      },
      update_reminder: async (a) => {
        const res = await api('update', { id: a.id, to: a.recipient || '', text: a.message || '', dueAt: a.due_at ? parseLocal(a.due_at) : '' });
        if (res.ok) refresh();
        return res.ok ? { result: '已修改' } : { error: errText(res.error) };
      },
      cancel_reminder: async (a) => {
        const res = await api('delete', { id: a.id });
        if (res.ok) refresh();
        return res.ok ? { result: '已取消' } : { error: errText(res.error) };
      },
      show_card: async (a) => {
        card = mergeCard(card || defaultCard(a.theme || 'love'), a);
        await showCard();
        return { result: '卡片已顯示在畫面上', card: describeCard(card) };
      },
      schedule_card: async (a) => scheduleCard(a),
    }),
    onState: (s) => setVoiceState(s),
    onUserText: (t) => { $('capUser').textContent = t; logUser(t); },
    onAiText: (t) => { $('capAi').textContent = t; logAi(t); },
    onError: (msg) => { toast(msg); dbg('❌ 語音錯誤 ' + msg); },
    onEnd: () => { voice = null; setVoiceState('idle'); },
    hasCard: () => (card ? describeCard(card) : null),
  });
  dbg('▶️ 開始對話（卡片版 ' + 'v7' + '）');
  voice.start();
});

// AI 給的時間格式是「2026-12-16 10:00」（台北時間）
function parseLocal(s) {
  const m = String(s || '').match(/(\d{4})-(\d{1,2})-(\d{1,2})[ T](\d{1,2}):(\d{2})/);
  if (!m) return NaN;
  return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4] - 8, +m[5]);   // 台北 = UTC+8
}
export function localStr(ms) {
  const d = new Date(ms + 8 * 3600e3);
  return d.toISOString().slice(0, 16).replace('T', ' ');
}

/* ================= 卡片 ================= */
const cardCanvas = document.createElement('canvas');

function describeCard(c) {
  return {
    theme: THEMES[c.theme].name, style_no: `第 ${c.style + 1} 款（共 ${THEMES[c.theme].styles} 款）`, color: COLOR_NAMES[c.color],
    title: c.title, message: c.message, signature: c.signature, to_name: c.toName,
  };
}

async function showCard() {
  await renderCard(cardCanvas, card);
  $('cardImg').src = cardCanvas.toDataURL('image/jpeg', 0.85);
  $('cardPanel').hidden = false;
  $('cardDone').hidden = true;
  $('cardActions').hidden = false;
  $('cardPanel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

const SELF = ['我', '我自己', '自己', '本人', (CFG.OWNER || 'juju').toLowerCase()];
const norm = (s) => String(s || '').replace(/\s/g, '').toLowerCase();
function resolveRecipient(name) {
  const n = norm(name);
  if (!n || SELF.includes(n)) return { to: '我', isOwner: true, label: '你自己' };
  const c = state.contacts.find((x) => !x.isOwner && (norm(x.name) === n || x.aliases.map(norm).includes(n)));
  return c ? { to: c.name, isOwner: false, label: c.name } : null;
}

async function scheduleCard(a) {
  if (!card) return { error: '還沒有卡片，請先做一張' };
  const dueAt = parseLocal(a.due_at);
  if (isNaN(dueAt)) return { error: errText('BAD_TIME') };
  if (dueAt < Date.now() - 60000) return { error: errText('PAST_TIME') };
  const names = Array.isArray(a.recipients) ? a.recipients : String(a.recipients || '').split(/[、,，和跟及\s]+/);
  const list = names.filter(Boolean).map((n) => ({ name: n, r: resolveRecipient(n) }));
  const unknown = list.filter((x) => !x.r).map((x) => x.name);
  if (unknown.length) return { error: `${unknown.join('、')} 還沒登記，請對方加「juju 提醒小幫手」好友並傳「我是（名字）」` };
  if (!list.length) return { error: '沒有指定要傳給誰' };

  await renderCard(cardCanvas, card);
  const up = await api('uploadCard', { data: toJpegBase64(cardCanvas, 0.9) });
  if (!up.ok) return { error: '卡片上傳失敗：' + errText(up.error) };

  const emoji = THEMES[card.theme].emoji;
  const done = [];
  for (const { r } of list) {
    const text = (a.line_message || '').trim() || (r.isOwner ? `juju，這是你排定的卡片 ${emoji}` : `juju 傳給你一張卡片 ${emoji}`);
    const res = await api('create', { to: r.to, text, dueAt, image: up.fileId });
    if (!res.ok) return { error: `${r.label}：${errText(res.error)}`, already_scheduled: done };
    done.push(r.label);
  }
  refresh();
  $('cardActions').hidden = true;
  $('cardDone').hidden = false;
  $('cardDone').textContent = `✅ 已排程：${fmtTime(dueAt)} 傳給 ${done.join('、')}`;
  return { result: '已排程', recipients: done, due_at: a.due_at };
}

function tellAi(text) { if (voice) voice.sendText(text); }

$('cardNext').addEventListener('click', async () => {
  if (!card) return;
  card = mergeCard(card, { next_style: true });
  await showCard();
  tellAi(`（juju 按了「換一款」，現在是${describeCard(card).style_no}）`);
});
$('cardColor').addEventListener('click', async () => {
  if (!card) return;
  card = mergeCard(card, { color: COLORS[(COLORS.indexOf(card.color) + 1) % COLORS.length] });
  await showCard();
  tellAi(`（juju 按了「換顏色」，現在是${COLOR_NAMES[card.color]}色調）`);
});
$('cardOk').addEventListener('click', async () => {
  if (!card) return;
  if (voice) { tellAi('（juju 按了「就用這張」）'); return; }
  if (!typedPlan) { toast('請按麥克風，告訴我要什麼時候傳給誰'); return; }
  const btn = $('cardOk');
  btn.disabled = true; btn.textContent = '排程中…';
  const r = await scheduleCard({ ...typedPlan, line_message: card.lineMessage || '' });
  btn.disabled = false; btn.textContent = '就用這張';
  if (r.error) { toast(r.error); return; }
  typedPlan = null;
  toast('卡片已排程 ✅');
});

/* ---------- 打字做卡片 ---------- */
let typedPlan = null;   // { recipients, due_at }
const GREETINGS = {
  christmas: ['願你的冬天有暖暖的燈光，和吃不完的甜點。聖誕快樂！', '祝你聖誕快樂，新的一年平安喜樂！', '把滿滿的祝福裝進襪子裡，送給最棒的你！'],
  newyear: ['新的一年，願你健康平安、萬事如意！', '祝你新年快樂，心想事成、好運連連！', '願新的一年，每天都有值得微笑的事。'],
  birthday: ['生日快樂！願你每天都被溫柔對待。', '祝你生日快樂，新的一歲順順利利、開開心心！', '又長大一歲啦！願所有願望都實現。'],
  thanks: ['謝謝你一直以來的照顧，真的很感謝！', '有你真好，謝謝你！', '謝謝你的幫忙，心裡滿滿的感激。'],
  love: ['想把滿滿的祝福送給你，願你天天開心！', '願你被世界溫柔以待，平安喜樂。', '一點小心意，祝你一切順心！'],
};
function guessTheme(text) {
  if (/聖誕|耶誕|christmas/i.test(text)) return 'christmas';
  if (/新年|新春|過年|春節|元旦|跨年/.test(text)) return 'newyear';
  if (/生日|生快|壽/.test(text)) return 'birthday';
  if (/謝|感恩|感激/.test(text)) return 'thanks';
  return 'love';
}
async function startTypedCard({ to, text, dueAt }) {
  // 對象：表單選的那位，加上內容裡提到的人（例如「給自己和昱伶」）
  // 內容裡有提到朋友 → 以內容為準；沒提到 → 用表單選的人
  const mentioned = state.contacts.filter((c) => !c.isOwner && [c.name, ...c.aliases].some((n) => n && text.includes(n))).map((c) => c.name);
  const names = new Set(mentioned.length ? mentioned : [to]);
  if (mentioned.length && to !== '我') names.add(to);
  if (/自己|給我|傳我|我和|和我|跟我/.test(text)) names.add('我');
  const recipients = [...names];
  const theme = guessTheme(text);
  const year = (text.match(/20\d\d/) || [])[0];
  const friends = recipients.filter((n) => n !== '我');
  card = mergeCard(defaultCard(theme), {
    message: GREETINGS[theme][Math.floor(Math.random() * 3)],
    to_name: friends.length === 1 && recipients.length === 1 ? friends[0] : '',
    title: theme === 'newyear' && year ? `${year} 新年快樂` : undefined,
  });
  typedPlan = { recipients, due_at: localStr(dueAt) };
  await showCard();
  const who = recipients.map((n) => (n === '我' ? '你自己' : n)).join('、');
  $('cardDone').hidden = false;
  $('cardDone').textContent = `預定 ${fmtTime(dueAt)} 傳給 ${who}。可以換款、換顏色或改文字，滿意就按「就用這張」。`;
}

/* ---------- 改文字 ---------- */
$('cardText').addEventListener('click', () => {
  if (!card) return;
  $('ctTo').value = card.toName || '';
  $('ctTitle').value = card.title || '';
  $('ctMsg').value = card.message || '';
  $('ctSign').value = card.signature || '';
  $('ctLine').value = card.lineMessage || '';
  $('cardTextDialog').showModal();
});
$('cardTextForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  card = mergeCard(card, { to_name: $('ctTo').value, title: $('ctTitle').value, message: $('ctMsg').value, signature: $('ctSign').value });
  card.lineMessage = $('ctLine').value.trim();
  $('cardTextDialog').close();
  const note = $('cardDone').textContent;
  await showCard();
  if (typedPlan) { $('cardDone').hidden = false; $('cardDone').textContent = note; }
  tellAi(`（juju 自己改了卡片上的字：${JSON.stringify(describeCard(card))}）`);
});
$('cardClose').addEventListener('click', () => {
  card = null;
  typedPlan = null;
  $('cardPanel').hidden = true;
  tellAi('（juju 把卡片關掉了，不做了）');
});

/* ================= 小工具 ================= */
let toastTimer;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

// 畫面開著時每 30 秒更新一次，回到畫面時也更新
setInterval(() => { if (token && !document.hidden) refresh(); }, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && token) refresh(); });

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

/* ================= 示範模式（還沒接雲端時） ================= */
function demoApi(action, d) {
  const load = () => { try { return JSON.parse(store.get('juju_demo') || 'null'); } catch { return null; } };
  const db = load() || {
    reminders: [
      { id: 'd1', to: 'juju', isOwner: true, text: '繳信用卡卡費', dueAt: Date.now() + 4 * 864e5, status: '等待中' },
      { id: 'd2', to: '小明', isOwner: false, text: '去蝦皮店到店取貨', dueAt: Date.now() + 3600e3, status: '等待中' },
      { id: 'd3', to: 'juju', isOwner: true, text: '喝水', dueAt: Date.now() - 2 * 3600e3, sentAt: Date.now() - 2 * 3600e3, status: '已送出' },
    ],
    contacts: [{ name: 'juju', aliases: [], isOwner: true }, { name: '小明', aliases: [], isOwner: false }, { name: '媽媽', aliases: ['老媽'], isOwner: false }],
  };
  const save = () => store.set('juju_demo', JSON.stringify(db));
  const find = (who) => (['我', '我自己', 'juju', ''].includes(who) ? db.contacts.find((c) => c.isOwner)
    : db.contacts.find((c) => c.name === who || c.aliases.includes(who)));
  switch (action) {
    case 'login': return d.password === 'demo' ? { ok: true, token: 'demo' } : { ok: false, error: 'WRONG_PASSWORD' };
    case 'state': return { ok: true, ...db, ownerBound: true, botName: 'juju 提醒小幫手' };
    case 'create': {
      if (!d.text) return { ok: false, error: 'EMPTY_TEXT' };
      if (d.dueAt < Date.now() - 60000) return { ok: false, error: 'PAST_TIME' };
      const c = find(d.to); if (!c) return { ok: false, error: 'UNKNOWN_CONTACT' };
      const r = { id: 'd' + Date.now(), to: c.name, isOwner: c.isOwner, text: d.text, dueAt: d.dueAt, status: '等待中' };
      db.reminders.push(r); save(); return { ok: true, reminder: r };
    }
    case 'update': {
      const r = db.reminders.find((x) => x.id === d.id); if (!r) return { ok: false, error: 'NOT_FOUND' };
      if (d.dueAt && d.dueAt < Date.now() - 60000) return { ok: false, error: 'PAST_TIME' };
      const c = d.to ? find(d.to) : null; if (d.to && !c) return { ok: false, error: 'UNKNOWN_CONTACT' };
      if (c) { r.to = c.name; r.isOwner = c.isOwner; }
      if (d.text) r.text = d.text; if (d.dueAt) r.dueAt = d.dueAt; save(); return { ok: true };
    }
    case 'delete': db.reminders = db.reminders.filter((x) => x.id !== d.id); save(); return { ok: true };
    case 'setAliases': { const c = db.contacts.find((x) => x.name === d.name); c.aliases = String(d.aliases).split(/[、,，\s]+/).filter(Boolean); save(); return { ok: true }; }
    case 'deleteContact': db.contacts = db.contacts.filter((x) => x.name !== d.name); save(); return { ok: true };
    default: return { ok: true };
  }
}

/* ================= 開始 ================= */
if (token) showApp(); else $('login').hidden = false;
if (DEMO) $('password').placeholder = '示範模式密碼：demo';
if (CFG.PREVIEW) document.querySelectorAll('.brand span, .login h1').forEach((el) => el.insertAdjacentHTML('beforeend', ' <em class="badge">預覽版 v7</em>'));
