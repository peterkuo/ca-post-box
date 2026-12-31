'use strict';

const el = id => document.getElementById(id);
const STORAGE_LANG = 'ca-post-box.language';
const STORAGE_STATE = 'ca-post-box.parcel.v1';
const PRESETS = {
  presetMug: { l: '14', w: '11', h: '11', kg: '0.6' },
  presetHoodie: { l: '36', w: '26', h: '11', kg: '0.9' },
  presetBook: { l: '28', w: '21', h: '6', kg: '4.1' }
};
const DEFAULT_INPUTS = { l: '28', w: '20', h: '7', kg: '2.4' };

const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const toastUndo = el('toastUndo');
const lenInput = el('lenInput');
const widInput = el('widInput');
const heiInput = el('heiInput');
const wtInput = el('wtInput');

let toastTimer = 0;
let undoSnapshot = null;
let userEdited = false;

window.__caPostDirty = () => userEdited;

function showToast(message, durationMs = 1800, onUndo = null) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (toastUndo) {
    undoSnapshot = typeof onUndo === 'function' ? onUndo : null;
    toastUndo.hidden = !undoSnapshot;
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    hideToast();
  }, durationMs);
}

function hideToast() {
  clearTimeout(toastTimer);
  undoSnapshot = null;
  if (toastUndo) toastUndo.hidden = true;
  if (!toast) return;
  toast.classList.remove('show');
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

window.addEventListener('error', () => {
  showToast('Unexpected error — reload or clear inputs if needed.', 3500);
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error — reload or clear inputs if needed.', 3500);
});

function formatTemplate(str, vars = {}) {
  return String(str ?? '').replace(/\{([^{}\s]+)\}/g, (_, k) => (k in vars ? String(vars[k]) : ''));
}

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function fmtNum(val, decimals = 2) {
  if (!Number.isFinite(val)) return '—';
  const fixed = Number(val.toFixed(decimals));
  return String(fixed);
}

function readHashInputs() {
  const hash = location.hash.startsWith('#') ? location.hash.slice(1) : '';
  if (!hash) return null;
  const params = new URLSearchParams(hash);
  const l = params.get('l');
  const w = params.get('w');
  const h = params.get('h');
  const kg = params.get('kg');
  if (l === null && w === null && h === null && kg === null) return null;
  const sanitize = raw => {
    if (raw === null) return '';
    const num = Number(raw);
    return Number.isFinite(num) && num >= 0 && num <= 10000 ? String(num) : '';
  };
  return { l: sanitize(l), w: sanitize(w), h: sanitize(h), kg: sanitize(kg) };
}

function loadSavedInputs() {
  const fromHash = readHashInputs();
  if (fromHash) return fromHash;
  try {
    const raw = localStorage.getItem(STORAGE_STATE);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.schemaVersion === 1 && typeof parsed.l === 'string' &&
          typeof parsed.w === 'string' && typeof parsed.h === 'string' && typeof parsed.kg === 'string') {
        return { l: parsed.l, w: parsed.w, h: parsed.h, kg: parsed.kg };
      }
    }
  } catch {
    // Ignore corrupt or blocked storage and fall back to starter example.
  }
  return { ...DEFAULT_INPUTS };
}

function saveInputs() {
  const payload = {
    schemaVersion: 1,
    l: lenInput.value,
    w: widInput.value,
    h: heiInput.value,
    kg: wtInput.value
  };
  try {
    localStorage.setItem(STORAGE_STATE, JSON.stringify(payload));
  } catch {}
}

function applyInputs(vals) {
  lenInput.value = vals.l ?? '';
  widInput.value = vals.w ?? '';
  heiInput.value = vals.h ?? '';
  wtInput.value = vals.kg ?? '';
}

function renderImperial(t, res) {
  const node = el('imperialReadout');
  if (!res.ready) {
    node.textContent = t.imperialPrompt;
    return;
  }
  const toIn = cm => (cm / 2.54).toFixed(1);
  if (res.hasWeight) {
    node.textContent = formatTemplate(t.imperialSummary, {
      lenIn: toIn(res.length),
      widIn: toIn(res.width),
      heiIn: toIn(res.height),
      wtLb: (res.weight * 2.20462).toFixed(1)
    });
  } else {
    node.textContent = formatTemplate(t.imperialDimsOnly, {
      lenIn: toIn(res.length),
      widIn: toIn(res.width),
      heiIn: toIn(res.height)
    });
  }
}

