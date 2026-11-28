/* 梦女传讯 —— 字卡传讯聊天 */

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const DEFAULT_CARDS = [
  "君と一緒に桜見れて、嬉しい。",
  "ずっとこの時間が続けばいいな。",
  "今日は全部君のペースでいいよ。",
  "風で花びらが舞ってる夢みたい。",
  "君の声が聞こえるだけで、安心する。",
  "もう少しだけ、ここにいて？",
  "会いたかった。本当だよ。",
  "君のことを考えてた。ずっと。",
  "これからも、よろしくね。",
  "大丈夫。俺がついてる。",
];

const AVATAR_SVG = `<svg viewBox="0 0 24 24"><circle cx="12" cy="8.4" r="4.2"/><path d="M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4z"/></svg>`;
const HEART = (c1, c2) => `<svg viewBox="0 0 24 24"><path fill="${c1}" d="M12 20.5C6.5 16.6 3 13.4 3 9.6 3 7 5 5 7.5 5c1.7 0 3.3 1 4.5 2.6C13.2 6 14.8 5 16.5 5 19 5 21 7 21 9.6c0 3.8-3.5 7-9 10.9z"/><path fill="${c2}" opacity=".45" d="M8.2 8.2c-.9.2-1.7 1-1.7 2.1 0 .5.1 1 .4 1.5.6-1.7 1.6-2.9 2.8-3.7-.5-.1-1-.1-1.5.1z"/></svg>`;

