// YouTube Studio upload helpers (Czech UI). Load in the Studio page with:
//   eval(await fetch('https://raw.githubusercontent.com/machr458-source/kids-videos/main/tools/studio_helpers.js?x='+Date.now()).then(r=>r.text()))
(() => {
const sleep = ms => new Promise(r => setTimeout(r, ms)); window.__sleep = sleep;
const RAW = "https://raw.githubusercontent.com/machr458-source/kids-videos/main/";
const btn = re => [...document.querySelectorAll('ytcp-button, button')].find(b => b.offsetParent && re.test((b.innerText || '').trim()));
window.__prep = async path => { let b; if (path.startsWith('parts/')) { const bl = []; for (let i = 0; i < 99; i++) { const r = await fetch(RAW + path + '.part' + String(i).padStart(2, '0') + '?x=' + Date.now()); if (r.status !== 200) break; bl.push(await r.blob()); window.__pp = i; } b = new Blob(bl, {type: 'video/mp4'}); } else { const r = await fetch(RAW + path + "?x=" + Date.now()); b = await r.blob(); } window.__vf = new File([b], path.split('/').pop(), {type: "video/mp4"}); return [200, b.size]; };
if (!window.__origClick) window.__origClick = HTMLInputElement.prototype.click;
HTMLInputElement.prototype.click = function () {
  if (this.type === 'file' && window.__vf && !(this.accept || '').startsWith('image')) { const dt = new DataTransfer(); dt.items.add(window.__vf); this.files = dt.files; window.__vf = null; this.dispatchEvent(new Event('change', {bubbles: true})); return; }
  return window.__origClick.call(this);
};
window.__setBox = (lab, txt) => { const el = [...document.querySelectorAll('#textbox')].find(e => (e.getAttribute('aria-label') || '').startsWith(lab)); el.focus(); document.getSelection().selectAllChildren(el); document.execCommand('insertText', false, txt); el.dispatchEvent(new Event('input', {bubbles: true})); return el.innerText.length; };
window.__playlist = async names => { if (!names || !names.length) return 0; document.querySelector('ytcp-video-metadata-playlists ytcp-dropdown-trigger')?.click(); await sleep(900);
  let hit = 0; for (const it of [...document.querySelectorAll('ytcp-checkbox-lit')].filter(i => i.offsetParent)) { const t = (it.parentElement.innerText || '').trim(); if (names.includes(t) && it.getAttribute('aria-checked') !== 'true') { it.click(); hit++; } }
  await sleep(300); btn(/^Hotovo$/)?.click(); return hit; };
window.__tagsFocus = async () => { btn(/^(Zobrazit rozšířená nastavení|Zobrazit více)$/)?.click(); await sleep(900);
  const inp = [...document.querySelectorAll('input')].find(i => (i.getAttribute('aria-label') || '') === 'Štítky'); inp.scrollIntoView({block: 'center'}); inp.focus(); return document.activeElement === inp; };
window.__open = async path => {
  for (let k = 0; k < 3; k++) { const z = [...document.querySelectorAll('ytcp-button, button')].filter(b => b.offsetParent && /^Zavřít$/.test((b.innerText || '').trim())); if (!z.length) break; z.forEach(b => b.click()); await sleep(900); }
  const p = await __prep(path); let mi = null;
  for (let k = 0; k < 5 && !mi; k++) { [...document.querySelectorAll('ytcp-button, button')].find(b => b.offsetParent && (/^Vytvořit$/.test((b.innerText || '').trim()) || /^Vytvořit$/.test(b.getAttribute('aria-label') || '')))?.click(); await sleep(1500);
    mi = [...document.querySelectorAll('tp-yt-paper-item')].find(e => e.offsetParent && /Nahrávání videí/.test(e.innerText)); }
  mi.click(); await sleep(1500); btn(/^Vyberte soubory$/).click();
  for (let i = 0; i < 40; i++) { await sleep(500); if ([...document.querySelectorAll('#textbox')].some(e => (e.getAttribute('aria-label') || '').startsWith('Zadejte název') && e.offsetParent)) break; }
  await sleep(1000); return p; };
// kind: "videos" or "shorts3d"
window.__upload = async (slug, kind = "videos", pls = null) => {
  const q = await fetch(RAW + "queue.json?x=" + Date.now()).then(r => r.json()); const e = q[kind].find(v => v.slug === slug);
  const p = await __open(e.file); const a = __setBox('Zadejte název', e.title), d = __setBox('Přibližte', e.description);
  document.querySelector('tp-yt-paper-radio-button[name="VIDEO_MADE_FOR_KIDS_MFK"]')?.click();
  const h = await __playlist(pls || (e.playlist ? [e.playlist] : [])); await __tagsFocus();
  if (e.thumb) { const b = await fetch(RAW + e.thumb + "?x=" + Date.now()).then(r => r.blob()); const inp = [...document.querySelectorAll('input#file-loader')].pop(); if (inp) { const dt = new DataTransfer(); dt.items.add(new File([b], 't.jpg', {type: 'image/jpeg'})); inp.files = dt.files; inp.dispatchEvent(new Event('change', {bubbles: true})); await sleep(2500); } }
  const tf = await __tagsFocus(); return [tf, p, a, d, h, e.tags.join(',') + ','];
};
window.__dateFocus = () => { const i = [...document.querySelectorAll('input')].find(i => i.offsetParent && /^\d+\. \d+\. 20\d\d$/.test(i.value)); i.focus(); i.select(); return document.activeElement === i; };
window.__pickTime = t => { const it = [...document.querySelectorAll('tp-yt-paper-item')].find(e => e.offsetParent && e.innerText.trim() === t); it?.scrollIntoView({block: 'center'}); it?.click(); return !!it; };
window.__sched = async () => { for (let i = 0; i < 3; i++) { document.querySelector('#next-button').click(); await sleep(1300); } document.querySelector('#second-container-expand-button')?.click(); await sleep(800);
  [...document.querySelectorAll('ytcp-text-dropdown-trigger, ytcp-dropdown-trigger')].find(e => e.offsetParent && /20\d\d/.test(e.innerText)).click(); await sleep(800); return __dateFocus(); };
window.__timeFinish = async tm => { const t = [...document.querySelectorAll('input')].find(i => i.offsetParent && /^\d+:\d\d$/.test(i.value)); t.click(); await sleep(700); __pickTime(tm); await sleep(500);
  const ds = [...document.querySelectorAll('ytcp-text-dropdown-trigger, ytcp-dropdown-trigger')].find(e => e.offsetParent && /20\d\d/.test(e.innerText))?.innerText.trim();
  const tv = [...document.querySelectorAll('input')].find(i => i.offsetParent && /^\d+:\d\d$/.test(i.value))?.value;
  document.querySelector('#done-button').click(); await sleep(2500); const ok = btn(/^OK$/); if (ok) { ok.click(); await sleep(2500); }
  return [ds, tv, /Video naplánováno/.test(document.body.innerText), [...document.querySelectorAll('a')].filter(a => a.offsetParent && /youtu\.be|youtube\.com\/shorts/.test(a.href)).map(a => a.href).pop()]; };
return 'helpers ready';
})();
