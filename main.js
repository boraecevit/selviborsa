// Selvi Borsa — düzenlenecek yerler
// CONTACT_EMAIL: üyelik taleplerinin gideceği adres
// WHATSAPP_NUMBER: 0546 195 80 42. Değiştirmek için sadece bu numarayı güncelle (baştaki 0 yok, ülke kodu var).
// PLANS: ad, aylık ücret (₺) ve maddeler. Yıllık ücret = aylık × 10 (2 ay hediye)

const CONTACT_EMAIL = "info@selviborsa.com";
const WHATSAPP_NUMBER = "905461958042";
const WHATSAPP_MESSAGE = "Merhaba, Selvi Borsa aboneliği için görüşmek istiyorum.";
const YEAR_MONTHS_BILLED = 10;

const PLANS = [
  {
    id: "gozlem",
    name: "Gözlem",
    monthly: 890,
    blurb: "Haftalık tempo. Piyasayı uzaktan izlemek isteyenler için.",
    items: ["Haftalık kripto notu", "Haftalık ABD notu", "Öne çıkan seviyeler"],
  },
  {
    id: "uye",
    name: "Üye",
    monthly: 1750,
    featured: true,
    label: "Önerilen",
    blurb: "Günlük masa. İki piyasayı birlikte takip edenler için.",
    items: ["Günlük açılış çerçevesi", "Kripto ve ABD seviyeleri", "Haftalık özet", "Kısa yazılı soru"],
  },
  {
    id: "masa",
    name: "Masa",
    monthly: 4500,
    blurb: "Daha yakın çalışma. Sık bakanlar için.",
    items: ["Üye planındaki her şey", "Öncelikli yanıt", "Bilanço haftası notu", "Ayda bir genel çerçeve"],
  },
];

const CRYPTO = [
  { symbol: "BTCUSDT", label: "Bitcoin", kind: "crypto" },
  { symbol: "ETHUSDT", label: "Ethereum", kind: "crypto" },
  { symbol: "SOLUSDT", label: "Solana", kind: "crypto" },
  { symbol: "XRPUSDT", label: "XRP", kind: "crypto" },
  { symbol: "BNBUSDT", label: "BNB", kind: "crypto" },
];

const STOCKS = [
  { symbol: "^GSPC", label: "S&P 500", kind: "index" },
  { symbol: "^NDX", label: "Nasdaq 100", kind: "index" },
  { symbol: "^DJI", label: "Dow Jones", kind: "index" },
  { symbol: "AAPL", label: "Apple", kind: "usd" },
  { symbol: "NVDA", label: "NVIDIA", kind: "usd" },
  { symbol: "MSFT", label: "Microsoft", kind: "usd" },
  { symbol: "AMZN", label: "Amazon", kind: "usd" },
  { symbol: "META", label: "Meta", kind: "usd" },
  { symbol: "TSLA", label: "Tesla", kind: "usd" },
  { symbol: "JPM", label: "JPMorgan", kind: "usd" },
];

const COINGECKO = {
  bitcoin: "BTCUSDT",
  ethereum: "ETHUSDT",
  solana: "SOLUSDT",
  ripple: "XRPUSDT",
  binancecoin: "BNBUSDT",
};

let billing = "month";
let lastMail = "";
let refreshing = false;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function formatTRY(amount) {
  return new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(amount) + " ₺";
}

function formatPrice(value, kind) {
  if (!Number.isFinite(value)) return "—";
  if (kind === "index") {
    return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  if (kind === "crypto" && value >= 1000) {
    return "$" + value.toLocaleString("en-US", { maximumFractionDigits: 0 });
  }
  const digits = value >= 1 ? 2 : 4;
  return "$" + value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function formatChange(pct) {
  if (!Number.isFinite(pct)) return "";
  return pct.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: "exceptZero",
  }) + "%";
}

function tone(pct) {
  if (!Number.isFinite(pct) || Math.abs(pct) < 0.005) return "flat";
  return pct > 0 ? "up" : "down";
}