const DEFAULT_STICKERS = [
  HEART("#5b8fd6", "#9ec0ec"), HEART("#e08080", "#f0b3b3"), HEART("#8fbf9f", "#c2e2cb"),
  `<svg viewBox="0 0 24 24"><path fill="#f0c869" d="M12 2l2.6 6.2 6.7.5-5.1 4.4 1.6 6.5L12 16l-5.8 3.6 1.6-6.5-5.1-4.4 6.7-.5z"/></svg>`,
  `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#a58fd6"/><circle cx="9" cy="10" r="1.6" fill="#fff"/><circle cx="15" cy="10" r="1.6" fill="#fff"/><path d="M8.5 14.5c1 1.4 2.2 2 3.5 2s2.5-.6 3.5-2" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`,
  `<svg viewBox="0 0 24 24"><path fill="#7fb8d6" d="M4 6c4-2 12-2 16 0v9c-4 2-12 2-16 0z"/><path d="M8 9h8M8 12h5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  `<svg viewBox="0 0 24 24"><path fill="#e6a7c3" d="M12 21c-5-3.5-8-6.5-8-10a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 11c0 3.5-3 6.5-8 10z" opacity=".85"/><circle cx="9" cy="10" r="1.2" fill="#fff"/><circle cx="14.5" cy="9" r="1.2" fill="#fff"/></svg>`,
  `<svg viewBox="0 0 24 24"><path fill="#8fd6c9" d="M5 17c0-6 3-11 7-13 4 2 7 7 7 13z"/><path d="M12 6v9M9 10c1 1 2 1.5 3 1.5s2-.5 3-1.5" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>`,
];

const BG_PRESETS = { white: "#f7f8fa", mist: "#e9edf2", rose: "#f8f1f3", night: "#232c3a" };

const DEFAULT_CFG = {
  pReply: 100,
  p1: 75, p2: 20,            // 1条75% / 2条20% / 3条=剩余
  pSticker: 20,              // 每条字卡附带表情包概率
  pEmoji: 20,                // 每条字卡附带 emoji 概率
  mix: true,                 // 混合模式:emoji 拼接 or 单独一条
  minSec: 1, maxSec: 3,      // 回复耗时(秒)
  emojis: ["🌸", "✨", "🤍", "🥺", "🫧", "🌙"],
  bg: "#f7f8fa",
  colors: { dcBubble: "#edf0f4", meBubble: "#5b8fd6", dcText: "#1d2b3a", meText: "#ffffff", dcFs: 15, meFs: 15 },
  customCss: "",
};

/* ---------- 状态 ---------- */
function freshState() {
  return {
    profile: { name: "名字", remark: "备注", dcid: "", avatar: "" },
    theme: { glass: "blue" },
    cfg: JSON.parse(JSON.stringify(DEFAULT_CFG)),
    groups: [],
    cards: DEFAULT_CARDS.map((t, i) => ({ id: i + 1, text: t, group: null })),
    stickers: [...DEFAULT_STICKERS],
    messages: [
      { id: 1, from: "dc", type: "text", text: "君と一緒に桜見れて、嬉しい。", time: Date.now() - 86400000 },
      { id: 2, from: "dc", type: "text", text: "ずっとこの時間が続けばいいな。", time: Date.now() - 86000000 },
      { id: 3, from: "me", type: "text", text: "我也是。明年也一起看吧。", time: Date.now() - 40000000 },
    ],
    nextId: 4,
  };
}
function migrate(s) {
  if (!s) return freshState();
  const base = freshState();
  s.profile = { ...base.profile, ...(s.profile || {}) };
  s.profile.remark = (s.profile.remark || "").replace(/★+\s*$/, "");
  s.theme = { ...base.theme, ...(s.theme || {}) };
  s.cfg = { ...base.cfg, ...(s.cfg || {}) };
  s.cfg.colors = { ...base.cfg.colors, ...((s.cfg || {}).colors || {}) };
  if (typeof s.chance === "number" && s.cfg.pReply === DEFAULT_CFG.pReply) s.cfg.pReply = s.chance;
  delete s.chance;
  if (!Array.isArray(s.cfg.emojis)) s.cfg.emojis = [...DEFAULT_CFG.emojis];
  if (!Array.isArray(s.groups)) s.groups = [];
  if (!Array.isArray(s.stickers)) s.stickers = [...DEFAULT_STICKERS];
  if (!Array.isArray(s.cards)) s.cards = [];
  s.cards = s.cards.map((c, i) =>
    typeof c === "string" ? { id: i + 1, text: c, group: null } : { group: null, ...c });
  if (!Array.isArray(s.messages)) s.messages = [];
  s.messages.forEach(m => { delete m.quote; });      // 引用功能已取消
  if (typeof s.nextId !== "number") s.nextId = s.messages.length + 1;
  return s;
}
function loadState() {
  try { return migrate(JSON.parse(localStorage.getItem("mx-tx") || "null")); }
  catch { return freshState(); }
}
let state = loadState();
let bag = [];
let actionMsgId = null;

/* 字卡库视图状态 */
let searchKey = "";
let activeTab = "all";
let selectMode = false;
let selected = new Set();

const persist = () => localStorage.setItem("mx-tx", JSON.stringify(state));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove("show"), 1800);
}

/* ---------- 主题/外观 ---------- */
let customStyleEl = null;
function applyAppearance() {
  const c = state.cfg.colors, r = document.documentElement.style;
  document.body.dataset.glass = state.theme.glass;
  r.setProperty("--bubble-in", c.dcBubble);
  r.setProperty("--dc-text", c.dcText);
  r.setProperty("--me-bubble", c.meBubble);
  r.setProperty("--me-text", c.meText);
  r.setProperty("--fs-dc", c.dcFs + "px");
  r.setProperty("--fs-me", c.meFs + "px");
  r.setProperty("--bg", state.cfg.bg);
  // 外观控件回显
  $("#c-dc-bubble").value = c.dcBubble;
  $("#c-me-bubble").value = c.meBubble;
  $("#c-dc-text").value = c.dcText;
  $("#c-me-text").value = c.meText;
  $("#fs-dc").value = c.dcFs;
  $("#fs-me").value = c.meFs;
  $("#bg-color").value = state.cfg.bg;
  $$(".swatch[data-b]").forEach(s => s.classList.toggle("active", BG_PRESETS[s.dataset.b] === state.cfg.bg));
  $("#custom-css").value = state.cfg.customCss;
  if (!customStyleEl) {
    customStyleEl = document.createElement("style");
    customStyleEl.id = "custom-bubble-css";
    document.head.appendChild(customStyleEl);
  }
  customStyleEl.textContent = state.cfg.customCss || "";
}

/* ---------- 头像 ---------- */
const avatarHTML = (p) => p.avatar ? `<img src="${p.avatar}" alt="">` : AVATAR_SVG;
function renderAvatars() {
  $("#top-avatar").innerHTML = avatarHTML(state.profile);
  $("#bb-avatar").innerHTML = avatarHTML(state.profile);
  $("#set-avatar").innerHTML = avatarHTML(state.profile);
}

/* ---------- 顶栏资料 ---------- */
function renderProfile() {
  const p = state.profile;
  $("#top-name").textContent = p.name || "名字";
  $("#top-remark").textContent = p.remark || "";
  $("#top-remark").style.display = p.remark ? "" : "none";
  $("#top-id").textContent = "ID: @" + (p.dcid || "");
  renderAvatars();
}

/* ---------- 消息渲染 ---------- */
function bubbleContent(m) {
  if (m.type === "img") return `<img src="${m.text}" alt="照片">`;
  if (m.type === "sticker") return `<span class="stk">${m.text}</span>`;
  return esc(m.text);
}
const dcNameHTML = () => {
  const p = state.profile;
  return `${esc(p.name)}${p.remark ? `<span class="remark"> ${esc(p.remark)}</span>` : ""}<span class="star"> ★</span>`;
};

function renderMessages() {
  const box = $("#messages");
  box.innerHTML = "";
  const groups = [];
  for (const m of state.messages) {
    const last = groups[groups.length - 1];
    if (last && last.from === m.from && m.time - last.items[last.items.length - 1].time < 120000) {
      last.items.push(m);
    } else {
      groups.push({ from: m.from, items: [m] });
    }
  }
  for (const g of groups) {
    const row = document.createElement("div");
    row.className = "msg-row " + (g.from === "me" ? "me" : "");
    const head = g.from === "dc"
      ? `<div class="m-head"><div class="m-avatar">${avatarHTML(state.profile)}</div><div class="m-name">${dcNameHTML()}</div></div>` : "";
    row.innerHTML = `${head}<div class="m-body"><div class="stack"></div></div>`;
    const stack = row.querySelector(".stack");
    for (const m of g.items) {
      const b = document.createElement("div");
      b.className = "bubble " + (g.from === "me" ? "out" : "in") + (m.type === "sticker" ? " sticker" : "");
      b.dataset.id = m.id;
      b.innerHTML = bubbleContent(m);
      stack.appendChild(b);
    }
    box.appendChild(row);
  }
  $("#msg-count").textContent = `共计 ${state.messages.length} 条消息`;
  requestAnimationFrame(() => { box.scrollTop = box.scrollHeight; });
}

/* ---------- 发送与字卡回复 ---------- */
function drawCard() {
  if (state.cards.length === 0) return null;
  if (bag.length === 0) {
    bag = [...state.cards.keys()];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    const last = state.messages.filter(m => m.from === "dc" && m.type === "text").pop();
    if (last && bag.length > 1 && state.cards[bag[bag.length - 1]].text === last.text) {
      bag.unshift(bag.pop());
    }
  }
  return state.cards[bag.pop()].text;
}
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function pushMessage(m) {
  state.messages.push(m);
  persist();
  renderMessages();
}

let typingEl = null;
function showTyping() {
  const box = $("#messages");
  typingEl = document.createElement("div");
  typingEl.className = "typing";
  typingEl.innerHTML = `<div class="who"><div class="m-avatar">${avatarHTML(state.profile)}</div><div class="m-name">${dcNameHTML()}</div></div><div class="dots"><i></i><i></i><i></i></div>`;
  box.appendChild(typingEl);
  box.scrollTop = box.scrollHeight;
}
function hideTyping() { typingEl?.remove(); typingEl = null; }

function dcReply() {
  const cfg = state.cfg;
  if (Math.random() * 100 >= cfg.pReply) return;          // ① 回复概率
  // ③ 发几条字卡:1条 p1%,2条 p2%,3条为剩余
  const r = Math.random() * 100;
  const n = r < cfg.p1 ? 1 : r < cfg.p1 + cfg.p2 ? 2 : 3;
  const maxSec = Math.max(cfg.minSec, cfg.maxSec);
  let t = (cfg.minSec + Math.random() * Math.max(0, maxSec - cfg.minSec)) * 1000;
  const step = () => 650 + Math.random() * 550;

  const seq = [];
  for (let i = 0; i < n; i++) {
    const card = drawCard();
    if (card === null) {
      seq.push({ type: "text", text: "(字卡库是空的,去设置里添加字卡吧)" });
      break;
    }
    // ⑤ 附带 emoji(每条独立判断)
    const emoji = Math.random() * 100 < cfg.pEmoji && cfg.emojis.length ? pick(cfg.emojis) : null;
    const text = emoji && cfg.mix ? (Math.random() < 0.5 ? emoji + card : card + emoji) : card;
    seq.push({ type: "text", text });
    // ④ 字卡后附带表情包(每条独立判断)
    if (Math.random() * 100 < cfg.pSticker && state.stickers.length) {
      seq.push({ type: "sticker", text: pick(state.stickers) });
    }
    // 非混合模式:emoji 单独一条消息
    if (emoji && !cfg.mix) seq.push({ type: "text", text: emoji });
  }

  setTimeout(showTyping, 250);
  const timers = [];
  for (const item of seq) {
    timers.push(setTimeout(() => {
      hideTyping();
      pushMessage({ id: state.nextId++, from: "dc", type: item.type, text: item.text, time: Date.now() });
    }, t));
    t += step();
  }
  timers.push(setTimeout(hideTyping, t));
}

function sendCurrent() {
  const input = $("#chat-input");
  const text = input.value.trim();
  if (!text) return;
  pushMessage({ id: state.nextId++, from: "me", type: "text", text, time: Date.now() });
  input.value = "";
  $("#send-btn").disabled = true;
  dcReply();
}

const messagePlainText = (m) => m.type === "img" ? "[照片]" : m.type === "sticker" ? "[贴纸]" : m.text;

/* ---------- 消息操作气泡(复制/删除) ---------- */
const actionsEl = $("#msg-actions");
function openActions(m, bubbleEl) {
  actionMsgId = m.id;
  actionsEl.hidden = false;
  const app = $("#app").getBoundingClientRect();
  const r = bubbleEl.getBoundingClientRect();
  actionsEl.style.left = "0px"; actionsEl.style.top = "0px";
  const aw = actionsEl.offsetWidth, ah = actionsEl.offsetHeight;
  let left = r.left + r.width / 2 - aw / 2;
  left = Math.max(10, Math.min(left, app.width - aw - 10));
  let top = r.top - ah - 8;
  if (top < 76) top = r.bottom + 8;
  actionsEl.style.left = left + "px";
  actionsEl.style.top = top + "px";
}
function closeActions() { actionsEl.hidden = true; actionMsgId = null; }

actionsEl.addEventListener("click", (e) => {
  const act = e.target.dataset.act;
  const m = state.messages.find(x => x.id === actionMsgId);
  if (!m) return closeActions();
  if (act === "copy") {
    navigator.clipboard?.writeText(messagePlainText(m)).then(() => toast("已复制"), () => toast("复制失败"));
  }
  if (act === "del") {
    state.messages = state.messages.filter(x => x.id !== m.id);
    persist(); renderMessages(); toast("已删除");
  }
  closeActions();
});

$("#messages").addEventListener("click", (e) => {
  const b = e.target.closest(".bubble");
  if (!b) return;
  const m = state.messages.find(x => x.id == b.dataset.id);
  if (m) openActions(m, b);
});

/* ---------- 输入区 ---------- */
const input = $("#chat-input");
input.addEventListener("input", () => { $("#send-btn").disabled = !input.value.trim(); });
input.addEventListener("keydown", (e) => { if (e.key === "Enter") sendCurrent(); });
$("#send-btn").addEventListener("click", sendCurrent);

document.addEventListener("click", (e) => {
  if (!e.target.closest("#msg-actions") && !e.target.closest(".bubble")) closeActions();
  if (!e.target.closest("#plus-panel") && !e.target.closest("#plus-btn")) closePlus();
  if (!e.target.closest("#move-menu") && !e.target.closest('[data-act="move"]')) closeMoveMenu();
});

/* ---------- 加号面板 ---------- */
const plusPanel = $("#plus-panel");
function openPlus() {
  const bb = $("#bottombar").getBoundingClientRect();
  const app = $("#app").getBoundingClientRect();
  plusPanel.style.bottom = (app.bottom - bb.top + 10) + "px";
  plusPanel.hidden = false;
  $("#plus-btn").classList.add("open");
  $("#plus-btn").setAttribute("aria-expanded", "true");
}
function closePlus() {
  plusPanel.hidden = true;
  $("#plus-btn").classList.remove("open");
  $("#plus-btn").setAttribute("aria-expanded", "false");
}
$("#plus-btn").addEventListener("click", () => (plusPanel.hidden ? openPlus() : closePlus()));

/* ---------- 底部弹层 ---------- */
const sheet = $("#sheet"), backdrop = $("#sheet-backdrop");
function openSheet(title, bodyHTML) {
  $("#sheet-title").textContent = title;
  $("#sheet-body").innerHTML = bodyHTML;
  sheet.hidden = false; backdrop.classList.add("show");
  requestAnimationFrame(() => sheet.classList.add("show"));
}
function closeSheet() {
  sheet.classList.remove("show"); backdrop.classList.remove("show");
  setTimeout(() => { sheet.hidden = true; }, 320);
}
$("#sheet-close").addEventListener("click", closeSheet);
backdrop.addEventListener("click", closeSheet);

/* ---------- 贴纸(图片表情包) ---------- */
let stickerManage = false;
let stickerSelected = new Set();

function renderStickerSheet() {
  const body = $("#sheet-body");
  const cells = state.stickers.map((s, i) => `
    <button class="sticker-cell ${stickerSelected.has(i) ? "sel" : ""}" data-i="${i}">
      ${stickerManage ? `<span class="stk-check"><svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg></span>` : ""}
      ${s}
    </button>`).join("");
  body.innerHTML = `
    <div class="sticker-grid">${cells || `<div class="empty-hint" style="grid-column:1/-1">还没有表情包</div>`}</div>
    <div class="sticker-actions">
      <button class="btn primary sm" id="sticker-add">批量增加</button>
      <button class="btn sm" id="sticker-manage">${stickerManage ? "完成" : "管理"}</button>
      ${stickerManage ? `<button class="btn sm danger" id="sticker-batch-del" ${stickerSelected.size ? "" : "disabled"}>批量减少${stickerSelected.size ? ` (${stickerSelected.size})` : ""}</button>` : ""}
    </div>
    <input type="file" id="sticker-files" accept="image/*" multiple hidden>
    <div class="hint">「管理」后可单个减少(点贴纸左上角勾选),或勾选多张后批量减少。</div>`;

  $("#sticker-add").addEventListener("click", () => $("#sticker-files").click());
  $("#sticker-files").addEventListener("change", (ev) => {
    const files = [...ev.target.files];
    if (!files.length) return;
    let done = 0;
    files.forEach(f => {
      const rd = new FileReader();
      rd.onload = () => { state.stickers.push(rd.result); if (++done === files.length) { persist(); renderStickerSheet(); toast(`已增加 ${files.length} 个表情包`); } };
      rd.readAsDataURL(f);
    });
  });
  $("#sticker-manage").addEventListener("click", () => { stickerManage = !stickerManage; stickerSelected.clear(); renderStickerSheet(); });
  $("#sticker-batch-del")?.addEventListener("click", () => {
    state.stickers = state.stickers.filter((_, i) => !stickerSelected.has(i));
    stickerSelected.clear();
    persist(); renderStickerSheet(); toast("已批量减少");
  });
  body.querySelector(".sticker-grid").addEventListener("click", (ev) => {
    const cell = ev.target.closest(".sticker-cell");
    if (!cell) return;
    const i = +cell.dataset.i;
    if (stickerManage) {
      stickerSelected.has(i) ? stickerSelected.delete(i) : stickerSelected.add(i);
      renderStickerSheet();
    } else {
      pushMessage({ id: state.nextId++, from: "me", type: "sticker", text: state.stickers[i], time: Date.now() });
      closeSheet(); dcReply();
    }
  });
}

/* ---------- 加号面板动作 ---------- */
plusPanel.addEventListener("click", (e) => {
  const kind = e.target.closest(".pp-item")?.dataset.pp;
  if (!kind) return;
  closePlus();
  if (kind === "letter") {
    openSheet("letter · 写一封信", `
      <div class="field"><textarea id="letter-text" rows="6" placeholder="把想说的话写成一封信…"></textarea></div>
      <div class="btn-row"><button class="btn primary" id="letter-send">寄出这封信</button></div>
      <div class="hint">信件会作为一条消息发出,对方仍会从字卡库中抽卡回应。</div>`);
    $("#letter-send").addEventListener("click", () => {
      const t = $("#letter-text").value.trim();
      if (!t) return toast("先写点什么吧");
      pushMessage({ id: state.nextId++, from: "me", type: "text", text: "「letter」\n" + t, time: Date.now() });
      closeSheet(); dcReply();
    });
  }
  if (kind === "photos") {
    openSheet("Photos · 相册", `
      <div class="btn-row"><button class="btn primary" id="pick-img">选择图片</button></div>
      <input type="file" id="img-file" accept="image/*" hidden>
      <div class="hint">发送照片后,对方会从字卡库抽卡回应。</div>`);
    $("#pick-img").addEventListener("click", () => $("#img-file").click());
    $("#img-file").addEventListener("change", (ev) => {
      const f = ev.target.files[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        pushMessage({ id: state.nextId++, from: "me", type: "img", text: rd.result, time: Date.now() });
        closeSheet(); dcReply();
      };
      rd.readAsDataURL(f);
    });
  }
  if (kind === "camera") {
    const f = document.createElement("input");
    f.type = "file"; f.accept = "image/*"; f.capture = "environment";
    f.onchange = () => {
      const file = f.files[0];
      if (!file) return;
      const rd = new FileReader();
      rd.onload = () => {
        pushMessage({ id: state.nextId++, from: "me", type: "img", text: rd.result, time: Date.now() });
        dcReply();
      };
      rd.readAsDataURL(file);
    };
    f.click();
  }
  if (kind === "stickers") {
    stickerManage = false; stickerSelected.clear();
    openSheet("Stickers · 表情包", "");
    renderStickerSheet();
  }
  if (kind === "more") openSettings();
});

/* ---------- 设置页 ---------- */
const settingsEl = $("#settings-screen");
function openSettings() {
  settingsEl.hidden = false;
  requestAnimationFrame(() => settingsEl.classList.add("show"));
  fillSettings();
}
function closeSettings() {
  settingsEl.classList.remove("show");
  setTimeout(() => { settingsEl.hidden = true; }, 320);
}
$("#profile-entry").addEventListener("click", openSettings);
$("#profile-entry").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") openSettings(); });
$("#back-btn").addEventListener("click", closeSettings);

function fillSettings() {
  const p = state.profile, cfg = state.cfg;
  $("#set-name").value = p.name;
  $("#set-remark").value = p.remark;
  $("#set-dcid").value = p.dcid;
  // 概率回显
  $("#p-reply").value = cfg.pReply;
  $("#p-reply-v").textContent = cfg.pReply + "%";
  $("#p-1").value = cfg.p1;
  $("#p-2").value = cfg.p2;
  $("#p-sticker").value = cfg.pSticker;
  $("#p-emoji").value = cfg.pEmoji;
  $("#sec-min").value = cfg.minSec;
  $("#sec-max").value = cfg.maxSec;
  $("#mix-switch").classList.toggle("on", cfg.mix);
  $("#mix-switch").setAttribute("aria-checked", cfg.mix);
  updateCountResult();
  renderEmojiChips();
  applyAppearance();
  renderCardList();
  renderGroupPanel();
  renderMemStats();
}

function updateCountResult() {
  const p3 = clamp(100 - state.cfg.p1 - state.cfg.p2, 0, 100);
  $("#p-count-result").textContent =
    `当前:1条 ${state.cfg.p1}% · 2条 ${state.cfg.p2}% · 3条 ${p3}%(3条为剩余概率)`;
}
$("#save-profile").addEventListener("click", () => {
  state.profile.name = $("#set-name").value.trim() || "名字";
  state.profile.remark = $("#set-remark").value.trim();
  state.profile.dcid = $("#set-dcid").value.trim();
  persist(); renderProfile(); renderMessages();
  toast("资料已保存");
});

/* 头像上传 */
function pickAvatar() {
  const f = document.createElement("input");
  f.type = "file"; f.accept = "image/*";
  f.onchange = () => {
    const file = f.files[0];
    if (!file) return;
    const rd = new FileReader();
    rd.onload = () => {
      state.profile.avatar = rd.result;
      persist(); renderProfile(); renderMessages();
      toast("头像已更新");
    };
    rd.readAsDataURL(file);
  };
  f.click();
}
$("#avatar-upload").addEventListener("click", pickAvatar);
$("#avatar-upload").addEventListener("keydown", (e) => { if (e.key === "Enter") pickAvatar(); });

/* ---------- 字卡库 ---------- */
const groupName = (gid) => state.groups.find(g => g.id === gid)?.name || "";

function filteredCards() {
  return state.cards.filter(c => {
    if (searchKey && !c.text.toLowerCase().includes(searchKey)) return false;
    if (activeTab === "all") return true;
    return c.group === activeTab;
  });
}

function renderTabs() {
  const tabs = [{ id: "all", name: "全部", n: state.cards.length },
    ...state.groups.map(g => ({ id: g.id, name: g.name, n: state.cards.filter(c => c.group === g.id).length }))];
  $("#lib-tabs").innerHTML = tabs.map(t =>
    `<button class="lib-tab ${activeTab === t.id ? "active" : ""}" data-tab="${t.id}">${esc(t.name)} (${t.n})</button>`).join("");
}

function renderCardList() {
  $("#card-total").textContent = `共 ${state.cards.length} 张字卡`;
  renderTabs();
  const list = filteredCards();
  const box = $("#card-list");
  if (!list.length) {
    box.innerHTML = `<div class="empty-hint">${searchKey ? "没有匹配的字卡" : "这里还没有字卡"}</div>`;
  } else {
    box.innerHTML = list.map(c => `
      <div class="card-item ${selected.has(c.id) ? "selected" : ""}" data-id="${c.id}">
        ${selectMode ? `<span class="ci-check"><svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg></span>` : ""}
        <div class="ci-text">${esc(c.text)}</div>
        ${c.group != null ? `<span class="ci-group">${esc(groupName(c.group))}</span>` : ""}
        <button class="icon-btn" data-act="edit" aria-label="修改"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4zM13 7l4 4"/></svg></button>
        <button class="icon-btn" data-act="move" aria-label="移动分组"><svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 12h4M12 12h8M4 17h12M20 17h0"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="17" r="2"/></svg></button>
        <button class="icon-btn del" data-act="del" aria-label="减少"><svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V5h4v2M8 7l1 13h6l1-13"/></svg></button>
      </div>`).join("");
  }
  const delBtn = $("#delete-selected");
  delBtn.disabled = selected.size === 0;
  delBtn.textContent = `批量减少${selected.size ? ` (${selected.size})` : ""}`;
}

$("#card-search").addEventListener("input", (e) => { searchKey = e.target.value.trim().toLowerCase(); renderCardList(); });
$("#lib-tabs").addEventListener("click", (e) => {
  const t = e.target.closest(".lib-tab");
  if (!t) return;
  activeTab = isNaN(+t.dataset.tab) ? t.dataset.tab : +t.dataset.tab;
  selected.clear(); renderCardList();
});

/* 批量增加 */
$("#import-btn").addEventListener("click", () => {
  const lines = $("#import-cards").value.split("\n").map(s => s.trim()).filter(Boolean);
  if (!lines.length) return toast("没有可添加的内容");
  const maxId = state.cards.reduce((m, c) => Math.max(m, c.id), 0);
  lines.forEach((t, i) => state.cards.push({ id: maxId + i + 1, text: t, group: activeTab === "all" ? null : activeTab }));
  $("#import-cards").value = "";
  persist(); bag = []; renderCardList();
  toast(`已增加 ${lines.length} 张字卡`);
});

/* 自动查重 */
function dedupe(silent = false) {
  const seen = new Set();
  const before = state.cards.length;
  state.cards = state.cards.filter(c => {
    const k = c.text.trim();
    if (seen.has(k)) return false;
    seen.add(k); return true;
  });
  const removed = before - state.cards.length;
  persist(); bag = []; renderCardList();
  if (!silent) toast(removed ? `已去除 ${removed} 张重复字卡` : "没有发现重复");
  return removed;
}
$("#dedupe-btn").addEventListener("click", () => dedupe());

/* 选择 / 全选 / 批量减少 / 删除全部 */
$("#select-toggle").addEventListener("click", () => {
  selectMode = !selectMode;
  selected.clear();
  $("#select-toggle").textContent = selectMode ? "完成" : "选择";
  renderCardList();
});
$("#select-all").addEventListener("click", () => {
  const list = filteredCards();
  if (!list.length) return toast("当前没有可选字卡");
  selected = new Set(list.map(c => c.id));
  renderCardList();
});
$("#delete-selected").addEventListener("click", () => {
  if (!selected.size) return;
  state.cards = state.cards.filter(c => !selected.has(c.id));
  selected.clear();
  persist(); bag = []; renderCardList();
  toast("已批量减少");
});
$("#clear-cards").addEventListener("click", () => {
  if (!state.cards.length) return;
  if (confirm("确定删除全部字卡吗?")) {
    state.cards = []; selected.clear(); bag = [];
    persist(); renderCardList();
    toast("字卡已清空");
  }
});

/* 单个操作:修改 / 移动分组 / 减少 */
$("#card-list").addEventListener("click", (e) => {
  const item = e.target.closest(".card-item");
  if (!item) return;
  const id = +item.dataset.id;
  const card = state.cards.find(c => c.id === id);
  if (!card) return;
  const btn = e.target.closest(".icon-btn");
  if (selectMode && !btn) {
    selected.has(id) ? selected.delete(id) : selected.add(id);
    return renderCardList();
  }
  if (!btn) return;
  if (btn.dataset.act === "del") {
    state.cards = state.cards.filter(c => c.id !== id);
    selected.delete(id);
    persist(); bag = []; renderCardList();
  }
  if (btn.dataset.act === "edit") {
    const textEl = item.querySelector(".ci-text");
    if (textEl.isContentEditable) {
      const t = textEl.textContent.trim();
      if (t && t !== card.text) { card.text = t; persist(); bag = []; toast("已保存"); }
      textEl.contentEditable = "false";
      btn.innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4zM13 7l4 4"/></svg>`;
      renderCardList();
    } else {
      textEl.contentEditable = "true";
      textEl.focus();
      document.execCommand?.("selectAll", false, null);
      btn.innerHTML = `<svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>`;
    }
  }
  if (btn.dataset.act === "move") openMoveMenu(card, btn);
});

