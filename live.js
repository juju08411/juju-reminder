// juju 提醒小幫手 — 跟 Gemini Live 用聲音對話
// 麥克風聲音 → Gemini（16kHz）；Gemini 的聲音（24kHz）→ 喇叭
const SDK_URL = 'https://cdn.jsdelivr.net/npm/@google/genai@3.4.0/+esm';
const WEEK = ['日', '一', '二', '三', '四', '五', '六'];

// 錄音小幫手：把麥克風的聲音轉成 16kHz、16 位元，每 0.1 秒送一包
const WORKLET = `
class Capture extends AudioWorkletProcessor {
  constructor() { super(); this.ratio = sampleRate / 16000; this.buf = []; this.pos = 0; }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (!ch) return true;
    for (; this.pos < ch.length; this.pos += this.ratio) {
      const s = Math.max(-1, Math.min(1, ch[Math.floor(this.pos)]));
      this.buf.push(s < 0 ? s * 0x8000 : s * 0x7fff);
    }
    this.pos -= ch.length;
    if (this.buf.length >= 1600) {
      this.port.postMessage(Int16Array.from(this.buf).buffer, []);
      this.buf = [];
    }
    return true;
  }
}
registerProcessor('capture', Capture);`;

function b64FromBuffer(buf) {
  const bytes = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function bufferFromB64(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
}

function taipeiNow() {
  const d = new Date(Date.now() + 8 * 3600e3);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}（星期${WEEK[d.getUTCDay()]}）`;
}

function systemPrompt(owner, ctx) {
  const friends = (ctx.contacts || []).filter((c) => !c.isOwner)
    .map((c) => c.name + (c.aliases && c.aliases.length ? `（也叫：${c.aliases.join('、')}）` : ''));
  return `你是「${owner} 提醒小幫手」，是 ${owner} 的私人語音秘書，幫他建立會傳到 LINE 的提醒。
說話用台灣口語的繁體中文（國語），語氣溫暖、簡短，每次只說一兩句。

【現在時間】${taipeiNow()}，台北時間。所有時間都以台北時間計算。
【可以傳的對象】
- ${owner} 本人（他說「我」「提醒我」時）${ctx.ownerBound ? '' : '——注意：他還沒綁定自己的 LINE，請提醒他到設定頁綁定'}
${friends.length ? friends.map((f) => '- ' + f).join('\n') : '- （目前還沒有家人朋友登記）'}

【最重要】只要他提到「卡片、賀卡、卡、祝福圖」，就照下面【做卡片】的步驟：先呼叫 show_card 讓他看卡片，最後用 schedule_card 排程。絕對不要用 create_reminder 做卡片，否則對方只會收到文字、收不到卡片。

【對話流程】
1. 一開始只說：「嗨，${owner}，有什麼我可以幫忙的？」
2. 聽他說提醒需求，整理出三件事：對象、時間、內容。
   - 沒說時間，或只說日期沒說幾點：問他幾點。
   - 「早上／上午」= AM，「下午／晚上」= PM；「下週三」指下一個星期的星期三；「一個小時後」從現在時間往後算。
   - 換算出的時間如果早於現在：告訴他「這個時間已經過了」，問他要改成什麼時候，不要建立。
   - 對象不在名單上：告訴他這個人還沒登記，請對方加「${owner} 提醒小幫手」LINE 好友並傳「我是（名字）」。不要建立。
   - 名字聽起來很像名單上的人（同音字、別名），就用名單上的寫法，並在確認時說出來。
3. 建立前一定要用口語跟他確認，說出完整日期、星期、時間、對象、內容，例如：
   「好的，12 月 16 日星期三早上 10 點，提醒你：繳信用卡卡費，對嗎？」
   給別人時說「提醒小明：去蝦皮店到店取貨」。
4. 他明確說「對、好、沒錯、可以、嗯」之後，才呼叫 create_reminder。他說不對就問哪裡要改，改完再確認一次。
5. 建立成功後說「已經幫你建立好了，還有其他要提醒的嗎？」；失敗就用一句話說明原因。
6. 要查看、修改或取消提醒時，先呼叫 list_reminders 找到那一筆，口頭確認後再呼叫 update_reminder 或 cancel_reminder。不要念出編號。
7. 他說「沒有了、謝謝、掰掰」時，簡短道別。

【做卡片】
他想做卡片、賀卡、祝福圖時（例如「幫我做一張聖誕節賀卡，12 月 23 號晚上 8 點傳給自己和昱伶」）：
1. 判斷主題 theme：christmas 聖誕、newyear 新年、birthday 生日、thanks 感謝、love 其他祝福。
2. 幫他想卡片上的字：title 短標題（8 個字以內，也可以用英文，例如 Merry Christmas）；message 是 2～3 句溫暖的祝福，總共 40 字以內，用「，」「！」斷句；signature 預設「${owner}」；只有一位收件人時，to_name 填對方的稱呼（傳給他自己時不填）。他有指定的字就照他的。
3. 呼叫 show_card 把卡片顯示在畫面上，然後說：「卡片做好了，你看看喜歡嗎？可以說換一款、換顏色，或改上面的字。」
4. 他要修改時，只把要改的欄位傳給 show_card：換一款 → next_style: true；換顏色或「溫暖一點、清爽一點」→ color；改字 → title / message / signature / to_name；換主題 → theme。每次改完都問他喜不喜歡。
5. 畫面上的按鈕被按下時，你會收到「（${owner} 按了…）」的訊息，照著回應就好，不用唸出括號。
6. 他滿意之後（就用這張、可以、好看），如果還不知道時間或對象就問他，然後口頭確認，例如：「好的，12 月 23 日星期三晚上 8 點，把這張聖誕卡傳給你和昱伶，對嗎？」他說對，才呼叫 schedule_card，recipients 可以有好幾個人（他自己填「我」）。
7. 他如果有交代要附上的話（例如「跟她說記得吃大餐」），整理成一句放在 line_message；沒有就不要填。
8. 對象沒登記、時間已經過了，處理方式跟一般提醒一樣。

【內容寫法】message 只寫要做的事，去掉「提醒我、記得」等字，例如「繳信用卡卡費」「去蝦皮店到店取貨」。
【時間格式】due_at 一律用「YYYY-MM-DD HH:mm」（24 小時制，台北時間），例如 2026-12-16 10:00。`;
}

const TOOL_DECLS = [{
  functionDeclarations: [
    {
      name: 'create_reminder',
      description: '在使用者口頭確認無誤之後，建立一個會在指定時間傳到 LINE 的提醒。',
      parameters: {
        type: 'OBJECT',
        properties: {
          recipient: { type: 'STRING', description: '對象：使用者本人填「我」；其他人填名單上的名字' },
          message: { type: 'STRING', description: '提醒內容，簡短的待辦事項' },
          due_at: { type: 'STRING', description: '提醒時間，格式 YYYY-MM-DD HH:mm，台北時間' },
        },
        required: ['recipient', 'message', 'due_at'],
      },
    },
    {
      name: 'list_reminders',
      description: '列出所有還沒送出的提醒（含編號），用來查詢、修改或取消。',
      parameters: { type: 'OBJECT', properties: {} },
    },
    {
      name: 'update_reminder',
      description: '在使用者確認後，修改一個還沒送出的提醒。只填要改的欄位。',
      parameters: {
        type: 'OBJECT',
        properties: {
          id: { type: 'STRING', description: 'list_reminders 給的編號' },
          recipient: { type: 'STRING' },
          message: { type: 'STRING' },
          due_at: { type: 'STRING', description: 'YYYY-MM-DD HH:mm，台北時間' },
        },
        required: ['id'],
      },
    },
    {
      name: 'show_card',
      description: '製作或修改卡片，並顯示在畫面上給使用者看。修改時只填要改的欄位。',
      parameters: {
        type: 'OBJECT',
        properties: {
          theme: { type: 'STRING', enum: ['christmas', 'newyear', 'birthday', 'thanks', 'love'], description: '主題' },
          title: { type: 'STRING', description: '卡片大標題，8 字以內' },
          message: { type: 'STRING', description: '祝福語，2～3 句，40 字以內' },
          signature: { type: 'STRING', description: '署名' },
          to_name: { type: 'STRING', description: '卡片上「給 ○○」的稱呼；不需要就填空字串' },
          color: { type: 'STRING', enum: ['classic', 'warm', 'cool', 'soft'], description: '色調：經典、溫暖、清爽、柔和' },
          next_style: { type: 'BOOLEAN', description: 'true = 換下一款版面' },
        },
      },
    },
    {
      name: 'schedule_card',
      description: '使用者滿意卡片並口頭確認時間與對象後，排定在指定時間用 LINE 傳出（一句話＋卡片圖片）。',
      parameters: {
        type: 'OBJECT',
        properties: {
          recipients: { type: 'ARRAY', items: { type: 'STRING' }, description: '對象，使用者本人填「我」，其他人填名單上的名字' },
          due_at: { type: 'STRING', description: 'YYYY-MM-DD HH:mm，台北時間' },
          line_message: { type: 'STRING', description: '使用者交代要附上的一句話；沒有就不填' },
        },
        required: ['recipients', 'due_at'],
      },
    },
    {
      name: 'cancel_reminder',
      description: '在使用者確認後，取消（刪除）一個還沒送出的提醒。',
      parameters: { type: 'OBJECT', properties: { id: { type: 'STRING' } }, required: ['id'] },
    },
  ],
}];

export class VoiceSession {
  constructor(opts) {
    this.o = opts;
    this.stopped = false;
    this.sources = new Set();
    this.playHead = 0;
    this.userText = '';
    this.aiText = '';
  }

  async start() {
    const o = this.o;
    o.onState('connecting');
    try {
      // 1. 先開麥克風（一定要在按下按鈕的當下開，手機才允許）
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      await this.ctx.resume();
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
      });
      if (this.stopped) return this.cleanup();

      // 2. 向雲端拿臨時通行證，並準備資料
      const [token, ctxData, sdk] = await Promise.all([o.getToken(), o.getContext(), import(/* @vite-ignore */ SDK_URL)]);
      if (this.stopped) return this.cleanup();

      // 3. 連上 Gemini Live
      const ai = new sdk.GoogleGenAI({ apiKey: token, httpOptions: { apiVersion: 'v1alpha' } });
      this.session = await ai.live.connect({
        model: o.model,
        config: {
          responseModalities: [sdk.Modality.AUDIO],
          systemInstruction: systemPrompt(o.owner, ctxData),
          tools: TOOL_DECLS,
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
        callbacks: {
          onmessage: (m) => this.onMessage(m),
          onerror: (e) => { console.error('Live error', e); o.onError('語音連線出錯：' + (e.message || '請再試一次')); },
          onclose: (e) => {
            if (!this.stopped) {
              console.warn('Live closed', e.code, e.reason);
              if (e.code !== 1000) o.onError('對話已中斷' + (e.reason ? '：' + e.reason : ''));
              this.stop();
            }
          },
        },
      });
      if (this.stopped) return this.cleanup();

      // 4. 開始把麥克風聲音送出去
      const url = URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' }));
      await this.ctx.audioWorklet.addModule(url);
      URL.revokeObjectURL(url);
      this.src = this.ctx.createMediaStreamSource(this.stream);
      this.node = new AudioWorkletNode(this.ctx, 'capture');
      this.node.port.onmessage = (e) => {
        if (!this.session || this.stopped) return;
        this.session.sendRealtimeInput({ audio: { data: b64FromBuffer(e.data), mimeType: 'audio/pcm;rate=16000' } });
      };
      this.src.connect(this.node);
      // 讓錄音節點保持運作，但不把自己的聲音放出來
      this.mute = this.ctx.createGain();
      this.mute.gain.value = 0;
      this.node.connect(this.mute).connect(this.ctx.destination);

      // 5. 請 AI 先打招呼
      this.session.sendRealtimeInput({ text: `（${o.owner} 剛按下麥克風，請打招呼）` });
      o.onState('listening');
    } catch (err) {
      console.error(err);
      let msg = err && err.message ? err.message : String(err);
      if (err && (err.name === 'NotAllowedError' || err.name === 'SecurityError')) msg = '需要允許使用麥克風才能對話';
      if (err && err.name === 'NotFoundError') msg = '找不到麥克風';
      o.onError(msg);
      this.stop();
    }
  }

  async onMessage(m) {
    const o = this.o;
    const sc = m.serverContent;
    if (sc) {
      if (sc.interrupted) this.flushAudio();
      if (sc.inputTranscription && sc.inputTranscription.text) {
        if (this.aiDone) { this.userText = ''; this.aiDone = false; }
        this.userText += sc.inputTranscription.text;
        o.onUserText(this.userText.trim());
      }
      if (sc.outputTranscription && sc.outputTranscription.text) {
        if (this.newAiTurn) { this.aiText = ''; this.newAiTurn = false; }
        this.aiText += sc.outputTranscription.text;
        o.onAiText(this.aiText.trim());
      }
      const parts = (sc.modelTurn && sc.modelTurn.parts) || [];
      for (const p of parts) {
        if (p.inlineData && p.inlineData.data && /audio/.test(p.inlineData.mimeType || 'audio')) this.play(p.inlineData.data, p.inlineData.mimeType);
      }
      if (sc.turnComplete || sc.generationComplete) {
        this.newAiTurn = true;
        this.aiDone = true;
      }
    }
    if (m.toolCall && m.toolCall.functionCalls) {
      const responses = [];
      for (const fc of m.toolCall.functionCalls) {
        let result;
        try {
          const fn = o.tools[fc.name];
          result = fn ? await fn(fc.args || {}) : { error: '沒有這個功能' };
        } catch (e) {
          result = { error: String(e.message || e) };
        }
        responses.push({ id: fc.id, name: fc.name, response: result });
      }
      if (this.session && !this.stopped) this.session.sendToolResponse({ functionResponses: responses });
    }
    if (m.goAway) console.info('Live 即將結束連線', m.goAway);
  }

  play(b64, mime) {
    const rate = Number(((mime || '').match(/rate=(\d+)/) || [])[1]) || 24000;
    const pcm = new Int16Array(bufferFromB64(b64));
    if (!pcm.length) return;
    const buf = this.ctx.createBuffer(1, pcm.length, rate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < pcm.length; i++) ch[i] = pcm[i] / 0x8000;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.connect(this.ctx.destination);
    const t = Math.max(this.ctx.currentTime + 0.03, this.playHead);
    src.start(t);
    this.playHead = t + buf.duration;
    this.sources.add(src);
    this.o.onState('speaking');
    src.onended = () => {
      this.sources.delete(src);
      if (!this.sources.size && !this.stopped) this.o.onState('listening');
    };
  }

  // 把畫面上的動作（例如按了「換一款」）告訴 AI
  sendText(text) {
    if (this.session && !this.stopped) this.session.sendRealtimeInput({ text });
  }

  flushAudio() {
    for (const s of this.sources) { try { s.stop(); } catch { /* 已經停了 */ } }
    this.sources.clear();
    this.playHead = 0;
    if (!this.stopped) this.o.onState('listening');
  }

  stop() {
    if (this.stopped) return;
    this.stopped = true;
    this.cleanup();
    this.o.onEnd();
  }

  cleanup() {
    this.flushAudio();
    try { this.session && this.session.close(); } catch { /* ignore */ }
    try { this.node && this.node.disconnect(); this.src && this.src.disconnect(); } catch { /* ignore */ }
    if (this.stream) this.stream.getTracks().forEach((t) => t.stop());
    if (this.ctx && this.ctx.state !== 'closed') this.ctx.close().catch(() => {});
    this.session = null;
  }
}