function planPrice(plan) {
  return billing === "year" ? plan.monthly * YEAR_MONTHS_BILLED : plan.monthly;
}

function periodWord() {
  return billing === "year" ? "Yıllık" : "Aylık";
}

function applyEmail() {
  document.querySelectorAll('a[href^="mailto:"]').forEach((link) => {
    link.href = "mailto:" + CONTACT_EMAIL;
    if (link.textContent.includes("@")) link.textContent = CONTACT_EMAIL;
  });
  const form = document.getElementById("joinForm");
  if (form) form.action = "mailto:" + CONTACT_EMAIL;
}

function renderPlans() {
  const root = document.getElementById("plans");
  if (!root) return;
  root.replaceChildren();
  PLANS.forEach((plan) => {
    const card = el("article", plan.featured ? "plan featured" : "plan");
    card.dataset.planId = plan.id;
    card.append(
      el("p", "plan-label", plan.label || "\u00a0"),
      el("h3", "", plan.name),
      el("p", "plan-blurb", plan.blurb)
    );
    const price = el("div", "price-row");
    price.append(el("span", "amount", ""), el("span", "period", ""));
    const list = el("ul");
    plan.items.forEach((item) => list.append(el("li", "", item)));
    const button = el("button", "btn btn-plan", "Bu planla devam");
    button.type = "button";
    button.dataset.plan = plan.id;
    card.append(price, el("p", "equiv", ""), list, button);
    root.append(card);
  });
  updatePrices();
}

function updatePrices() {
  PLANS.forEach((plan) => {
    const card = document.querySelector(`.plan[data-plan-id="${plan.id}"]`);
    if (!card) return;
    card.querySelector(".amount").textContent = formatTRY(planPrice(plan));
    card.querySelector(".period").textContent = billing === "year" ? "/ yıl" : "/ ay";
    card.querySelector(".equiv").textContent = billing === "year" ? "12 ay erişim" : "";
  });
  document.querySelectorAll("[data-bill]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.bill === billing));
  });
}

function resetJoinForm() {
  document.getElementById("formStatus").hidden = true;
  document.getElementById("copyBtn").hidden = true;
  document.getElementById("mailPreview").hidden = true;
}

function openJoin(planId) {
  const plan = PLANS.find((item) => item.id === planId) || PLANS[1];
  const price = formatTRY(planPrice(plan));
  const period = periodWord();
  document.getElementById("joinTitle").textContent = "Masaya yazılın.";
  document.getElementById("joinSummary").textContent = `${plan.name} · ${period} · ${price}`;
  document.getElementById("fieldPlan").value = plan.name;
  document.getElementById("fieldBilling").value = period;
  document.getElementById("fieldPrice").value = price;
  resetJoinForm();
  document.getElementById("joinDialog").showModal();
}

function openMeeting() {
  document.getElementById("joinTitle").textContent = "Görüşme talep edin.";
  document.getElementById("joinSummary").textContent = "Abonelik görüşmesi";
  document.getElementById("fieldPlan").value = "Görüşme";
  document.getElementById("fieldBilling").value = "—";
  document.getElementById("fieldPrice").value = "Görüşmede netleşir";
  resetJoinForm();
  document.getElementById("joinDialog").showModal();
}

function bindPlans() {
  document.querySelectorAll("[data-bill]").forEach((button) => {
    button.addEventListener("click", () => {
      billing = button.dataset.bill;
      updatePrices();
    });
  });
  const plans = document.getElementById("plans");
  if (plans) {
    plans.addEventListener("click", (event) => {
      const button = event.target.closest("[data-plan]");
      if (!button) return;
      openJoin(button.dataset.plan);
    });
  }
  document.getElementById("meetingBtn").addEventListener("click", openMeeting);
}

function bindNav() {
  const toggle = document.getElementById("navToggle");
  const panel = document.getElementById("navPanel");
  function closeNav() {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Menüyü aç");
  }
  toggle.addEventListener("click", () => {
    const open = panel.hidden;
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
  });
  panel.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeNav();
  });
}