/* 移动到分组菜单 */
const moveMenu = document.createElement("div");
moveMenu.id = "move-menu";
moveMenu.className = "glass";
moveMenu.hidden = true;
$("#app").appendChild(moveMenu);
let moveCardId = null;

function openMoveMenu(card, anchor) {
  moveCardId = card.id;
  moveMenu.innerHTML = state.groups.map(g =>
    `<button data-gid="${g.id}">移到「${esc(g.name)}」</button>`).join("")
    + `<button data-gid="">移出分组</button>`;
  moveMenu.hidden = false;
  const app = $("#app").getBoundingClientRect();
  const r = anchor.getBoundingClientRect();
  const mw = moveMenu.offsetWidth, mh = moveMenu.offsetHeight;
  let left = r.left - mw - 8;
  if (left < 8) left = r.right + 8;
  let top = r.top - mh / 2;
  top = Math.max(70, Math.min(top, app.height - mh - 20));
  moveMenu.style.left = left + "px";
  moveMenu.style.top = top + "px";
}
function closeMoveMenu() { moveMenu.hidden = true; moveCardId = null; }
moveMenu.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || moveCardId == null) return;
  const card = state.cards.find(c => c.id === moveCardId);
  if (card) {
    card.group = b.dataset.gid === "" ? null : +b.dataset.gid;
    persist(); bag = []; renderCardList();
    toast(b.dataset.gid === "" ? "已移出分组" : `已移动到「${groupName(+b.dataset.gid)}」`);
  }
  closeMoveMenu();
});

