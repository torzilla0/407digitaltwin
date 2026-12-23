// Faz 1.5 — açılan parçalar: 4 kapı, bagaj kapağı ve kaput (gece D2-A).
// Durum: S.kapi = { 'on-sol': 0…1, 'arka-sol', 'on-sag', 'arka-sag', bagaj, kaput } (yumuşatılmış anlık değer).
// Menteşe grupları builders/kaporta.js'te (userData.kapi + userData.anim); burada yalnız hedef, yumuşatma ve arayüz var.
// Davranış: kapıya/bagaja/kaputa ilk dokunuş her parçadaki gibi bilgisini açar (dokun-bilgi bozulmaz); parça seçiliyken
// aynı kapıya bir daha dokunmak onu açar/kapar. Bilgi panelinde "Ön kapıyı aç" gibi düğmeler, alt çubukta (gövde
// görünürken) bütün kapıları ve bagajı birlikte açıp kapatan "Kapılar" düğmesi var. Kaput varsayılan açık (motor ana konu).
const SURE = 0.6;                                                    // tam açılma/kapanma süresi (sn)
const KAPILAR = ['on-sol', 'arka-sol', 'on-sag', 'arka-sag'];
const HEPSI = [...KAPILAR, 'bagaj', 'kaput'];
const PARCA = { 'on-sol': 'solkapilar', 'arka-sol': 'solkapilar', 'on-sag': 'sagkapilar', 'arka-sag': 'sagkapilar', bagaj: 'bagaj', kaput: 'kaput' };
const AD = { 'on-sol': ['Ön kapıyı', 'ön sol kapı'], 'arka-sol': ['Arka kapıyı', 'arka sol kapı'], 'on-sag': ['Ön kapıyı', 'ön sağ kapı'],
  'arka-sag': ['Arka kapıyı', 'arka sağ kapı'], bagaj: ['Bagajı', 'bagaj kapağı'], kaput: ['Kaputu', 'kaput'] };
const varsayilan = id => (id === 'kaput' ? 1 : 0);
const yumusat = x => x * x * (3 - 2 * x);                            // yavaş başla, yavaş dur

export function init(api) {
  const { S, hooks, $ } = api;
  const hedef = {}, t = {};
  for (const id of HEPSI) { hedef[id] = t[id] = varsayilan(id); }
  S.kapi = {};
  const yaz = () => { for (const id of HEPSI) S.kapi[id] = yumusat(t[id]); };
  yaz();

  // ---- hedef değiştir ----
  function ac(id, v = hedef[id] < 0.5 ? 1 : 0, aninda = false) {
    if (!(id in hedef)) return;
    hedef[id] = v ? 1 : 0;
    if (aninda) { t[id] = hedef[id]; yaz(); api.pose(); }
    guncelle();
  }
  const acikMi = id => hedef[id] > 0.5;
  const herhangiAcik = () => [...KAPILAR, 'bagaj'].some(acikMi);
  function hepsi(v = !herhangiAcik(), aninda = false) { for (const id of [...KAPILAR, 'bagaj']) ac(id, v, aninda); }

  // ---- her kare: yalnız hareket varken pose() ----
  hooks.tick.push(dt => {
    let oynadi = false;
    for (const id of HEPSI) {
      if (t[id] === hedef[id]) continue;
      const adim = dt / SURE;
      t[id] = hedef[id] > t[id] ? Math.min(hedef[id], t[id] + adim) : Math.max(hedef[id], t[id] - adim);
      oynadi = true;
    }
    if (oynadi) { yaz(); api.pose(); }
  });

  // ---- dokunuş: seçili kapı/bagaj/kaput parçasına ikinci dokunuş aç/kapa ----
  function kapiBul(hit) {
    for (let o = hit.object; o; o = o.parent) if (o.userData && o.userData.kapi) return o.userData.kapi;
    // yedek (birleştirme userData'yı taşımazsa): parçadan ve dokunulan noktadan çıkar (araç çerçevesi = sahne)
    const id = hit.object.userData.part?.id, q = hit.point;
    if (id === 'kaput') return 'kaput';
    if (id === 'solkapilar' || id === 'sagkapilar') return (q.z > -1.52 ? 'on-' : 'arka-') + (id === 'solkapilar' ? 'sol' : 'sag');
    if (id === 'bagaj' && q.y > 0.77 && q.z > -3.6) return 'bagaj';
    return null;
  }
  hooks.pick.push(hit => {
    if (!hit) return false;
    const p = hit.object.userData.part;
    if (!p || p !== S.sel || !Object.values(PARCA).includes(p.id)) return false;
    const id = kapiBul(hit);
    if (!id || PARCA[id] !== p.id) return false;
    ac(id);
    return true;
  });

  // ---- bilgi paneli düğmeleri ----
  const etiket = id => `${AD[id][0]} ${acikMi(id) ? 'kapat' : 'aç'}`;
  hooks.info.push((p, el) => {
    const ids = HEPSI.filter(id => PARCA[id] === p.id);
    if (!ids.length) return;
    const acts = el.querySelector('.acts'); if (!acts) return;
    for (const id of ids) {
      const b = document.createElement('button');
      b.dataset.kapi = id; b.textContent = etiket(id); b.title = `${AD[id][1]}: aç / kapat (seçiliyken kapıya dokunmak da açar)`;
      b.classList.toggle('on', acikMi(id));
      b.onclick = () => ac(id);
      acts.appendChild(b);
    }
  });

  // ---- alt çubukta "Kapılar" (yalnız gövde görünürken) ----
  const btn = document.createElement('button');
  btn.id = 'bKapi'; btn.hidden = true; btn.title = 'Dört kapıyı ve bagajı birlikte aç / kapat';
  btn.onclick = () => hepsi();
  const ctrl = document.querySelector('.dock .ctrl'), stat = $('stat');
  if (ctrl) ctrl.insertBefore(btn, stat && stat.parentNode === ctrl ? stat : null);
  function guncelle() {
    const acik = herhangiAcik();
    btn.textContent = acik ? 'Kapıları kapat' : 'Kapıları aç';
    btn.classList.toggle('on', acik);
    for (const b of document.querySelectorAll('#info [data-kapi]')) { b.textContent = etiket(b.dataset.kapi); b.classList.toggle('on', acikMi(b.dataset.kapi)); }
  }
  hooks.look.push(() => { btn.hidden = !(S.body || S.focus === 'kaporta'); });
  btn.hidden = !(S.body || S.focus === 'kaporta');
  guncelle();
  api.pose();

  api.kapi = { ac, hepsi, durum: () => ({ ...hedef }), anlik: () => ({ ...S.kapi }) };   // test: __atlas.kapi.hepsi(true, true)
}