function bindDialog() {
  const dialog = document.getElementById("joinDialog");
  const form = document.getElementById("joinForm");
  const status = document.getElementById("formStatus");
  const copyBtn = document.getElementById("copyBtn");
  const preview = document.getElementById("mailPreview");

  document.getElementById("dialogClose").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    lastMail = [
      "Selvi Borsa üyelik talebi",
      "",
      `Ad: ${data.get("name")}`,
      `E-posta: ${data.get("email")}`,
      `Plan: ${data.get("plan")}`,
      `Dönem: ${data.get("billing")}`,
      `Tutar: ${data.get("price")}`,
      `Not: ${String(data.get("note") || "").trim() || "—"}`,
    ].join("\n");

    const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Üyelik talebi — " + data.get("plan"))}&body=${encodeURIComponent(lastMail)}`;
    const link = document.createElement("a");
    link.href = href;
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();

    status.hidden = false;
    status.textContent = "E-posta uygulamanız açıldı. Mesajı gönderdiğinizde talep " + CONTACT_EMAIL + " adresine ulaşır.";
    preview.hidden = false;
    preview.textContent = lastMail;
    copyBtn.hidden = false;
    copyBtn.textContent = "Metni kopyala";
  });

  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(lastMail);
      copyBtn.textContent = "Kopyalandı";
    } catch {
      copyBtn.textContent = "Kopyalanamadı, yukarıdaki metni seçin";
    }
  });
}

function quoteNode(item) {
  const span = el("span", "tape-item");
  span.dataset.quote = item.symbol;
  span.append(el("span", "name", item.label), el("span", "px", "—"), el("span", "chg", ""));
  return span;
}

function buildGroup(hidden) {
  const group = el("div", "tape-group");
  if (hidden) group.setAttribute("aria-hidden", "true");
  group.append(el("span", "tape-tag", "Kripto"));
  CRYPTO.forEach((item) => group.append(quoteNode(item)));
  group.append(el("span", "tape-tag", "Amerikan Borsaları"));
  STOCKS.forEach((item) => group.append(quoteNode(item)));
  return group;
}

function buildTape() {
  document.getElementById("tapeTrack").replaceChildren(buildGroup(false), buildGroup(true));
}

function setQuote(symbol, price, changePct, kind) {
  document.querySelectorAll(`[data-quote="${CSS.escape(symbol)}"]`).forEach((node) => {
    const px = node.querySelector(".px");
    const change = node.querySelector(".chg");
    if (px) px.textContent = formatPrice(price, kind);
    if (!change) return;
    change.textContent = formatChange(changePct);
    change.classList.remove("up", "down", "flat");
    if (Number.isFinite(changePct)) change.classList.add(tone(changePct));
  });
}

async function fetchJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(9000) });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

async function loadCrypto() {
  const symbols = encodeURIComponent(JSON.stringify(CRYPTO.map((item) => item.symbol)));
  try {
    const data = await fetchJson(`https://api.binance.com/api/v3/ticker/24hr?symbols=${symbols}`);
    if (!Array.isArray(data)) throw new Error("binance");
    let count = 0;
    data.forEach((row) => {
      const item = CRYPTO.find((entry) => entry.symbol === row.symbol);
      if (!item) return;
      setQuote(item.symbol, Number(row.lastPrice), Number(row.priceChangePercent), item.kind);
      count += 1;
    });
    if (count > 0) return count;
  } catch {
    // CoinGecko yedeği
  }

  const ids = Object.keys(COINGECKO).join(",");
  const data = await fetchJson(
    `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`
  );
  let count = 0;
  Object.entries(COINGECKO).forEach(([id, symbol]) => {
    const row = data[id];
    if (!row || !Number.isFinite(row.usd)) return;
    const item = CRYPTO.find((entry) => entry.symbol === symbol);
    setQuote(symbol, row.usd, Number(row.usd_24h_change), item.kind);
    count += 1;
  });
  return count;
}