/* ---------- 分组管理 ---------- */
function renderGroupPanel() {
  $("#group-list").innerHTML = state.groups.length
    ? state.groups.map(g => `
      <div class="group-row" data-gid="${g.id}">
        <span class="g-name">${esc(g.name)}</span>
        <span style="font-size:11px;color:var(--ink-3)">${state.cards.filter(c => c.group === g.id).length} 张</span>
        <button class="icon-btn" data-gact="rename" aria-label="改名"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4zM13 7l4 4"/></svg></button>
        <button class="icon-btn del" data-gact="del" aria-label="删除"><svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V5h4v2M8 7l1 13h6l1-13"/></svg></button>
      </div>`).join("")
    : `<div class="empty-hint">还没有分组</div>`;
}
$("#group-manage-btn").addEventListener("click", () => {
  const p = $("#group-panel");
  p.hidden = !p.hidden;
  if (!p.hidden) renderGroupPanel();
});
$("#add-group-btn").addEventListener("click", () => {
  const name = $("#new-group-name").value.trim();
  if (!name) return toast("输入分组名称");
  const maxId = state.groups.reduce((m, g) => Math.max(m, g.id), 0);
  state.groups.push({ id: maxId + 1, name });
  $("#new-group-name").value = "";
  persist(); renderGroupPanel(); renderCardList();
  toast("分组已增加");
});
$("#group-list").addEventListener("click", (e) => {
  const btn = e.target.closest(".icon-btn");
  if (!btn) return;
  const row = btn.closest(".group-row");
  const gid = +row.dataset.gid;
  const g = state.groups.find(x => x.id === gid);
  if (btn.dataset.gact === "del") {
    if (!confirm(`删除分组「${g.name}」?组内字卡会变为未分组`)) return;
    state.cards.forEach(c => { if (c.group === gid) c.group = null; });
    state.groups = state.groups.filter(x => x.id !== gid);
    if (activeTab === gid) activeTab = "all";
    persist(); renderGroupPanel(); renderCardList();
  }
  if (btn.dataset.gact === "rename") {
    const nameEl = row.querySelector(".g-name");
    if (nameEl.isContentEditable) {
      const t = nameEl.textContent.trim();
      if (t && t !== g.name) { g.name = t; persist(); toast("已改名"); }
      nameEl.contentEditable = "false";
      renderGroupPanel(); renderCardList();
    } else {
      nameEl.contentEditable = "true";
      nameEl.focus();
      document.execCommand?.("selectAll", false, null);
    }
  }
});