function renderBoxes(t, res) {
  const list = el('boxList');
  list.replaceChildren();
  for (const box of res.boxes) {
    const li = document.createElement('li');
    li.className = 'box-row';
    if (box.isBest) li.classList.add('is-best');
    else if (res.ready && !box.fits) li.classList.add('is-unfit');

    const code = document.createElement('span');
    code.className = 'box-code';
    code.dir = 'ltr';
    code.textContent = box.code;

    const info = document.createElement('div');
    info.className = 'box-info';

    const nameLine = document.createElement('div');
    nameLine.className = 'box-name-line';
    const strong = document.createElement('strong');
    strong.textContent = t['boxName_' + box.id];
    const dims = document.createElement('span');
    dims.className = 'box-dims';
    dims.dir = 'ltr';
    dims.textContent = `${box.dims[0]} × ${box.dims[1]} × ${box.dims[2]} cm`;
    nameLine.append(strong, dims);

    const sub = document.createElement('span');
    sub.className = 'box-sub';
    const priceText = formatTemplate(t.boxPriceLine, {
      price: box.refPriceCad.toFixed(2),
      maxKg: box.maxWeightKg
    });
    const dropoffText = t['dropoff_' + box.dropoff];
    sub.textContent = `${priceText} · ${dropoffText}`;
    info.append(nameLine, sub);

    const badge = document.createElement('span');
    badge.className = 'box-badge';
    if (!res.ready) {
      badge.textContent = t.statusDash;
    } else if (box.isBest) {
      badge.textContent = box.tightFit ? t.statusTight : t.statusBest;
      if (box.tightFit) badge.classList.add('is-tight');
    } else if (box.fits) {
      badge.textContent = box.tightFit ? t.statusTight : t.statusFits;
      if (box.tightFit) badge.classList.add('is-tight');
    } else if (box.fitsDims && !box.fitsWeight) {
      badge.textContent = t.statusOverWt;
    } else {
      badge.textContent = t.statusTooBig;
    }

    li.append(code, info, badge);
    list.append(li);
  }
}

function buildVerdictSummaryText(t, res) {
  if (!res.ready) return t.verdictTitleEmpty;
  if (res.bestBox) {
    const box = res.boxes.find(b => b.id === res.bestBox);
    return `${t['boxName_' + box.id]} (${box.code}, ~$${box.refPriceCad.toFixed(2)} CAD)`;
  }
  if (res.overFlatWeight && res.dimensionFitBox) return t.verdictTitleOverWt;
  return t.verdictTitleTooBig;
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateParcel(lenInput.value, widInput.value, heiInput.value, wtInput.value);

  renderImperial(t, res);

  const hero = el('verdictBanner');
  const tag = el('verdictTag');
  const title = el('verdictTitle');
  const detail = el('verdictDetail');
  const compNote = el('comparisonNote');
  const oversize = el('oversizeNote');

  if (res.invalid) {
    hero.dataset.state = 'warn';
    tag.textContent = t.verdictTagInvalid;
    title.textContent = t.verdictTitleInvalid;
    detail.textContent = t.verdictDetailInvalid;
  } else if (!res.ready) {
    hero.dataset.state = 'neutral';
    tag.textContent = t.verdictTagEmpty;
    title.textContent = t.verdictTitleEmpty;
    detail.textContent = t.verdictDetailEmpty;
  } else if (res.bestBox) {
    const box = res.boxes.find(b => b.id === res.bestBox);
    hero.dataset.state = box.tightFit ? 'warn' : 'fit';
    tag.textContent = t.verdictTagFit;
    title.textContent = formatTemplate(t.verdictTitleFit, {
      boxName: t['boxName_' + box.id],
      boxCode: box.code
    });
    detail.textContent = res.hasWeight
      ? formatTemplate(t.verdictDetailFit, {
          clearance: fmtNum(box.minClearanceCm, 1),
          price: box.refPriceCad.toFixed(2)
        })
      : formatTemplate(t.verdictDetailFitNoWt, {
          price: box.refPriceCad.toFixed(2)
        });
  } else if (res.overFlatWeight && res.dimensionFitBox) {
    const box = res.boxes.find(b => b.id === res.dimensionFitBox);
    hero.dataset.state = 'warn';
    tag.textContent = t.verdictTagOverWt;
    title.textContent = t.verdictTitleOverWt;
    detail.textContent = formatTemplate(t.verdictDetailOverWt, {
      boxCode: box.code,
      weight: fmtNum(res.weight, 2)
    });
  } else {
    hero.dataset.state = 'warn';
    tag.textContent = t.verdictTagTooBig;
    title.textContent = t.verdictTitleTooBig;
    detail.textContent = t.verdictDetailTooBig;
  }

  el('metricActual').textContent = res.ready && res.hasWeight ? `${fmtNum(res.weight, 2)} kg` : t.metricEmpty;
  el('metricRegVol').textContent = res.ready ? `${fmtNum(res.regularVolKg, 2)} kg` : t.metricEmpty;
  el('metricRegBill').textContent = res.ready ? `${fmtNum(res.regularBillableKg, 1)} kg` : t.metricEmpty;
  el('metricExpBill').textContent = res.ready ? `${fmtNum(res.expeditedBillableKg, 1)} kg` : t.metricEmpty;

  if (!res.ready) {
    compNote.textContent = t.verdictDetailEmpty;
  } else if (!res.hasWeight) {
    compNote.textContent = formatTemplate(t.noteNeedWeight, {
      regVol: fmtNum(res.regularVolKg, 2),
      expVol: fmtNum(res.expeditedVolKg, 2)
    });
  } else if (res.bestBox) {
    const box = res.boxes.find(b => b.id === res.bestBox);
    if (res.volumetricPenaltyKg > 0.01) {
      compNote.textContent = formatTemplate(t.noteCubingPenalty, {
        diff: fmtNum(res.volumetricPenaltyKg, 1),
        regBill: fmtNum(res.regularBillableKg, 1),
        actual: fmtNum(res.weight, 2)
      });
    } else if (res.weight >= 1.5) {
      compNote.textContent = formatTemplate(t.noteHeavyFit, {
        actual: fmtNum(res.weight, 2),
        price: box.refPriceCad.toFixed(2)
      });
    } else {
      compNote.textContent = formatTemplate(t.noteLightParcel, {
        regBill: fmtNum(res.regularBillableKg, 1),
        price: box.refPriceCad.toFixed(2),
        boxCode: box.code
      });
    }
  } else {
    compNote.textContent = formatTemplate(t.noteNoFlatRate, {
      regBill: fmtNum(res.regularBillableKg, 1),
      vol: Math.round(res.volumeCm3),
      expBill: fmtNum(res.expeditedBillableKg, 1)
    });
  }

  if (res.ready && res.oversizeWarning) {
    oversize.hidden = false;
    oversize.textContent = t.noteOversize;
  } else {
    oversize.hidden = true;
    oversize.textContent = '';
  }

  renderBoxes(t, res);
  el('share').disabled = !res.ready;
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(STORAGE_LANG)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.title = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (key in t) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'ca-post-box', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(STORAGE_LANG, choice);
    else localStorage.removeItem(STORAGE_LANG);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => {
  if (!choice) translate();
});