async function fetchYahoo(symbol) {
  const yahoo = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1d&interval=1d`;
  const urls = [
    `https://proxy.cors.dev/${yahoo}`,
    `https://api.allorigins.win/raw?url=${encodeURIComponent(yahoo)}`,
  ];
  let lastError;
  for (const url of urls) {
    try {
      const body = await fetchJson(url);
      const meta = body?.chart?.result?.[0]?.meta;
      if (meta && Number.isFinite(meta.regularMarketPrice)) return meta;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error(symbol);
}

async function loadStocks() {
  const rows = await Promise.all(STOCKS.map(async (stock) => {
    try {
      return { stock, meta: await fetchYahoo(stock.symbol) };
    } catch {
      return { stock, meta: null };
    }
  }));
  let count = 0;
  rows.forEach(({ stock, meta }) => {
    if (!meta) return;
    const price = Number(meta.regularMarketPrice);
    const prev = Number(meta.previousClose ?? meta.chartPreviousClose);
    if (!Number.isFinite(price)) return;
    const changePct = Number.isFinite(prev) && prev !== 0 ? ((price - prev) / prev) * 100 : null;
    setQuote(stock.symbol, price, changePct, stock.kind);
    count += 1;
  });
  return count;
}

function setFeedStatus(cryptoOk, stockOk) {
  const label = document.getElementById("liveLabel");
  const dot = document.getElementById("liveDot");
  const note = document.getElementById("dataNote");
  const live = cryptoOk || stockOk;
  label.textContent = live ? "Canlı" : "Veri yok";
  dot.classList.toggle("on", live);
  if (cryptoOk && stockOk) {
    note.hidden = true;
    return;
  }
  note.hidden = false;
  if (!cryptoOk && !stockOk) note.textContent = "Fiyatlar şu an alınamadı. İsimler şeritte duruyor.";
  else if (!stockOk) note.textContent = "Amerikan borsası fiyatı şu an alınamadı.";
  else note.textContent = "Kripto fiyatı şu an alınamadı.";
}

async function refresh() {
  if (refreshing) return;
  refreshing = true;
  try {
    const [cryptoResult, stockResult] = await Promise.allSettled([loadCrypto(), loadStocks()]);
    const cryptoOk = cryptoResult.status === "fulfilled" && cryptoResult.value > 0;
    const stockOk = stockResult.status === "fulfilled" && stockResult.value > 0;
    setFeedStatus(cryptoOk, stockOk);
  } finally {
    refreshing = false;
  }
}

function isUsOpen(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const read = (type) => parts.find((part) => part.type === type)?.value;
  const day = read("weekday");
  const minutes = Number(read("hour")) * 60 + Number(read("minute"));
  return ["Mon", "Tue", "Wed", "Thu", "Fri"].includes(day) && minutes >= 570 && minutes < 960;
}

function cityTime(timeZone) {
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date());
}

function tickClock() {
  const ny = cityTime("America/New_York");
  const london = cityTime("Europe/London");
  const nyNode = document.getElementById("clockNy");
  const lonNode = document.getElementById("clockLon");
  if (nyNode) nyNode.textContent = ny;
  if (lonNode) lonNode.textContent = london;
  const open = isUsOpen();
  document.querySelectorAll("[data-us-live]").forEach((dot) => {
    dot.classList.toggle("on", open);
    dot.setAttribute("aria-label", open ? "canlı" : "kapalı");
  });
  const panel = document.getElementById("panelSession");
  if (panel) {
    panel.textContent = `New York ${ny} · Londra ${london} · S&P 500, Nasdaq, Dow Jones ${open ? "açık" : "kapalı"} · Crypto canlı`;
  }
}

function applyWhatsApp() {
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
  document.querySelectorAll("[data-whatsapp]").forEach((link) => {
    link.href = href;
  });
}

function init() {
  applyEmail();
  applyWhatsApp();
  renderPlans();
  bindPlans();
  bindNav();
  bindDialog();
  buildTape();
  tickClock();
  refresh();
  window.setInterval(tickClock, 30000);
  window.setInterval(refresh, 60000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