/* ---------- 外观 ---------- */
$$(".swatch[data-b]").forEach(s => s.addEventListener("click", () => {
  state.cfg.bg = BG_PRESETS[s.dataset.b];
  persist(); applyAppearance();
}));
$("#bg-color").addEventListener("input", (e) => {
  state.cfg.bg = e.target.value;
  document.documentElement.style.setProperty("--bg", state.cfg.bg);
  $$(".swatch[data-b]").forEach(s => s.classList.remove("active"));
});
$("#bg-color").addEventListener("change", () => { persist(); toast("背景已保存"); });

const colorBindings = [
  ["#c-dc-bubble", "dcBubble"], ["#c-me-bubble", "meBubble"],
  ["#c-dc-text", "dcText"], ["#c-me-text", "meText"],
];
colorBindings.forEach(([sel, key]) => {
  $(sel).addEventListener("input", (e) => {
    state.cfg.colors[key] = e.target.value;
    const varMap = { dcBubble: "--bubble-in", meBubble: "--me-bubble", dcText: "--dc-text", meText: "--me-text" };
    document.documentElement.style.setProperty(varMap[key], e.target.value);
  });
  $(sel).addEventListener("change", () => { persist(); toast("颜色已保存"); });
});
[["#fs-dc", "dcFs"], ["#fs-me", "meFs"]].forEach(([sel, key]) => {
  $(sel).addEventListener("change", (e) => {
    state.cfg.colors[key] = clamp(+e.target.value || 15, 11, 22);
    e.target.value = state.cfg.colors[key];
    persist(); applyAppearance();
    toast("字号已保存");
  });
});