el('help').onclick = () => dialog.showModal();

for (const [btnId, preset] of Object.entries(PRESETS)) {
  el(btnId).onclick = () => {
    userEdited = true;
    applyInputs(preset);
    saveInputs();
    render();
  };
}

for (const input of [lenInput, widInput, heiInput, wtInput]) {
  input.oninput = () => {
    userEdited = true;
    saveInputs();
    render();
  };
}

el('reset').onclick = () => {
  const prev = { l: lenInput.value, w: widInput.value, h: heiInput.value, kg: wtInput.value };
  const hadValues = Boolean(prev.l || prev.w || prev.h || prev.kg);
  userEdited = true;
  applyInputs({ l: '', w: '', h: '', kg: '' });
  saveInputs();
  render();
  const t = messages[currentLang()];
  showToast(t.clearedToast, hadValues ? 4000 : 1800, hadValues ? () => {
    applyInputs(prev);
    saveInputs();
    render();
    hideToast();
  } : null);
};

if (toastUndo) {
  toastUndo.onclick = () => {
    if (typeof undoSnapshot === 'function') undoSnapshot();
  };
}

el('share').onclick = async () => {
  const t = messages[currentLang()];
  const res = evaluateParcel(lenInput.value, widInput.value, heiInput.value, wtInput.value);
  if (!res.ready) return;

  const params = new URLSearchParams({
    l: String(res.length),
    w: String(res.width),
    h: String(res.height),
    kg: res.hasWeight ? String(res.weight) : ''
  });
  const base = location.protocol === 'file:'
    ? 'https://peterkuo.github.io/ca-post-box/'
    : location.origin + location.pathname;
  const shareUrl = `${base}#${params.toString()}`;
  const summary = formatTemplate(t.shareSummary, {
    l: fmtNum(res.length, 1),
    w: fmtNum(res.width, 1),
    h: fmtNum(res.height, 1),
    wt: res.hasWeight ? fmtNum(res.weight, 2) : '—',
    verdict: buildVerdictSummaryText(t, res),
    regBill: fmtNum(res.regularBillableKg, 1)
  });
  const fullText = `${summary}\n${shareUrl}`;

  if (navigator.share) {
    try {
      await navigator.share({ title: t.appTitle, text: summary, url: shareUrl });
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(fullText);
      showToast(t.copiedToast, 2200);
      return;
    }
  } catch {}

  try {
    const tmp = document.createElement('textarea');
    tmp.value = fullText;
    tmp.setAttribute('readonly', '');
    tmp.style.position = 'fixed';
    tmp.style.opacity = '0';
    document.body.append(tmp);
    tmp.select();
    const ok = document.execCommand('copy');
    tmp.remove();
    showToast(ok ? t.copiedToast : t.shareFailedToast, 2400);
  } catch {
    showToast(t.shareFailedToast, 2400);
  }
};

applyInputs(loadSavedInputs());
translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
