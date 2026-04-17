import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE || "/api";
const STORAGE_TOKEN_KEY = "beauty_plus_token";

const api = {
  async req(method, path, body, token) {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Request failed");
    return data;
  },
  register: (body) => api.req("POST", "/auth/register", body),
  login: (body) => api.req("POST", "/auth/login", body),
  me: (token) => api.req("GET", "/auth/me", null, token),
  saveAnalysis: (body, token) => api.req("POST", "/analysis", body, token),
  getAnalyses: (token) => api.req("GET", "/analysis", null, token),
  deleteAnalysis: (id, token) => api.req("DELETE", `/analysis/${id}`, null, token),
  getStats: (token) => api.req("GET", "/stats", null, token),
};

const AuthCtx = createContext(null);

function useAuth() {
  return useContext(AuthCtx);
}

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_TOKEN_KEY));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .me(token)
      .then((data) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem(STORAGE_TOKEN_KEY);
        setToken(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  const login = async (email, password) => {
    const data = await api.login({ email, password });
    localStorage.setItem(STORAGE_TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
  };

  const register = async (name, email, password) => {
    const data = await api.register({ name, email, password });
    localStorage.setItem(STORAGE_TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    setToken(null);
    setUser(null);
  };

  return <AuthCtx.Provider value={{ user, token, loading, login, register, logout }}>{children}</AuthCtx.Provider>;
}

const STYLE = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=DM+Sans:wght@400;500;700&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --shell:#f8f0ea;
  --paper:rgba(255,255,255,.76);
  --card:#fffaf6;
  --rose:#c76a7c;
  --rose-deep:#8f4156;
  --peach:#f2bb9b;
  --gold:#b89051;
  --ink:#36272c;
  --muted:#7d6670;
  --line:rgba(199,106,124,.2);
  --shadow:0 18px 55px rgba(119,70,83,.14);
}
html,body,#root{min-height:100%}
body{
  font-family:'DM Sans',sans-serif;
  color:var(--ink);
  background:
    radial-gradient(circle at top left, rgba(242,187,155,.28), transparent 34%),
    radial-gradient(circle at right 20%, rgba(199,106,124,.22), transparent 28%),
    linear-gradient(180deg, #fff8f3 0%, #f8f0ea 100%);
  overflow-x:hidden;
}
.page{min-height:100vh;position:relative}
.bg-mesh{
  position:fixed;inset:0;pointer-events:none;opacity:.9;
  background:
    radial-gradient(circle at 15% 10%, rgba(255,255,255,.65), transparent 22%),
    radial-gradient(circle at 82% 18%, rgba(199,106,124,.12), transparent 22%),
    radial-gradient(circle at 50% 78%, rgba(242,187,155,.18), transparent 24%);
}
.nav{
  position:sticky;top:0;z-index:20;display:flex;justify-content:space-between;align-items:center;
  padding:1rem 2rem;background:rgba(255,248,243,.84);backdrop-filter:blur(18px);border-bottom:1px solid var(--line)
}
.nav-logo{
  border:none;background:none;cursor:pointer;color:var(--rose-deep);font-family:'Cormorant Garamond',serif;
  font-size:1.9rem;font-weight:700;letter-spacing:.03em
}
.nav-links{display:flex;gap:.65rem;align-items:center;flex-wrap:wrap}
.nav-btn,.nav-cta,.tab-btn,.btn-primary,.btn-secondary,.clear-btn,.analyze-btn,.mode-btn{
  font:inherit;border:none;border-radius:999px;cursor:pointer;transition:transform .2s ease,box-shadow .2s ease,background .2s ease,color .2s ease
}
.nav-btn{
  padding:.55rem 1rem;background:transparent;color:var(--muted)
}
.nav-btn.active,.nav-btn:hover{background:rgba(199,106,124,.12);color:var(--rose-deep)}
.nav-cta,.btn-primary,.analyze-btn{
  background:linear-gradient(135deg, var(--rose) 0%, var(--rose-deep) 100%);color:#fff;
  box-shadow:0 14px 30px rgba(143,65,86,.22)
}
.nav-cta{padding:.65rem 1.15rem}
.btn-primary,.analyze-btn{padding:.95rem 1.3rem}
.btn-secondary,.clear-btn,.mode-btn{
  background:rgba(255,255,255,.7);color:var(--rose-deep);border:1px solid rgba(199,106,124,.26)
}
.btn-secondary,.clear-btn{padding:.9rem 1.2rem}
.mode-btn{padding:.7rem 1rem}
.tab-btn{padding:.65rem 1rem;background:rgba(199,106,124,.1);color:var(--muted);border:1px solid transparent}
.tab-btn.active,.tab-btn:hover,.mode-btn.active,.mode-btn:hover{background:rgba(199,106,124,.14);color:var(--rose-deep);border-color:rgba(199,106,124,.24)}
.nav-cta:hover,.btn-primary:hover,.btn-secondary:hover,.clear-btn:hover,.analyze-btn:hover,.mode-btn:hover,.tab-btn:hover{transform:translateY(-1px)}
.nav-avatar{
  width:36px;height:36px;border-radius:50%;display:grid;place-items:center;
  color:#fff;background:linear-gradient(135deg, var(--peach), var(--rose));font-weight:700
}
.hero{
  max-width:1180px;margin:0 auto;padding:5rem 2rem 3rem;
  display:grid;grid-template-columns:1.1fr .9fr;gap:2rem;align-items:center
}
.hero-copy{display:flex;flex-direction:column;gap:1.25rem}
.hero-badge{
  align-self:flex-start;padding:.45rem .9rem;border-radius:999px;border:1px solid rgba(199,106,124,.22);
  background:rgba(255,255,255,.55);font-size:.8rem;color:var(--rose-deep);text-transform:uppercase;letter-spacing:.08em
}
.hero-title{
  font-family:'Cormorant Garamond',serif;font-size:clamp(3rem,8vw,5.6rem);line-height:.95;font-weight:700
}
.hero-title em{font-style:italic;color:var(--rose)}
.hero-sub{font-size:1.02rem;line-height:1.8;max-width:620px;color:var(--muted)}
.hero-actions{display:flex;gap:1rem;flex-wrap:wrap}
.hero-panel,.feature-card,.section-card,.auth-card,.stat-card,.result-card,.live-card{
  background:var(--paper);border:1px solid rgba(255,255,255,.7);box-shadow:var(--shadow);backdrop-filter:blur(18px)
}
.hero-panel{border-radius:28px;padding:1.4rem}
.hero-stack{display:grid;gap:1rem}
.hero-metric{
  background:linear-gradient(180deg, rgba(255,255,255,.85), rgba(255,246,239,.72));
  border:1px solid rgba(199,106,124,.12);border-radius:22px;padding:1.15rem
}
.hero-metric h3{
  font-family:'Cormorant Garamond',serif;font-size:1.45rem;color:var(--rose-deep);margin-bottom:.3rem
}
.hero-metric p,.feature-desc,.section-sub,.auth-sub,.dash-sub,.result-body,.history-date,.history-empty,.helper-copy{
  color:var(--muted);line-height:1.65
}
.features{
  max-width:1180px;margin:0 auto;padding:0 2rem 4rem;
  display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1rem
}
.feature-card{border-radius:24px;padding:1.4rem}
.feature-title,.section-title,.auth-title{
  font-family:'Cormorant Garamond',serif;color:var(--ink)
}
.feature-title{font-size:1.45rem;margin:.45rem 0}
.icon-pill{
  width:42px;height:42px;border-radius:14px;display:grid;place-items:center;
  background:rgba(199,106,124,.12);color:var(--rose-deep);font-weight:700
}
.auth-page,.page-loading{min-height:calc(100vh - 76px);display:grid;place-items:center;padding:2rem}
.auth-card{width:min(100%,440px);border-radius:28px;padding:2rem}
.auth-title{font-size:2.3rem;text-align:center;margin-bottom:.35rem}
.auth-form{display:grid;gap:1rem}
.auth-switch{margin-top:1rem;text-align:center;color:var(--muted)}
.auth-switch span{color:var(--rose-deep);cursor:pointer}
.input-wrap{display:grid;gap:.35rem}
.input-label{font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;color:var(--muted)}
.input-field{
  width:100%;padding:.95rem 1rem;border-radius:16px;border:1px solid rgba(199,106,124,.18);
  background:rgba(255,255,255,.86);font:inherit;color:var(--ink);outline:none
}
.input-field:focus{border-color:rgba(199,106,124,.45);box-shadow:0 0 0 4px rgba(199,106,124,.08)}
.dash-wrap{max-width:1180px;margin:0 auto;padding:2rem}
.dash-header{display:flex;justify-content:space-between;gap:1rem;align-items:end;margin-bottom:1.5rem;flex-wrap:wrap}
.dash-greeting{font-family:'Cormorant Garamond',serif;font-size:2.5rem}
.dash-greeting span{color:var(--rose-deep)}
.dash-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1rem;margin-bottom:1.5rem}
.stat-card,.section-card,.live-card,.result-card{border-radius:24px}
.stat-card{padding:1.35rem}
.stat-label,.result-tag{
  font-size:.76rem;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);font-weight:700
}
.stat-val,.result-val{
  margin-top:.45rem;font-family:'Cormorant Garamond',serif;color:var(--rose-deep)
}
.stat-val{font-size:2.1rem}
.tabs{display:flex;gap:.75rem;flex-wrap:wrap;margin-bottom:1.5rem}
.section-card{padding:1.5rem;margin-bottom:1.5rem}
.section-title{font-size:1.9rem}
.analyzer-layout{display:grid;grid-template-columns:1.15fr .85fr;gap:1rem;align-items:start}
.mode-switch{display:flex;gap:.75rem;flex-wrap:wrap;margin-bottom:1rem}
.upload-zone{
  position:relative;border:2px dashed rgba(199,106,124,.28);border-radius:22px;padding:1.5rem;
  background:rgba(255,255,255,.56);min-height:260px;display:grid;place-items:center;text-align:center;overflow:hidden
}
.upload-zone.drag{background:rgba(199,106,124,.08);border-color:rgba(199,106,124,.45)}
.upload-zone input{position:absolute;inset:0;opacity:0;cursor:pointer}
.media-preview{display:grid;gap:1rem}
.preview-frame{
  position:relative;border-radius:24px;overflow:hidden;background:#1d1518;min-height:320px;border:1px solid rgba(199,106,124,.16)
}
.preview-image,.preview-video{
  width:100%;height:min(66vw,420px);min-height:320px;object-fit:cover;display:block
}
.preview-overlay{
  position:absolute;left:1rem;right:1rem;bottom:1rem;display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap
}
.overlay-chip{
  padding:.55rem .85rem;border-radius:999px;background:rgba(23,16,19,.62);color:#fff;font-size:.86rem;backdrop-filter:blur(8px)
}
.btn-row{display:flex;gap:.75rem;flex-wrap:wrap}
.btn-row > *{flex:1 1 180px}
.error-msg,.success-msg{
  margin-top:1rem;padding:.95rem 1rem;border-radius:18px;font-size:.92rem
}
.error-msg{background:rgba(202,72,72,.08);border:1px solid rgba(202,72,72,.16);color:#8b3642}
.success-msg{background:rgba(102,164,102,.1);border:1px solid rgba(102,164,102,.18);color:#3f7545}
.live-card{padding:1.2rem}
.live-card-grid{display:grid;gap:1rem}
.live-badge{
  display:inline-flex;align-items:center;gap:.45rem;padding:.45rem .75rem;border-radius:999px;
  background:rgba(199,106,124,.1);color:var(--rose-deep);font-size:.8rem;text-transform:uppercase;letter-spacing:.08em
}
.pulse{
  width:9px;height:9px;border-radius:50%;background:#46b56f;box-shadow:0 0 0 0 rgba(70,181,111,.5);animation:pulse 1.6s infinite
}
@keyframes pulse{
  0%{box-shadow:0 0 0 0 rgba(70,181,111,.45)}
  70%{box-shadow:0 0 0 10px rgba(70,181,111,0)}
  100%{box-shadow:0 0 0 0 rgba(70,181,111,0)}
}
.reading-grid,.results-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1rem}
.issues-list,.history-tags,.look-list,.tips-list,.product-list{display:flex;flex-wrap:wrap;gap:.6rem}
.issue-pill,.look-pill{
  padding:.45rem .8rem;border-radius:999px;background:rgba(199,106,124,.11);border:1px solid rgba(199,106,124,.16);color:var(--rose-deep);font-size:.85rem
}
.result-card{padding:1.2rem}
.result-val{font-size:1.85rem}
.product-list,.tips-list{display:grid;gap:.7rem}
.product-item,.tip-item{
  display:flex;gap:.7rem;padding:.85rem .95rem;border-radius:18px;background:rgba(255,255,255,.74);border:1px solid rgba(199,106,124,.12)
}
.product-dot{
  width:10px;height:10px;border-radius:50%;margin-top:.4rem;flex:0 0 auto;background:linear-gradient(135deg, var(--peach), var(--rose))
}
.style-p{margin-top:.55rem;white-space:pre-wrap;line-height:1.8}
.history-item{
  display:flex;justify-content:space-between;align-items:center;gap:1rem;padding:1rem 0;border-bottom:1px solid rgba(199,106,124,.1)
}
.history-item:last-child{border-bottom:none}
.history-main{display:flex;align-items:center;gap:.9rem}
.history-thumb{
  width:48px;height:48px;border-radius:14px;object-fit:cover;border:1px solid rgba(199,106,124,.14)
}
.footer-note{text-align:center;color:var(--muted);padding:1rem 0 2rem}
@media (max-width:960px){
  .hero,.analyzer-layout{grid-template-columns:1fr}
}
@media (max-width:640px){
  .nav{padding:1rem}
  .nav-links{justify-content:flex-end}
  .nav-logo{font-size:1.5rem}
  .hero,.features,.dash-wrap{padding-left:1rem;padding-right:1rem}
  .preview-image,.preview-video{height:320px}
  .history-item,.history-main{flex-direction:column;align-items:flex-start}
}
`;

const LOOK_LIBRARY = {
  oily: [
    "Soft matte glam with blurred blush",
    "Fresh coral day look with waterproof liner",
    "Golden bronze evening look with shine control",
  ],
  dry: [
    "Radiant skin tint look with cream blush",
    "Rose gold glow look with dewy lips",
    "Soft caramel monochrome look with luminous high points",
  ],
  combination: [
    "Balanced satin base with bright cheeks",
    "Peach nude office look with soft definition",
    "Champagne party look with targeted glow",
  ],
  normal: [
    "Clean girl polish with satin finish",
    "Berry flush date-night look",
    "Warm neutral sculpted glam",
  ],
};

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function averageRegion(data, width, startX, endX, startY, endY) {
  let r = 0;
  let g = 0;
  let b = 0;
  let lumaTotal = 0;
  let samples = 0;
  let varianceAccumulator = 0;
  const lumas = [];

  for (let y = startY; y < endY; y += 2) {
    for (let x = startX; x < endX; x += 2) {
      const index = (y * width + x) * 4;
      const rr = data[index];
      const gg = data[index + 1];
      const bb = data[index + 2];
      const luma = 0.299 * rr + 0.587 * gg + 0.114 * bb;
      r += rr;
      g += gg;
      b += bb;
      lumaTotal += luma;
      lumas.push(luma);
      samples += 1;
    }
  }

  const avgLuma = samples ? lumaTotal / samples : 0;
  for (const luma of lumas) varianceAccumulator += Math.pow(luma - avgLuma, 2);

  return {
    r: samples ? r / samples : 0,
    g: samples ? g / samples : 0,
    b: samples ? b / samples : 0,
    luma: avgLuma,
    variance: samples ? varianceAccumulator / samples : 0,
    texture: Math.sqrt(samples ? varianceAccumulator / samples : 0),
  };
}

function getSampleMetrics(source) {
  const canvas = document.createElement("canvas");
  const size = 180;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas is not available in this browser.");

  const sourceWidth = source.videoWidth || source.naturalWidth || source.width;
  const sourceHeight = source.videoHeight || source.naturalHeight || source.height;
  if (!sourceWidth || !sourceHeight) throw new Error("Image is not ready yet.");

  const crop = Math.min(sourceWidth, sourceHeight);
  const offsetX = Math.max(0, (sourceWidth - crop) / 2);
  const offsetY = Math.max(0, (sourceHeight - crop) / 2);
  ctx.drawImage(source, offsetX, offsetY, crop, crop, 0, 0, size, size);

  const image = ctx.getImageData(0, 0, size, size);
  const { data, width } = image;
  const global = averageRegion(data, width, 0, size, 0, size);
  const forehead = averageRegion(data, width, 42, 138, 18, 60);
  const leftCheek = averageRegion(data, width, 18, 70, 74, 132);
  const rightCheek = averageRegion(data, width, 110, 162, 74, 132);
  const nose = averageRegion(data, width, 70, 110, 58, 126);
  const chin = averageRegion(data, width, 62, 120, 128, 172);
  const underEye = averageRegion(data, width, 44, 136, 58, 84);

  return {
    global,
    forehead,
    leftCheek,
    rightCheek,
    cheeks: {
      luma: (leftCheek.luma + rightCheek.luma) / 2,
      texture: (leftCheek.texture + rightCheek.texture) / 2,
      redness: ((leftCheek.r - leftCheek.g) + (rightCheek.r - rightCheek.g)) / 2,
    },
    nose,
    chin,
    underEye,
    thumbnail: canvas.toDataURL("image/jpeg", 0.82),
  };
}

function inferTone(luma) {
  if (luma >= 176) return "Fair";
  if (luma >= 150) return "Light";
  if (luma >= 126) return "Medium";
  if (luma >= 104) return "Tan";
  return "Deep";
}

function inferSkinType(metrics) {
  const shineDelta = metrics.nose.luma - metrics.cheeks.luma;
  const cheekTexture = metrics.cheeks.texture;

  if (shineDelta > 12 && metrics.forehead.luma > metrics.cheeks.luma + 8) return "Oily";
  if (shineDelta > 6 && cheekTexture > 11 && metrics.cheeks.luma < metrics.nose.luma - 5) return "Combination";
  if (metrics.global.luma < 122 || cheekTexture < 8.6) return "Dry";
  return "Normal";
}

function buildProducts(skinType, issues) {
  const picks = [];
  const lowerType = skinType.toLowerCase();

  if (lowerType === "oily") {
    picks.push({ name: "Niacinamide balancing serum", reason: "Helps refine visible pores and calm excess shine." });
    picks.push({ name: "Gel moisturizer", reason: "Keeps hydration light so the skin feels fresh instead of greasy." });
  } else if (lowerType === "dry") {
    picks.push({ name: "Ceramide moisturizer", reason: "Supports the barrier and reduces tight, flaky patches." });
    picks.push({ name: "Hydrating essence", reason: "Adds water back into the skin before moisturizer." });
  } else if (lowerType === "combination") {
    picks.push({ name: "Barrier gel-cream", reason: "Balances the oily T-zone while keeping drier areas comfortable." });
    picks.push({ name: "Mild foaming cleanser", reason: "Cleans without leaving cheeks stripped." });
  } else {
    picks.push({ name: "Daily antioxidant serum", reason: "Keeps normal skin bright, even, and protected." });
    picks.push({ name: "Light lotion moisturizer", reason: "Maintains bounce without feeling heavy." });
  }

  if (issues.includes("Pimples")) picks.push({ name: "Salicylic acid spot gel", reason: "Helps unclog active breakouts and reduce congestion." });
  if (issues.includes("Scars")) picks.push({ name: "Azelaic acid treatment", reason: "Supports a smoother look and helps post-acne marks fade over time." });
  if (issues.includes("Blackheads")) picks.push({ name: "BHA exfoliant", reason: "Targets pore buildup, especially around the nose and chin." });
  if (issues.includes("Dark Circles")) picks.push({ name: "Caffeine eye serum", reason: "Can help the under-eye area look fresher and less tired." });

  return picks.slice(0, 4);
}

function buildRoutine(skinType, issues) {
  const issueLine = issues.length
    ? `Focus on ${issues.slice(0, 3).join(", ").toLowerCase()} while keeping the routine gentle.`
    : "Keep the routine simple and consistent to maintain balance.";
  return [
    `Morning: Use a gentle cleanser, follow with a serum that suits ${skinType.toLowerCase()} skin, then finish with SPF 30+.`,
    `Evening: Double-cleanse if you wear makeup or sunscreen, then apply one treatment step for your main concern.`,
    `Recovery: Use moisturizer every night and avoid over-exfoliating. ${issueLine}`,
  ].join("\n");
}

function buildImprovementTips(issues) {
  const tips = [];
  if (issues.includes("Pimples")) tips.push("Keep pillowcases and phone screens clean, and avoid picking active pimples to reduce irritation.");
  if (issues.includes("Scars")) tips.push("Use sunscreen daily because UV exposure can make post-acne marks and scars stay visible longer.");
  if (issues.includes("Blackheads")) tips.push("Use a salicylic acid exfoliant two to three times weekly instead of harsh scrubs that can inflame pores.");
  if (issues.includes("Redness")) tips.push("Choose fragrance-free skincare and lukewarm water to avoid triggering extra redness.");
  if (issues.includes("Dryness")) tips.push("Apply moisturizer on slightly damp skin and add a richer barrier cream at night.");
  if (issues.includes("Oiliness")) tips.push("Use lightweight hydration rather than skipping moisturizer, because dehydrated skin can overproduce oil.");
  if (issues.includes("Uneven Tone")) tips.push("Vitamin C in the morning and regular sunscreen use can help the complexion look more even over time.");
  if (issues.includes("Dark Circles")) tips.push("Prioritize sleep, hydration, and a chilled eye serum to soften the tired under-eye look.");

  return tips.length ? tips : ["Maintain a simple cleanse, treat, moisturize, and SPF routine for steady visible improvement."];
}

function buildLooks(skinType, skinTone, issues) {
  const key = skinType.toLowerCase();
  const baseLooks = LOOK_LIBRARY[key] || LOOK_LIBRARY.normal;
  const concernHint = issues.includes("Redness")
    ? "Use neutralizing green-tinted primer only where needed."
    : issues.includes("Pimples")
      ? "Choose thin layers and spot-conceal instead of heavy full-face coverage."
      : "Keep the base breathable so the skin still looks like skin.";

  return baseLooks.map((title, index) => ({
    title,
    description: `${title} works beautifully on ${skinTone.toLowerCase()} tones. ${concernHint} ${index === 0 ? "Add soft blush high on the cheeks for lift." : index === 1 ? "Use lip color to bring warmth and freshness." : "Keep the eyes softly defined for balance."}`,
  }));
}

function buildBridalLook(skinTone, issues) {
  const finish = issues.includes("Oiliness") ? "a soft matte, long-wear complexion" : "a radiant satin complexion";
  const correction = issues.includes("Pimples") || issues.includes("Scars")
    ? "Use pinpoint concealing only on texture so the bridal base stays smooth in photos."
    : "Use a thin, glowing base so the makeup still feels elegant up close.";

  return `Bridal look: Start with ${finish}, softly sculpt the eyes in champagne and rose-brown tones, then add defined lashes and a lip shade one step deeper than your natural color. ${correction} Finish with setting spray and a subtle highlight only on the high points for camera-friendly glow.`;
}

function buildStyleTips(skinType, skinTone, issues) {
  const textureNote = issues.includes("Pimples") || issues.includes("Scars")
    ? "Keep complexion products thin and strategic so texture does not get over-emphasized."
    : "A flexible skin tint or medium satin base will keep the look polished without feeling heavy.";
  return `Your ${skinType.toLowerCase()} profile suits layered makeup that keeps the skin looking balanced and intentional. On ${skinTone.toLowerCase()} skin, peach, rose, bronze, and warm neutral tones will read fresh and flattering. ${textureNote} For everyday styling, choose one feature to emphasize at a time, like softly defined eyes or a stronger lip, so the final look stays modern and clean.`;
}

function analyzeMetrics(metrics) {
  const skinType = inferSkinType(metrics);
  const skinTone = inferTone(metrics.global.luma);
  const issues = [];
  const rednessDelta = (metrics.global.r - metrics.global.g) / 255;
  const unevenCheeks = Math.abs(metrics.leftCheek.luma - metrics.rightCheek.luma);
  const underEyeDelta = metrics.cheeks.luma - metrics.underEye.luma;
  const shineDelta = metrics.nose.luma - metrics.cheeks.luma;
  const textureLevel = (metrics.cheeks.texture + metrics.nose.texture + metrics.chin.texture) / 3;

  if (rednessDelta > 0.055) issues.push("Redness");
  if (underEyeDelta > 14) issues.push("Dark Circles");
  if (shineDelta > 10) issues.push("Oiliness");
  if (metrics.global.luma < 120 || metrics.cheeks.texture < 8.4) issues.push("Dryness");
  if (textureLevel > 14.5 && rednessDelta > 0.045) issues.push("Pimples");
  if (metrics.nose.texture > 17) issues.push("Blackheads");
  if (textureLevel > 16.4 && !issues.includes("Pimples")) issues.push("Scars");
  if (unevenCheeks > 10 || Math.sqrt(metrics.global.variance) > 18) issues.push("Uneven Tone");

  const uniqueIssues = [...new Set(issues)].slice(0, 5);
  const products = buildProducts(skinType, uniqueIssues);
  const routine = buildRoutine(skinType, uniqueIssues);
  const styleTips = buildStyleTips(skinType, skinTone, uniqueIssues);
  const suggestedLooks = buildLooks(skinType, skinTone, uniqueIssues);
  const bridalLook = buildBridalLook(skinTone, uniqueIssues);
  const improvementTips = buildImprovementTips(uniqueIssues);
  const confidence = clamp(74 + Math.round((metrics.global.luma / 255) * 10 - Math.sqrt(metrics.global.variance) / 3), 62, 92);

  return {
    skinType,
    skinTone,
    issues: uniqueIssues,
    products,
    styleTips,
    routine,
    suggestedLooks,
    bridalLook,
    improvementTips,
    confidenceNote: `Live estimate confidence ${confidence}% based on lighting balance and visible facial detail.`,
    liveReadings: {
      brightness: Math.round(metrics.global.luma),
      hydrationSignal: Math.round(clamp(100 - metrics.cheeks.texture * 4.4, 28, 91)),
      oilSignal: Math.round(clamp(45 + (metrics.nose.luma - metrics.cheeks.luma) * 3.4, 18, 95)),
      textureSignal: Math.round(clamp(textureLevel * 4.6, 15, 92)),
    },
  };
}

function createImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Unable to read image."));
    img.src = src;
  });
}

function resultFromSource(source, srcOverride) {
  const metrics = getSampleMetrics(source);
  return {
    ...analyzeMetrics(metrics),
    imageThumb: (srcOverride || metrics.thumbnail).split(",")[1],
  };
}

export default function App() {
  useEffect(() => {
    document.title = "Beauty Plus";
  }, []);

  return (
    <AuthProvider>
      <style>{STYLE}</style>
      <div className="bg-mesh" />
      <div className="page">
        <AppRouter />
      </div>
    </AuthProvider>
  );
}

function AppRouter() {
  const { user, loading } = useAuth();
  const [page, setPage] = useState("home");

  useEffect(() => {
    if (user && page === "home") setPage("dashboard");
  }, [page, user]);

  if (loading) {
    return (
      <div className="page-loading">
        <div className="live-badge">
          <span className="pulse" />
          Loading Beauty Plus
        </div>
      </div>
    );
  }

  return (
    <>
      <Nav page={page} setPage={setPage} />
      {page === "home" && <HomePage setPage={setPage} />}
      {page === "login" && <LoginPage setPage={setPage} />}
      {page === "register" && <RegisterPage setPage={setPage} />}
      {page === "dashboard" && (user ? <Dashboard /> : <LoginPage setPage={setPage} />)}
    </>
  );
}

function Nav({ page, setPage }) {
  const { user, logout } = useAuth();

  return (
    <nav className="nav">
      <button className="nav-logo" onClick={() => setPage(user ? "dashboard" : "home")}>
        Beauty Plus
      </button>
      <div className="nav-links">
        {!user && (
          <button className={`nav-btn${page === "home" ? " active" : ""}`} onClick={() => setPage("home")}>
            Home
          </button>
        )}
        {user && (
          <button className={`nav-btn${page === "dashboard" ? " active" : ""}`} onClick={() => setPage("dashboard")}>
            Dashboard
          </button>
        )}
        {!user && (
          <button className={`nav-btn${page === "login" ? " active" : ""}`} onClick={() => setPage("login")}>
            Sign In
          </button>
        )}
        {!user ? (
          <button className="nav-cta" onClick={() => setPage("register")}>
            Start Scan
          </button>
        ) : (
          <>
            <div className="nav-avatar" title={user.name}>
              {user.avatar || user.name?.[0] || "B"}
            </div>
            <button className="nav-cta" onClick={() => { logout(); setPage("home"); }}>
              Sign Out
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

function HomePage({ setPage }) {
  const { user } = useAuth();

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="hero-badge">Real-time skin profile and beauty direction</div>
          <h1 className="hero-title">
            Beauty Plus
            <br />
            <em>sees the details.</em>
          </h1>
          <p className="hero-sub">
            Open your camera or upload a face photo to get a live skin type estimate, visible concern detection,
            look suggestions, bridal look guidance, and improvement tips for pimples, scars, blackheads, dryness,
            and uneven tone.
          </p>
          <div className="hero-actions">
            <button className="btn-primary" onClick={() => setPage(user ? "dashboard" : "register")}>
              Open Beauty Plus
            </button>
            {!user && (
              <button className="btn-secondary" onClick={() => setPage("login")}>
                Sign In
              </button>
            )}
          </div>
        </div>

        <div className="hero-panel">
          <div className="hero-stack">
            <div className="hero-metric">
              <h3>Live Camera Scan</h3>
              <p>Runs inside the app so the analyzer opens immediately and keeps updating skin type while the camera is active.</p>
            </div>
            <div className="hero-metric">
              <h3>Beauty Suggestions</h3>
              <p>Gives everyday makeup ideas, special-event styling, and a dedicated bridal look based on the current scan.</p>
            </div>
            <div className="hero-metric">
              <h3>Improvement Guidance</h3>
              <p>Highlights visible concerns like pimples, scars, blackheads, dark circles, and suggests how to improve them gradually.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="features">
        {[
          { title: "Skin Type That Updates", desc: "The live reading keeps refreshing from the camera feed so oily, dry, combination, and normal cues are visible in real time." },
          { title: "Camera + Upload", desc: "You can use your front camera for a live scan or upload a photo if that is easier." },
          { title: "Looks That Match", desc: "Each scan includes flattering looks, event-ready ideas, and a bridal finish suggestion." },
          { title: "Track Progress", desc: "Saved scans stay in your account so you can compare concerns and routines over time." },
        ].map((feature) => (
          <div className="feature-card" key={feature.title}>
            <div className="icon-pill">BP</div>
            <div className="feature-title">{feature.title}</div>
            <div className="feature-desc">{feature.desc}</div>
          </div>
        ))}
      </section>
    </>
  );
}

function LoginPage({ setPage }) {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    setError("");
    setLoading(true);
    try {
      await login(form.email, form.password);
      setPage("dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2 className="auth-title">Welcome to Beauty Plus</h2>
        <p className="auth-sub">Sign in to open your camera analyzer, saved scans, and personalized beauty suggestions.</p>
        <div className="auth-form">
          <div className="input-wrap">
            <label className="input-label">Email</label>
            <input
              className="input-field"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && handle()}
            />
          </div>
          <div className="input-wrap">
            <label className="input-label">Password</label>
            <input
              className="input-field"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && handle()}
            />
          </div>
          {error && <div className="error-msg">{error}</div>}
          <button className="btn-primary" onClick={handle} disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
          <button className="btn-secondary" onClick={() => setPage("register")}>
            Create Account
          </button>
        </div>
        <p className="auth-switch">
          Need an account? <span onClick={() => setPage("register")}>Register here</span>
        </p>
      </div>
    </div>
  );
}

function RegisterPage({ setPage }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    setError("");
    if (!form.name || !form.email || !form.password) return setError("Please fill all fields.");
    if (form.password.length < 6) return setError("Password must be at least 6 characters.");
    if (form.password !== form.confirm) return setError("Passwords do not match.");

    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      setPage("dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2 className="auth-title">Create your Beauty Plus account</h2>
        <p className="auth-sub">Save camera scans, routines, bridal ideas, and skin progress in one place.</p>
        <div className="auth-form">
          {[
            ["Full Name", "name", "text"],
            ["Email", "email", "email"],
            ["Password", "password", "password"],
            ["Confirm Password", "confirm", "password"],
          ].map(([label, key, type]) => (
            <div className="input-wrap" key={key}>
              <label className="input-label">{label}</label>
              <input
                className="input-field"
                type={type}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                onKeyDown={(e) => e.key === "Enter" && handle()}
              />
            </div>
          ))}
          {error && <div className="error-msg">{error}</div>}
          <button className="btn-primary" onClick={handle} disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </div>
        <p className="auth-switch">
          Already registered? <span onClick={() => setPage("login")}>Sign in</span>
        </p>
      </div>
    </div>
  );
}

function Dashboard() {
  const { user, token } = useAuth();
  const [tab, setTab] = useState("analyze");
  const [stats, setStats] = useState(null);

  const refreshStats = useCallback(() => {
    api.getStats(token).then(setStats).catch(() => {});
  }, [token]);

  useEffect(() => {
    refreshStats();
  }, [refreshStats]);

  return (
    <div className="dash-wrap">
      <div className="dash-header">
        <div>
          <div className="dash-greeting">
            Hello, <span>{user.name}</span>
          </div>
          <div className="dash-sub">Your Beauty Plus dashboard now includes live camera analysis and personalized look recommendations.</div>
        </div>
      </div>

      <div className="dash-grid">
        <div className="stat-card">
          <div className="stat-label">Total Scans</div>
          <div className="stat-val">{stats?.total ?? "-"}</div>
          <div className="helper-copy">Saved Beauty Plus analyses</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Most Common Skin Type</div>
          <div className="stat-val">{stats?.mostCommonSkinType || "-"}</div>
          <div className="helper-copy">Your most repeated live result</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Last Scan</div>
          <div className="stat-val" style={{ fontSize: "1.2rem" }}>
            {stats?.latest ? new Date(stats.latest.createdAt).toLocaleDateString() : "No scan yet"}
          </div>
          <div className="helper-copy">{stats?.latest?.skinType ? `${stats.latest.skinType} skin` : "Start a camera scan"}</div>
        </div>
      </div>

      <div className="tabs">
        {[
          ["analyze", "New Analysis"],
          ["history", "History"],
          ["profile", "Profile"],
        ].map(([id, label]) => (
          <button key={id} className={`tab-btn${tab === id ? " active" : ""}`} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>

      {tab === "analyze" && <AnalyzerTab token={token} onSaved={refreshStats} />}
      {tab === "history" && <HistoryTab token={token} onDelete={refreshStats} />}
      {tab === "profile" && <ProfileTab />}

      <div className="footer-note">Beauty Plus helps estimate visible skin patterns from your image. It is a beauty guidance tool, not a medical diagnosis.</div>
    </div>
  );
}

function AnalyzerTab({ token, onSaved }) {
  const [mode, setMode] = useState("camera");
  const [drag, setDrag] = useState(false);
  const [imgSrc, setImgSrc] = useState(null);
  const [liveResult, setLiveResult] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);

  const stopLoop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const stopCamera = useCallback(() => {
    stopLoop();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraReady(false);
  }, [stopLoop]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const startCamera = useCallback(async () => {
    setError("");
    setCameraLoading(true);
    setSaved(false);

    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) return;
      video.srcObject = stream;
      await video.play();
      setCameraReady(true);

      intervalRef.current = window.setInterval(() => {
        try {
          if (video.videoWidth > 0 && video.videoHeight > 0) {
            setLiveResult(resultFromSource(video));
          }
        } catch {
          // Ignore transient live-frame errors while camera warms up.
        }
      }, 1200);
    } catch (err) {
      setError("Camera could not be opened. Please allow camera access or use photo upload.");
    } finally {
      setCameraLoading(false);
    }
  }, [stopCamera]);

  useEffect(() => {
    if (mode === "camera") startCamera();
    if (mode !== "camera") stopCamera();
  }, [mode, startCamera, stopCamera]);

  const clearAll = () => {
    setImgSrc(null);
    setResult(null);
    setLiveResult(null);
    setSaved(false);
    setError("");
    if (mode === "camera") startCamera();
  };

  const saveResult = async (nextResult) => {
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      await api.saveAnalysis(nextResult, token);
      setResult(nextResult);
      setSaved(true);
      onSaved();
    } catch (err) {
      setError(err.message || "Could not save analysis.");
    } finally {
      setSaving(false);
    }
  };

  const captureFromCamera = async () => {
    try {
      const video = videoRef.current;
      if (!video || !video.videoWidth) throw new Error("Camera is not ready yet.");

      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
      setImgSrc(dataUrl);

      const finalResult = resultFromSource(video, dataUrl);
      await saveResult(finalResult);
    } catch (err) {
      setError(err.message || "Could not capture camera frame.");
    }
  };

  const analyzeUploadedSource = async (src) => {
    try {
      const image = await createImageElement(src);
      const finalResult = resultFromSource(image, src);
      setResult(finalResult);
      setLiveResult(finalResult);
      await saveResult(finalResult);
    } catch (err) {
      setError(err.message || "Could not analyze this image.");
    }
  };

  const loadFile = async (file) => {
    if (!file) return;
    setError("");
    setSaved(false);

    const reader = new FileReader();
    reader.onload = async (event) => {
      const src = event.target?.result;
      if (!src) return;
      setImgSrc(src);
      await analyzeUploadedSource(src);
    };
    reader.readAsDataURL(file);
  };

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();
      setDrag(false);
      loadFile(event.dataTransfer.files?.[0]);
    },
    [],
  );

  const activeReading = useMemo(() => result || liveResult, [result, liveResult]);

  return (
    <div className="section-card">
      <div className="section-title">Beauty Plus analyzer</div>
      <div className="section-sub">Use the camera for a live skin type reading or upload a portrait for an instant saved analysis.</div>

      <div className="mode-switch">
        <button className={`mode-btn${mode === "camera" ? " active" : ""}`} onClick={() => setMode("camera")}>
          Camera
        </button>
        <button className={`mode-btn${mode === "upload" ? " active" : ""}`} onClick={() => setMode("upload")}>
          Upload
        </button>
      </div>

      <div className="analyzer-layout">
        <div className="media-preview">
          {mode === "camera" ? (
            <div className="preview-frame">
              <video ref={videoRef} className="preview-video" autoPlay muted playsInline />
              <div className="preview-overlay">
                <div className="overlay-chip">{cameraReady ? "Live camera ready" : cameraLoading ? "Opening camera..." : "Camera paused"}</div>
                <div className="overlay-chip">{activeReading?.skinType ? `Skin type: ${activeReading.skinType}` : "Waiting for face detail"}</div>
              </div>
            </div>
          ) : imgSrc ? (
            <div className="preview-frame">
              <img src={imgSrc} alt="Uploaded preview" className="preview-image" />
              <div className="preview-overlay">
                <div className="overlay-chip">Uploaded image</div>
                <div className="overlay-chip">{result?.skinType ? `${result.skinType} estimate saved` : "Analyzing..."}</div>
              </div>
            </div>
          ) : (
            <div
              className={`upload-zone${drag ? " drag" : ""}`}
              onDragOver={(event) => {
                event.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={onDrop}
            >
              <input type="file" accept="image/*" onChange={(e) => loadFile(e.target.files?.[0])} />
              <div>
                <div className="feature-title">Drop a photo here or click to browse</div>
                <div className="helper-copy">Use a clear front-facing portrait for the strongest Beauty Plus estimate.</div>
              </div>
            </div>
          )}

          <div className="btn-row">
            {mode === "camera" ? (
              <>
                <button className="analyze-btn" onClick={captureFromCamera} disabled={!cameraReady || saving}>
                  {saving ? "Saving scan..." : "Capture and Save Scan"}
                </button>
                <button className="clear-btn" onClick={startCamera} disabled={cameraLoading}>
                  Refresh Camera
                </button>
              </>
            ) : (
              <>
                <label className="btn-secondary" style={{ display: "grid", placeItems: "center" }}>
                  Upload New Photo
                  <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => loadFile(e.target.files?.[0])} />
                </label>
                <button className="clear-btn" onClick={clearAll}>
                  Clear
                </button>
              </>
            )}
          </div>

          {error && <div className="error-msg">{error}</div>}
          {saved && <div className="success-msg">Analysis saved successfully to your Beauty Plus history.</div>}
        </div>

        <div className="live-card">
          <div className="live-card-grid">
            <div>
              <div className="live-badge">
                <span className={mode === "camera" && cameraReady ? "pulse" : ""} />
                Real-time skin reading
              </div>
            </div>

            {activeReading ? (
              <>
                <div className="reading-grid">
                  <div className="result-card">
                    <div className="result-tag">Skin Type</div>
                    <div className="result-val">{activeReading.skinType}</div>
                    <div className="result-body">Tone: {activeReading.skinTone}</div>
                  </div>
                  <div className="result-card">
                    <div className="result-tag">Signals</div>
                    <div className="result-body">Brightness {activeReading.liveReadings?.brightness}</div>
                    <div className="result-body">Hydration {activeReading.liveReadings?.hydrationSignal}%</div>
                    <div className="result-body">Oil {activeReading.liveReadings?.oilSignal}%</div>
                  </div>
                </div>
                <div className="result-card">
                  <div className="result-tag">Visible Concerns</div>
                  {activeReading.issues?.length ? (
                    <div className="issues-list">
                      {activeReading.issues.map((issue) => (
                        <span key={issue} className="issue-pill">
                          {issue}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="result-body">No major concern is standing out strongly in this frame.</div>
                  )}
                  <div className="style-p">{activeReading.confidenceNote}</div>
                </div>
              </>
            ) : (
              <div className="result-card">
                <div className="result-tag">Waiting</div>
                <div className="result-body">Open the camera or upload a portrait to start the Beauty Plus reading.</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {result && <AnalysisResult result={result} />}
    </div>
  );
}

function AnalysisResult({ result }) {
  return (
    <div style={{ marginTop: "1.5rem" }}>
      <div className="section-title" style={{ fontSize: "1.6rem", marginBottom: ".8rem" }}>
        Your Beauty Plus results
      </div>

      <div className="results-grid">
        <div className="result-card">
          <div className="result-tag">Skin Profile</div>
          <div className="result-val">{result.skinType}</div>
          <div className="result-body">Tone: {result.skinTone}</div>
          <div className="style-p">{result.confidenceNote}</div>
        </div>
        <div className="result-card">
          <div className="result-tag">Detected Concerns</div>
          {result.issues?.length ? (
            <div className="issues-list">
              {result.issues.map((issue) => (
                <span className="issue-pill" key={issue}>
                  {issue}
                </span>
              ))}
            </div>
          ) : (
            <div className="result-body">No major visible concern stands out in this image.</div>
          )}
        </div>
      </div>

      <div className="result-card" style={{ marginTop: "1rem" }}>
        <div className="result-tag">Suggested Looks</div>
        <div className="product-list">
          {result.suggestedLooks?.map((look) => (
            <div className="product-item" key={look.title}>
              <div className="product-dot" />
              <div>
                <strong>{look.title}</strong>
                <div className="result-body">{look.description}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="result-card" style={{ marginTop: "1rem" }}>
        <div className="result-tag">Bridal Look</div>
        <p className="style-p">{result.bridalLook}</p>
      </div>

      <div className="result-card" style={{ marginTop: "1rem" }}>
        <div className="result-tag">Product Suggestions</div>
        <div className="product-list">
          {result.products?.map((product) => (
            <div className="product-item" key={product.name}>
              <div className="product-dot" />
              <div>
                <strong>{product.name}</strong>
                <div className="result-body">{product.reason}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="result-card" style={{ marginTop: "1rem" }}>
        <div className="result-tag">Style and Makeup Guidance</div>
        <p className="style-p">{result.styleTips}</p>
      </div>

      <div className="result-card" style={{ marginTop: "1rem" }}>
        <div className="result-tag">Improvement Tips</div>
        <div className="tips-list">
          {result.improvementTips?.map((tip, index) => (
            <div className="tip-item" key={`${index}-${tip}`}>
              <div className="product-dot" />
              <div>{tip}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="result-card" style={{ marginTop: "1rem" }}>
        <div className="result-tag">Routine</div>
        <p className="style-p">{result.routine}</p>
      </div>
    </div>
  );
}

function HistoryTab({ token, onDelete }) {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    api
      .getAnalyses(token)
      .then((data) => setAnalyses(data.analyses))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const del = async (id) => {
    await api.deleteAnalysis(id, token).catch(() => {});
    setAnalyses((current) => current.filter((entry) => entry._id !== id));
    if (expanded === id) setExpanded(null);
    onDelete();
  };

  if (loading) {
    return (
      <div className="section-card">
        <div className="history-empty">Loading saved Beauty Plus scans...</div>
      </div>
    );
  }

  return (
    <div className="section-card">
      <div className="section-title">History</div>
      <div className="section-sub">{analyses.length} saved analyses</div>

      {!analyses.length ? (
        <div className="history-empty">No saved analysis yet. Use the Beauty Plus camera scan to create your first one.</div>
      ) : (
        analyses.map((analysis) => (
          <div key={analysis._id}>
            <div className="history-item">
              <div className="history-main">
                {analysis.imageThumb ? (
                  <img src={`data:image/jpeg;base64,${analysis.imageThumb}`} alt="" className="history-thumb" />
                ) : (
                  <div className="history-thumb" />
                )}
                <div>
                  <div style={{ fontWeight: 700 }}>{analysis.skinType} skin</div>
                  <div className="history-date">
                    {analysis.skinTone} tone and {analysis.issues?.length ? analysis.issues.join(", ") : "no major concerns"}
                  </div>
                  <div className="history-date">{new Date(analysis.createdAt).toLocaleString()}</div>
                </div>
              </div>
              <div className="btn-row" style={{ marginTop: 0, width: "auto" }}>
                <button className="clear-btn" style={{ flex: "0 0 auto" }} onClick={() => setExpanded(expanded === analysis._id ? null : analysis._id)}>
                  {expanded === analysis._id ? "Hide" : "View"}
                </button>
                <button className="clear-btn" style={{ flex: "0 0 auto" }} onClick={() => del(analysis._id)}>
                  Delete
                </button>
              </div>
            </div>
            {expanded === analysis._id && <AnalysisResult result={analysis} />}
          </div>
        ))
      )}
    </div>
  );
}

function ProfileTab() {
  const { user, token, logout } = useAuth();
  const [name, setName] = useState(user.name);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const save = async () => {
    setSaving(true);
    setMessage("");
    try {
      await api.req("PUT", "/auth/profile", { name }, token);
      setMessage("Profile updated.");
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="section-card" style={{ maxWidth: "520px" }}>
      <div className="section-title">Profile</div>
      <div style={{ marginTop: "1.25rem", display: "grid", gap: "1rem" }}>
        <div className="nav-avatar" style={{ width: "74px", height: "74px", fontSize: "1.6rem" }}>
          {name?.[0]?.toUpperCase() || "B"}
        </div>
        <div className="input-wrap">
          <label className="input-label">Full Name</label>
          <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="input-wrap">
          <label className="input-label">Email</label>
          <input className="input-field" value={user.email} disabled />
        </div>
        <div className="input-wrap">
          <label className="input-label">Member Since</label>
          <input className="input-field" value={user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "-"} disabled />
        </div>
        {message && <div className={message.startsWith("Error") ? "error-msg" : "success-msg"}>{message}</div>}
        <button className="btn-primary" onClick={save} disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </button>
        <button className="btn-secondary" onClick={logout}>
          Sign Out
        </button>
      </div>
    </div>
  );
}