/* 自定义气泡 CSS(实时预览) */
$("#custom-css").addEventListener("input", (e) => {
  state.cfg.customCss = e.target.value;
  if (!customStyleEl) {
    customStyleEl = document.createElement("style");
    customStyleEl.id = "custom-bubble-css";
    document.head.appendChild(customStyleEl);
  }
  customStyleEl.textContent = state.cfg.customCss || "";
});
$("#apply-css").addEventListener("click", () => { persist(); toast("CSS 已应用"); });
$("#clear-css").addEventListener("click", () => {
  state.cfg.customCss = "";
  $("#custom-css").value = "";
  if (customStyleEl) customStyleEl.textContent = "";
  persist(); toast("CSS 已清除");
});

/* ---------- 概率 ---------- */
$("#p-reply").addEventListener("input", (e) => {
  state.cfg.pReply = +e.target.value;
  $("#p-reply-v").textContent = state.cfg.pReply + "%";
  persist();
});
[["#p-1", "p1"], ["#p-2", "p2"], ["#p-sticker", "pSticker"], ["#p-emoji", "pEmoji"]].forEach(([sel, key]) => {
  $(sel).addEventListener("change", (e) => {
    state.cfg[key] = clamp(+e.target.value || 0, 0, 100);
    e.target.value = state.cfg[key];
    updateCountResult();
    persist();
    toast("概率已保存");
  });
});
$("#mix-switch").addEventListener("click", () => {
  state.cfg.mix = !state.cfg.mix;
  $("#mix-switch").classList.toggle("on", state.cfg.mix);
  $("#mix-switch").setAttribute("aria-checked", state.cfg.mix);
  persist();
});
[["#sec-min", "minSec"], ["#sec-max", "maxSec"]].forEach(([sel, key]) => {
  $(sel).addEventListener("change", (e) => {
    state.cfg[key] = clamp(+e.target.value || 0, 0, 600);
    e.target.value = state.cfg[key];
    persist();
    toast("耗时已保存");
  });
});

/* Emoji 库 */
function renderEmojiChips() {
  $("#emoji-chips").innerHTML = state.cfg.emojis.length
    ? state.cfg.emojis.map((em, i) => `<button class="emoji-chip" data-i="${i}" aria-label="删除 ${em}">${esc(em)}</button>`).join("")
    : `<span class="empty-hint" style="padding:6px 0">Emoji 库是空的</span>`;
}
$("#emoji-chips").addEventListener("click", (e) => {
  const chip = e.target.closest(".emoji-chip");
  if (!chip) return;
  state.cfg.emojis.splice(+chip.dataset.i, 1);
  persist(); renderEmojiChips();
  toast("已减少");
});
$("#emoji-add-btn").addEventListener("click", () => {
  const v = $("#emoji-input").value.trim();
  if (!v) return toast("先粘贴一个 emoji");
  [...v].forEach(ch => state.cfg.emojis.push(ch));
  $("#emoji-input").value = "";
  persist(); renderEmojiChips();
  toast("已增加");
});

/* ---------- 内存 ---------- */
function renderMemStats() {
  const bytes = (localStorage.getItem("mx-tx") || "").length;
  $("#mem-stats").innerHTML =
    `消息 <b>${state.messages.length}</b> 条 · 字卡 <b>${state.cards.length}</b> 张 · 表情包 <b>${state.stickers.length}</b> 个<br>` +
    `本地占用约 <b>${(bytes / 1024).toFixed(1)}</b> KB`;
}
$("#clear-chat").addEventListener("click", () => {
  if (confirm("确定清空全部聊天记录吗?")) {
    state.messages = []; state.nextId = 1;
    persist(); renderMessages(); renderMemStats();
    toast("聊天记录已清空");
  }
});
$("#export-data").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "梦女传讯备份.json";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("备份已导出");
});
$("#import-data-btn").addEventListener("click", () => $("#import-data-file").click());
$("#import-data-file").addEventListener("change", (e) => {
  const f = e.target.files[0];
  if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    try {
      state = migrate(JSON.parse(rd.result));
      persist(); bag = []; selected.clear();
      applyAppearance(); renderProfile(); renderMessages(); fillSettings();
      toast("备份已导入");
    } catch { toast("备份文件无法识别"); }
  };
  rd.readAsText(f);
});
$("#reset-all").addEventListener("click", () => {
  if (confirm("恢复默认会清空所有数据,确定吗?")) {
    localStorage.removeItem("mx-tx");
    location.reload();
  }
});

/* ---------- 启动 ---------- */
applyAppearance();
renderProfile();
renderMessages();
