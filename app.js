{
let ME = 'Toi'; const KEY = 'mise-en-stage-vernay';
const $ = s => document.querySelector(s), main = $('#main');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const eur = n => (Math.abs(n) < .005 ? 0 : n).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const court = n => n.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
const M = Object.fromEntries(MISSIONS.map(m => [m.id, m]));

/* ---------- état et sauvegarde ---------- */
const neuf = () => ({ m: {}, chat: {}, read: {}, ap: {}, f: {}, vu: {}, imp: {}, inf: {}, rel: {}, tel: [], coach: [], j: 0, t: 0, g: 0 });
let S = neuf();
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
let ref = null, dl = null, sample = null, tts = null, dic = null, voix = true, aiReady = false, timer, busySave = false, again = false, synced = false;
const ms = id => S.m[id] ??= { d: {}, c: {}, t: 0 };
function save(id) {
  S.t = Date.now(); if (id) ms(id).t = S.t;
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
  clearTimeout(timer); timer = setTimeout(push, 1200);
}
async function push() {
  if (!ref || !synced) return;
  if (busySave) { again = true; return; }
  busySave = true;
  try { await ref.set({ json: JSON.stringify(S), t: S.t }); } catch (e) { console.warn(e); }
  busySave = false; if (again) { again = false; push(); }
}
function fusion(o) {
  // g compte les remises à zéro : une partie plus récente remplace tout, une plus ancienne est ignorée
  if ((o.g || 0) < (S.g || 0)) return; if ((o.g || 0) > (S.g || 0)) { S = { ...neuf(), ...o }; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} return; }
  for (const id in o.m || {}) if (!S.m[id] || (o.m[id].t || 0) > (S.m[id].t || 0)) S.m[id] = o.m[id];
  for (const id in o.chat || {}) if ((o.chat[id].length || 0) > (S.chat[id]?.length || 0)) S.chat[id] = o.chat[id];
  S.read = { ...o.read, ...S.read }; for (const id in o.ap || {}) if (!S.ap[id] || (o.ap[id].t || 0) > (S.ap[id].t || 0)) S.ap[id] = o.ap[id];
  S.imp = { ...o.imp, ...S.imp }; S.inf = { ...o.inf, ...S.inf }; for (const c of ['tel', 'coach']) if ((o[c]?.length || 0) > S[c].length) S[c] = o[c];
  S.f = { ...o.f, ...S.f }; S.vu = { ...o.vu, ...S.vu };
  S.profil ??= o.profil;
  if ((o.j || 0) > S.j) { S.j = o.j; S.tr = o.tr; }
  if ((o.t || 0) > S.t) { S.rel = o.rel || {}; S.profil = o.profil || S.profil; S.offre = o.offre; S.notes = o.notes; S.cv = o.cv; S.t = o.t; }
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
}
/* ---------- calculs ---------- */
// Accepte un nombre ou un calcul : 1 200,50   =4200*5,5%   (3+2)*10
function calc(str) {
  const s = String(str ?? '').replace(/[\s\u00a0\u202f€]/g, '').replace(/^=/, '').replace(/,/g, '.').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  if (!s || /[^0-9.+\-*/()%]/.test(s)) return NaN;
  let i = 0;
  const at = () => { let v;
    if (s[i] === '-') { i++; return -at(); } if (s[i] === '+') { i++; return at(); }
    if (s[i] === '(') { i++; v = add(); if (s[i++] !== ')') return NaN; }
    else { const m = /^\d*\.?\d+|^\d+\.?/.exec(s.slice(i)); if (!m) return NaN; i += m[0].length; v = +m[0]; }
    while (s[i] === '%') { i++; v /= 100; } return v; };
  const mul = () => { let v = at(); while (s[i] === '*' || s[i] === '/') v = s[i++] === '*' ? v * at() : v / at(); return v; };
  const add = () => { let v = mul(); while (s[i] === '+' || s[i] === '-') v = s[i++] === '+' ? v + mul() : v - mul(); return v; };
  const v = add(); return i === s.length ? v : NaN;
}
const val = x => { const v = calc(x); return isNaN(v) ? 0 : Math.round(v * 100) / 100; };
const estCalc = x => /[+*/×÷%()]|\d-/.test(String(x ?? ''));
const nomCompte = c => { c = String(c || '').trim(); for (let n = c.length; n > 1; n--) if (COMPTES[c.slice(0, n)]) return COMPTES[c.slice(0, n)]; return ''; };
const okC = (u, e) => { u = String(u || '').trim(); if (!u) return false; return u.startsWith(e[0]) || (e[3] || []).some(a => u.replace(/0+$/, '') === a.replace(/0+$/, '')) || (u.length >= 3 && u.replace(/0+$/, '') === e[0].replace(/0+$/, '')); };
const lignes = d => (d?.L || []).filter(l => l[0] || val(l[1]) || val(l[2]));
const vide = p => ({ mode: p.d.b ? 'c' : '', L: Array.from({ length: p.d.b ? 2 : 3 }, () => ['', '', '']) });

function jugePiece(p, d) {
  if (p.x) {
    if (d?.mode !== 'x') return { s: 0, msg: d?.mode === 'c' ? ['Ce document ne devait pas être comptabilisé. Relis le destinataire et le numéro.'] : ["Tu n'as pas encore décidé du sort de ce document."] };
    return d.x === p.x ? { s: 1 } : { s: .5, msg: ["Tu as raison de l'écarter, mais le motif n'est pas le bon."] };
  }
  if (d?.mode === 'x') return { s: 0, msg: ['Ce document est valable : il faut le comptabiliser.'] };
  const L = lignes(d), pris = new Set(), msg = []; if (!L.length) return { s: 0, msg: ['Aucune écriture saisie.'] };
  let ok = 0;
  for (const e of p.e) { const k = L.findIndex((l, i) => !pris.has(i) && okC(l[0], e) && Math.abs(val(l[1]) - e[1]) < .011 && Math.abs(val(l[2]) - e[2]) < .011); if (k >= 0) { pris.add(k); ok++; } }
  L.forEach((l, i) => { if (pris.has(i)) return; const D = val(l[1]), C = val(l[2]), mt = D || C, e = p.e.find(e => okC(l[0], e));
    if (e && Math.abs((D ? e[2] : e[1]) - mt) < .011 && mt) msg.push(`${l[0]} : bon compte, bon montant, mais débit et crédit sont inversés.`);
    else if (e) msg.push(`${l[0]} : bon compte, montant à revoir.`);
    else if (p.e.some(e => Math.abs((e[1] || e[2]) - mt) < .011)) msg.push(`${l[0] || 'Ligne sans compte'} : le montant existe, mais pas sur ce compte.`);
    else msg.push(`${l[0] || 'Ligne sans compte'} : cette ligne n'est pas attendue.`); });
  const D = L.reduce((a, l) => a + val(l[1]), 0), C = L.reduce((a, l) => a + val(l[2]), 0);
  if (Math.abs(D - C) > .01) msg.unshift(`L'écriture n'est pas équilibrée : ${eur(D)} au débit, ${eur(C)} au crédit.`);
  if (ok < p.e.length && L.length < p.e.length) msg.push('Il manque au moins une ligne.');
  const juste = ok === p.e.length && L.length === ok;
  return { s: juste ? 1 : Math.max(0, .7 * (ok / p.e.length) - .1 * Math.max(0, L.length - p.e.length)), msg };
}
const okF = (f, x) => { const v = calc(x); return !isNaN(v) && Math.abs(v - f[1]) <= (f[4] ?? (Number.isInteger(f[1]) ? .5 : .011)) + 1e-9; };
// Réponse lue dans un classeur : nombre, pourcentage (0,07 ou 7) ou nom
function okX(q, x) {
  if (x == null || x === '') return false;
  if (typeof q[2] === 'string') return String(x).toLowerCase().includes(q[2]);
  const n = typeof x === 'number' ? x : calc(x), t = (q[5] ?? (Number.isInteger(q[2]) ? .5 : .011)) + 1e-9;
  return !isNaN(n) && (Math.abs(n - q[2]) <= t || (q[3] === '%' && Math.abs(n * 100 - q[2]) <= t));
}
const formules = (st, w) => st.plan ? st.plan.every(c => w.fp?.[c]) : (w.nf || 0) >= (st.nb || 1);
function juge(st, d, i) {
  if (st.k === 'entry') return st.pieces.reduce((a, p, j) => a + jugePiece(p, d[i + '.' + j]).s, 0) / st.pieces.length * 100;
  if (st.k === 'calc') return st.f.filter((f, j) => okF(f, d[i]?.[j])).length / st.f.length * 100;
  if (st.k === 'pick') { const n = st.o.length; return st.o.filter((o, j) => !!o[1] === !!d[i]?.[j]).length === n ? 100 : Math.max(0, (st.o.filter((o, j) => o[1] && d[i]?.[j]).length - st.o.filter((o, j) => !o[1] && d[i]?.[j]).length) / st.o.filter(o => o[1]).length * 80); }
  if (st.k === 'info') return st.ids.filter(x => S.inf[x]).length / st.ids.length * 100;
  if (st.k === 'xls') { const v = d[i]?.v; if (!v) return 0; const ok = st.r.filter(q => okX(q, v[q[1]])).length / st.r.length, fo = formules(st, d[i]); return ok * 85 + (fo ? 15 : 0); }
  const w = d[i] || {}; if (w.ai) return w.ai.note; return st.rub.filter((r, j) => w.self?.[j]).length / st.rub.length * 100;
}
const note = m => { const c = ms(m.id).c; return Math.round(m.steps.reduce((a, s, i) => a + (c[i]?.s || 0), 0) / m.steps.length); };
const J = () => JOURS[Math.min(S.j, JOURS.length - 1)], embauche = () => S.j >= 4;
const fait = x => x.k === 'm' ? !!S.m[x.id]?.done : x.k === 'ap' ? !!S.ap[x.id]?.ok : x.k === 'mail' ? !!S.read[x.id] : x.k === 'imp' ? !!S.imp[x.id] : x.k === 'visite' ? LIEUX.every(l => S.vu[l.g]) : !!S.f[x.id];
// Une tâche arrive quand les précédentes tâches obligatoires du jour sont faites
const arrivee = (jr, n) => jr < S.j || (jr === S.j && !S.tr && JOURS[jr].i.slice(0, n).every(x => x.o || fait(x)));
const PLACE = {}; JOURS.forEach((j, a) => j.i.forEach((x, n) => PLACE[x.id] = [a, n]));
const dispo = m => PLACE[m.id] && arrivee(...PLACE[m.id]);
const jourFini = () => J().i.every(x => x.o || fait(x));
const rel = g => { const e = S.rel[g]; return e && S.j - e.j < 4 ? e.v : 0; }; // l'humeur retombe en quelques journées
const bouge = (g, v, w) => { S.rel[g] = { v: Math.max(-1, Math.min(1, v)), w, j: S.j }; };
const nbDone = () => MISSIONS.filter(m => S.m[m.id]?.done).length;
const heure = (n, tot) => { const t = Math.round((9 * 60 + 5 + n * (tot > 1 ? 420 / tot : 0)) / 5) * 5; return `${Math.floor(t / 60)} h ${String(t % 60).padStart(2, '0')}`; };
/* ---------- dessins ---------- */
/* Personnages 3D : images de face dans img/, vues de trois quarts en b-*.webp (équipe) et h-*.webp (accueil) */
const FOND = { helene: '#f3b9c3', karim: '#a9d5c4', solene: '#b9c8ee', thomas: '#ffd98f', nadia: '#dcc3e6', ines: '#a8dde0', banque: '#c9d3dd', altura: '#cfe5d5', toreo: '#f6d2bb', comptoir: '#dcd0ee', ecole: '#f3dfb0', recruteur: '#d3d7de' };
const PERSOS = [['a', 'Cheveux courts bouclés, barbe'], ['b', 'Longues tresses'], ['c', 'Cheveux ondulés châtains'], ['d', 'Carré blond'], ['e', 'Boucles brunes'], ['f', 'Voile beige'], ['g', 'Cheveux noirs lisses'], ['h', 'Longs cheveux bruns']];
const TENUES = ['Costume', 'Chemise', 'Col zippé', 'Blazer'];
const AV0 = { c: 'a', o: '2', l: '0' };
const avatar = a => { const x = { ...AV0, ...a }; if (!PERSOS.some(p => p[0] === x.c)) x.c = 'a'; if (!/^[0-3]$/.test(x.o)) x.o = '2'; if (!/^[01]$/.test(x.l)) x.l = '0'; return `moi-${x.c}${x.o}${x.l}`; };
function face(g, cl = '') {
  if (g !== 'moi' && !FOND[g]) return ''; const gd = /\bgd\b/.test(cl);
  return `<img class="tete ${cl}" src="img/${g === 'moi' ? avatar(S.profil?.av) : g}.webp?3" width="${gd ? 132 : 42}" height="${gd ? 132 : 42}" alt="" loading="lazy" style="background:${g === 'moi' ? '#ffc9b8' : FOND[g]}">`;
}
const sac = f => `<svg viewBox="0 0 32 40" aria-hidden="true"><path d="M5 8h22l2 29a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="${f ? 'var(--fill)' : 'var(--line)'}"/><path d="M5 8l2-6h18l2 6z" fill="${f ? '#8c0f28' : 'var(--mut)'}" opacity="${f ? 1 : .35}"/>${f ? '<ellipse cx="16" cy="23" rx="5" ry="7" fill="#fff"/><path d="M16 16.500q-3 3.500 0 6.500t0 6.500" fill="none" stroke="#b81838" stroke-width="1.500"/>' : ''}</svg>`;
const ico = { plus: 'M4 6h16M4 12h16M4 18h16', tel: 'M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4c0 1-1 2-2 2C10 20 4 14 3 5c0-1 1-2 2-2z', imp: 'M12 3l10 18H2zM12 10v5M12 18v.500', pj: 'M20 11l-8.500 8.500a5 5 0 0 1-7-7L13 4a3.500 3.500 0 0 1 5 5l-8.500 8.500a2 2 0 0 1-3-3L14 7', bureau: 'M3 11h18M5 11v9M19 11v9M8 4h8v7H8z', mail: 'M3 6h18v13H3zM3 7l9 7 9-7', missions: 'M3 7h7l2 2h9v11H3z', locaux: 'M4 21V4h10v17M14 9h6v12M2 21h20M8 8h2M8 12h2M8 16h2', comptes: 'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3', memento: 'M4 5c3-1.500 6-1 8 1 2-2 5-2.500 8-1v14c-3-1.500-6-1-8 1-2-2-5-2.500-8-1zM12 6v14', bilan: 'M4 20V10M10 20V4M16 20v-8M21 20H3', ap: 'M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4c0 1-1 2-2 2C10 20 4 14 3 5c0-1 1-2 2-2z', visite: 'M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', doc: 'M6 3h9l4 4v14H6zM9 11h7M9 15h7', ok: 'M5 12l5 5L20 6', micro: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3' };
const I = (k, n = 22) => `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ico[k]}"/></svg>`;
const NAV = [['bureau', 'Bureau'], ['mail', 'Mails'], ['missions', 'Dossiers'], ['locaux', 'Locaux'], ['tel', 'Téléphone'], ['comptes', 'Comptes'], ['memento', 'Mémento'], ['bilan', 'Bilan']];
/* ---------- bureau et locaux ---------- */
function scene() {
  const j = J(), chez = !embauche(), n = j.i.filter(x => !x.o && fait(x)).length, soir = n / j.i.filter(x => !x.o).length >= 1, nl = mails().filter(x => !S.read[x.id]).length, [js, jn, mo] = j.d.split(' ');
  return `<div class="scene ${soir ? 'soir' : ''}"><img src="img/${chez ? 'chez' : 'poste'}.webp" alt="${chez ? 'Ta table de travail à la maison' : 'Ton bureau à la brûlerie'}"><div class="date"><span>${esc(js)}</span><b>${esc(jn.replace('1er', '1'))}</b><span>${esc(mo)}</span></div><a class="ecran" href="#mail">${I('mail', 20)}${nl ? `${nl} mail${nl > 1 ? 's' : ''} non lu${nl > 1 ? 's' : ''}` : 'Aucun nouveau mail'}</a></div>`;
}
const LIB = { mail: 'Mail', doc: 'À lire', m: 'Mission', ap: "À l'oral", visite: 'Visite', imp: 'Imprévu' };
const infos = x => x.k === 'imp' ? [S.imp[x.id] ? IMPREVUS[x.id].t : IMPREVUS[x.id].canal === 'tel' ? 'Ton téléphone sonne' : IMPREVUS[x.id].t, { tel: 'appel entrant', mail: 'message urgent', situation: 'il faut choisir' }[IMPREVUS[x.id].canal], IMPREVUS[x.id].de, 'i-' + x.id] : x.k === 'm' ? [M[x.id].t, M[x.id].min + ' min', M[x.id].de, x.id] : x.k === 'ap' ? [APPELS[x.id].t, APPELS[x.id].ou, APPELS[x.id].de, 'a-' + x.id] : x.k === 'doc' ? [DOCS[x.id].t, 'Document', DOCS[x.id].de, 'd-' + x.id] : x.k === 'visite' ? ['Fais le tour des locaux', `${LIEUX.filter(l => S.vu[l.g]).length} personnes rencontrées sur ${LIEUX.length}`, 'ines', 'locaux'] : [x.s, GENS[x.de].n, x.de, 'mail'];
function vBureau() {
  const j = J(), fin = jourFini(), der = S.j === JOURS.length - 1;
  if (S.tr) return `<div class="nuit"><div><p>${esc(j.p)}</p><h1>${esc(j.d)}</h1><h2>${esc(j.t)}</h2>${ETAPES[j.p] && JOURS[S.j - 1]?.p !== j.p ? `<p style="max-width:44ch;margin:0 0 24px">${esc(ETAPES[j.p])}</p>` : ''}<button class="b p" data-a="matin">${embauche() ? 'Commencer la journée' : 'Continuer'}</button></div></div>`;
  return `${scene()}<div class="page bu"><div class="row" style="justify-content:space-between;align-items:end"><div><h1>${esc(j.t)}</h1><p class="mut" style="margin-top:6px">${esc(j.d)}. ${esc(j.p)}.</p></div><div class="av"><span class="sm mut">Journée ${S.j + 1} sur ${JOURS.length}</span><i style="--w:${Math.round((S.j + 1) / JOURS.length * 100)}%"></i></div></div>
  ${j.i.map((x, n) => x.k === 'imp' && !fait(x) && arrivee(S.j, n) ? `<a class="sonne ${IMPREVUS[x.id].canal}" href="#i-${x.id}">${I(IMPREVUS[x.id].canal === 'tel' ? 'tel' : 'imp', 28)}<span><b>${IMPREVUS[x.id].canal === 'tel' ? 'Ton téléphone sonne' : esc(IMPREVUS[x.id].t)}</b><span class="sm">${IMPREVUS[x.id].canal === 'tel' ? esc(IMPREVUS[x.id].num || GENS[IMPREVUS[x.id].de].n) : 'Ça ne peut pas attendre.'}</span></span><span class="b">${IMPREVUS[x.id].canal === 'tel' ? 'Décrocher' : 'Voir'}</span></a>` : '').join('')}<ol class="ag">${j.i.map((x, n) => { const o = arrivee(S.j, n), f = fait(x), [t, d, g, h] = infos(x); return o ? `<li class="${f ? 'f' : n === j.i.findIndex((y, m) => !fait(y) && !y.o && arrivee(S.j, m)) ? 'la' : ''}"><a href="#${h}" ${x.k === 'mail' ? `data-a="lire" data-id="${x.id}"` : ''}><span class="hr num">${heure(n, j.i.length)}</span>${face(g)}<span><b>${esc(t)}</b><span class="sm mut">${LIB[x.k]}${x.k === 'mail' ? (/^[IHÉ]/.test(d) ? " d'" : ' de ') : ', '}${esc(d)}${x.o ? ', facultatif' : x.spe ? ', pour ton objectif' : ''}${S.m[x.id]?.corr && !f ? ', à corriger' : ''}</span></span><span class="et">${f ? I('ok') : ''}</span></a></li>` : ''; }).join('')}</ol>
  ${!fin && j.i.some((x, n) => !arrivee(S.j, n)) ? '<p class="mut sm">La suite de la journée arrivera quand tu auras avancé.</p>' : ''}
  ${fin ? `<div class="end" style="margin-top:22px"><div><h2>${der ? 'Ton stage est terminé' : 'Journée bouclée'}</h2><p>${esc(j.fin)}</p></div>${der ? '<a class="b p" style="text-decoration:none;line-height:26px" href="#bilan">Voir mon évaluation</a>' : `<button class="b p" data-a="soir">${embauche() ? 'Terminer la journée' : 'Passer à la suite'}</button>`}</div>` : ''}
  <section class="deux"><div><h2><label for="notes">Ton carnet</label></h2><textarea id="notes" data-notes placeholder="Prénoms, chiffres à retenir, questions à poser…">${esc(S.notes)}</textarea></div><div><h2>À portée de main</h2><div class="row" style="margin-top:10px">${[...(embauche() ? [['comptes', 'Tes comptes'], ['d-mission', 'Lettre de mission'], ['d-flux', "Circuit de l'argent"], ['tel', 'Téléphone']] : [['d-offre', "L'offre de stage"]]), ['memento', 'Mémento'], ...(S.j >= 3 ? [['d-livret', "Livret d'accueil"]] : []), ['coach', 'Préparer un vrai entretien'], ['bilan', 'Bilan'], ['profil', 'Mon profil'], ['accueil', "Page d'accueil"]].map(([h, t]) => `<a class="b" style="text-decoration:none;line-height:26px" href="#${h}">${t}</a>`).join('')}</div></div></section></div>`;
}
function vLocaux(g) {
  if (!embauche()) return `<div class="page"><h1>Les locaux</h1><p style="margin-top:12px">Tu les visiteras à ton arrivée, le lundi 5 octobre.</p></div>`;
  if (g) { const l = LIEUX.find(x => x.g === g), id = 'l-' + g; return `<div class="page" style="max-width:800px"><a href="#locaux" class="b" style="display:inline-block;text-decoration:none;line-height:26px">Retour au couloir</a><div class="who" style="margin-top:24px">${face(g, 'gd')}<div><h1>${esc(GENS[g].n)}</h1><p class="mut">${esc(l.t)}. ${esc(GENS[g].r)}</p></div></div>${rel(g) < 0 ? `<p class="mut sm">Un peu sur la réserve depuis la dernière fois : ${esc(S.rel[g].w)}</p>` : ''}<div class="msg">${face(g)}<div class="pre">${esc(l.x)}</div></div>${tts ? `<button class="b" style="margin-top:12px" data-a="dire" data-id="${g}">Écouter</button>` : ''}${filDe(id, g)}${repondre(id, g, 'Discuter avec ' + esc(GENS[g].n.split(' ')[0]))}</div>`; }
  const vis = PLACE.visite[0] === S.j && !fait({ k: 'visite' });
  return `<div class="page"><h1>Les locaux</h1><p class="mut" style="margin:10px 0 20px;max-width:60ch">${vis ? "Inès te fait visiter. Entre dans chaque pièce et salue tout le monde." : "Passe voir un collègue quand tu as une question. C'est souvent plus rapide qu'un mail."}</p><div class="plan">${LIEUX.map(l => `<a href="#l-${l.g}" class="r-${l.g}" style="--c:${GENS[l.g].c}"><img src="img/b-${l.g}.webp" alt="" loading="lazy"><span><b>${esc(l.t)}</b><span class="sm">${esc(GENS[l.g].n)}</span></span>${S.vu[l.g] ? '' : '<i>À rencontrer</i>'}</a>`).join('')}</div></div>`;
}
function vDoc(id) {
  const d = DOCS[id], x = JOURS.flatMap(j => j.i).find(i => i.k === 'doc' && i.id === id);
  if (!arrivee(...PLACE[id])) return vBureau();
  return `<div class="page" style="max-width:800px"><a href="#bureau" class="b" style="display:inline-block;text-decoration:none;line-height:26px">Retour au bureau</a><article class="papier"><p><b>Brûlerie Vernay</b></p><h1>${esc(d.t)}</h1>${d.flux ? `<ol class="flux">${d.flux.map(f => `<li><b>${esc(f[0])}</b><span>${esc(f[1])}</span></li>`).join('')}</ol>` : ''}${d.b.map(b => `<h2>${esc(b[0])}</h2><p class="pre">${esc(b[1])}</p>`).join('')}</article>
  ${false ? `<section><h2><label for="cv">Le CV que lira la recruteuse</label></h2><p class="mut sm">Corrige-le si besoin : ses questions s'appuieront dessus.</p><textarea id="cv" data-cv style="min-height:150px;margin-top:10px">${esc(S.cv ?? CV0)}</textarea></section>` : ''}
  <div class="row" style="margin-top:22px">${S.f[id] ? `<span class="tag ok">${d.signe ? 'Signé' : 'Lu'}</span>` : `<button class="b p" data-a="lu" data-id="${id}">${d.signe ? "J'ai lu et je signe" : "J'ai lu"}</button>`}</div></div>`;
}
/* ---------- mails ---------- */
function mails() {
  const L = [];
  JOURS.forEach((j, a) => { if (a > S.j || (a === S.j && S.tr)) return; j.i.forEach((x, n) => {
    if (!arrivee(a, n)) return; const h = j.d.replace(/ \d{4}$/, '') + ', ' + heure(n, j.i.length);
    if (x.k === 'mail') L.push({ id: x.id, de: x.de, s: x.s, m: typeof x.m === 'function' ? x.m(S) : x.m, h, r: 1 });
    if (x.k === 'ap') { const e = S.ap[x.id]; (e?.rates || []).forEach((r, k) => L.push({ id: x.id + '-ko' + k, de: x.id === 'soutenance' ? 'helene' : 'ines', s: x.id === 'soutenance' ? 'Une seconde chance pour ta soutenance' : 'Suite à votre entretien', r: 1, h, m: x.id === 'soutenance' ? `Bonjour,\n\nCe n'était pas au niveau de ce que tu as produit pendant cinq mois : ${r.note} sur 100.\n\n${r.avis}\n\nÀ reprendre : ${r.revoir.join(' ; ')}.\n\nRepose-toi, relis ton rapport, et on recommence.\n\nHélène` : `Bonjour,\n\nMerci pour le temps que vous nous avez accordé. À ce stade, Hélène Marchetti ne donne pas suite à votre candidature : votre entretien obtient ${r.note} sur 100, elle attend 45.\n\nElle a accepté que je vous transmette ses remarques :\n${r.avis}\n\nÀ travailler : ${r.revoir.join(' ; ')}.\n\nLe poste est encore ouvert. Si vous vous préparez sur ces points, elle est d'accord pour vous revoir.\n\nBien cordialement,\nInès Faure` })); }
    if (x.k !== 'm') return;
    const m = M[x.id], e = S.m[m.id], ch = m.de === 'solene' || m.de === 'ines' ? 'helene' : m.de, sg = GENS[ch].n.split(' ')[0]; L.push({ id: m.id, de: m.de, s: m.t, m: m.mail, mi: m, h });
    if (e?.corr && !e.done) L.push({ id: m.id + '-v' + e.v, de: m.id === 'c1' || m.id === 'c2' ? 'ines' : ch, s: `À corriger : ${m.t} (version ${e.v})`, h, mi: m, m: `${e.v > 1 ? "On progresse, mais il reste des points." : "J'ai lu ta première version."}\n\n${e.corr.map(c => '- ' + c).join('\n')}\n\nReprends ces parties et renvoie-moi une version ${e.v + 1}. J'ai annoté ton dossier. Si tu bloques, demande : c'est à ça que je sers.\n\n${m.id === 'c1' || m.id === 'c2' ? 'Inès' : sg}` });
    if (!e?.done) return;
    if (m.id !== 'c1' && m.id !== 'c2') L.push({ id: m.id + '-r', de: ch, s: 'Validé : ' + m.t, mi: m, r: 1, h, m: `${e.score >= 90 ? 'Excellent travail' : e.score >= 75 ? 'Bon travail' : "C'est validé, et tu as progressé en route"} : ${e.score} sur 100${e.v > 1 ? `, en ${e.v} versions` : ''}.\n\n${e.v > 1 ? "Garde en tête ce que tu as corrigé : c'est ce que tu retiendras le mieux." : "Rien à reprendre du premier coup, c'est rare."}\n\nPour ton rapport : ${m.cv.charAt(0).toLowerCase() + m.cv.slice(1)}.\n\nUne question sur une correction ? Réponds-moi.\n\n${sg}` });
    if (m.apres) L.push({ id: m.id + '-a', de: m.apres.de, s: m.apres.s, m: m.apres.m, mi: m, r: 1, h });
  }); });
  return L.reverse().map(x => ({ ...x, m: x.m.replace(/^(Bonjour|Salut|Coucou|Hé),/, `$1 ${ME},`) }));
}
let sel = null, occupe = {}, cherche = '';
// Une réunion : chaque réplique porte le prénom de celui qui parle
function repliques(id, x, de) {
  const A = /^a-/.test(id) && APPELS[id.slice(2)]; if (!A?.avec) return [{ g: de, t: x }];
  const nom = Object.fromEntries(A.avec.map(g => [GENS[g].n.split(' ')[0].toLowerCase(), g])), L = [];
  for (const l of x.split(/\n+/)) { const m = /^[\s*]*([A-Za-zÀ-ÿ]+)[^:]{0,20}:\s*(.+)$/.exec(l), g = m && nom[m[1].toLowerCase()]; if (g) L.push({ g, t: m[2].replace(/\*/g, '').trim() }); else if (l.trim()) { if (L.length) L.at(-1).t += ' ' + l.trim(); else L.push({ g: de, t: l.trim() }); } }
  return L;
}
function filDe(id, de) { return (S.chat[id] || []).map(c => c.r === 'me' ? `<div class="msg me"><div><span class="pre">${esc(c.x)}</span>${c.pj ? `<span class="pj">${I('pj', 16)}${esc(c.pj.nom)}</span>` : ''}</div>${face('moi')}</div>` : repliques(id, c.x, de).map(q => `<div class="msg">${face(q.g)}<div class="pre">${/^a-/.test(id) && APPELS[id.slice(2)]?.avec ? `<b>${esc(GENS[q.g].n.split(' ')[0])}</b>\n` : ''}${esc(q.t)}</div></div>`).join('')).join('') + (occupe[id] ? `<div class="msg">${face(de)}<div class="mut">${esc(GENS[de].n.split(' ')[0])} ${/^(l-|a-|t-)/.test(id) ? 'réfléchit' : 'écrit'}…</div></div>` : ''); }
let joint = {};
const micro = (id, gros) => dic ? `<button class="mic ${gros ? 'gros' : ''}" data-a="mic" data-id="${id}" ${occupe[id] ? 'disabled' : ''} aria-label="Parler au micro">${I('micro', gros ? 34 : 24)}</button>` : '';
const repondre = (id, de) => `<div class="rep">${vOptions(id, de)}</div>`;
function vMail() {
  const L = mails(), large = innerWidth > 760, cur = L.find(x => x.id === sel) || (large ? L[0] : null);
  if (cur && !S.read[cur.id]) { S.read[cur.id] = 1; save(); }
  const m = cur?.mi, lien = (h, t, s, b) => `<div class="att"><div><b>${esc(t)}</b><div class="sm">${esc(s)}</div></div><a class="b p" style="text-decoration:none;line-height:26px" href="#${h}">${b}</a></div>`;
  return `<div class="mb ${cur ? 'open' : ''}"><div class="ml"><div class="mh"><h2>Boîte de réception</h2><input type="search" id="cm" placeholder="Chercher" aria-label="Chercher un mail" value="${esc(cherche)}" style="margin-top:10px"></div>
  ${L.map(x => `<button class="mi ${S.read[x.id] ? '' : 'un'}" data-a="open" data-id="${x.id}" data-t="${esc((GENS[x.de].n + ' ' + x.s + ' ' + x.m).toLowerCase())}" ${cur?.id === x.id ? 'aria-current="true"' : ''}>${face(x.de)}<div><b>${esc(GENS[x.de].n)}</b><span class="sm">${esc(x.s)}</span><small class="mut">${esc(x.h)}</small></div></button>`).join('') || '<p class="mut" style="padding:16px">Rien pour l\'instant.</p>'}</div>
  <div class="mr">${cur ? `<div class="in"><button class="b back" data-a="close">Tous les mails</button><h1 style="margin-top:14px">${esc(cur.s)}</h1><div class="who">${face(cur.de)}<div><b>${esc(GENS[cur.de].n)}</b><div class="sm mut">${esc(GENS[cur.de].r)}. ${esc(cur.h)}</div></div></div><div class="pre">${esc(cur.m)}</div>
  ${cur.r || !m ? '' : lien(m.id, m.t, `${m.steps.length} étape${m.steps.length > 1 ? 's' : ''}, environ ${m.min} min`, S.m[m.id]?.done ? 'Revoir le dossier' : S.m[m.id]?.corr ? 'Corriger' : 'Ouvrir le dossier')}
  ${/^entretien-ko/.test(cur.id) && !S.ap.entretien?.ok ? lien('a-entretien', 'Second entretien', 'Quand tu te sens prêt', 'Repasser') : ''}
  ${/^x\d/.test(cur.id) ? `<div class="att" style="background:var(--soft);color:inherit"><span>Lu. La suite t'attend sur ton bureau.</span><a class="b p" style="text-decoration:none;line-height:26px" href="#bureau">Aller au bureau</a></div>` : ''}
  ${filDe(cur.id, cur.de)}${repondre(cur.id, cur.de)}</div>` : ''}</div></div>`;
}
/* ---------- missions ---------- */
const tab = t => `<div class="scroll"><h3 style="margin-bottom:6px">${esc(t.t)}</h3><table><thead><tr>${t.h.map((h, i) => `<th class="${i ? 'n' : ''}">${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.r.map(r => `<tr>${r.map((c, i) => `<td class="${i && /^[−\d(]|^$/.test(c) ? 'n' : i ? 'n" style="white-space:normal' : ''}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function facture(d) {
  if (d.b) return `<div class="fac"><b>${esc(d.de)}</b><em>${esc(d.dt)}</em>${d.tot ? `<hr><p><span>Montant</span><b class="num">${eur(d.tot)} €</b></p>` : ''}</div>`;
  const ht = d.l.reduce((a, l) => a + l[1], 0);
  return `<div class="fac"><p><b>${d.v ? 'Brûlerie Vernay' : esc(d.de)}</b><span>${esc(d.dt)}</span></p><em style="margin:0">${d.av ? 'Avoir' : 'Facture'} ${esc(d.no)}${d.v ? ', pour ' + esc(d.de) : ''}</em><hr>${d.l.map(l => `<p><span>${esc(l[0])}</span><span class="num">${eur(l[1])}</span></p>`).join('')}<hr><p><span>Total HT</span><span class="num">${eur(ht)}</span></p><p><span>${d.tva ? 'TVA ' + String(d.tva).replace('.', ',') + ' %' : 'TVA'}</span><span class="num">${d.tva ? eur(d.tv) : 'aucune'}</span></p><p><b>${d.av ? 'À rembourser' : 'À payer'}</b><b class="num">${eur(ht + d.tv)} €</b></p>${d.note ? `<em>${esc(d.note)}</em>` : ''}</div>`;
}
const MOTIFS = [['', 'Choisis un motif'], ['doublon', 'Doublon'], ['perso', 'Dépense personnelle'], ['incomplet', 'Mentions obligatoires manquantes'], ['periode', 'Mauvaise période']];
const attendu = p => p.x ? `À écarter : ${MOTIFS.find(m => m[0] === p.x)[1].toLowerCase()}.` : `<table><thead><tr><th>Compte</th><th class="n">Débit</th><th class="n">Crédit</th></tr></thead><tbody>${p.e.map(e => `<tr><td>${e[0]} ${esc(nomCompte(e[0]))}</td><td class="n">${e[1] ? eur(e[1]) : ''}</td><td class="n">${e[2] ? eur(e[2]) : ''}</td></tr>`).join('')}</tbody></table>`;
const totaux = L => { const D = L.reduce((a, l) => a + val(l[1]), 0), C = L.reduce((a, l) => a + val(l[2]), 0); return D || C ? `Débit ${eur(D)}, crédit ${eur(C)}. ${Math.abs(D - C) < .01 ? 'Équilibré.' : 'Écart de ' + eur(Math.abs(D - C)) + '.'}` : ''; };
function vMissions() {
  const P = [...new Set(JOURS.map(j => j.p))];
  return `<div class="page"><h1>Tes dossiers</h1><p class="mut" style="margin:10px 0 24px;max-width:62ch">Les dossiers s'ouvrent au fil des journées. Ceux marqués « pour ton objectif » ont été choisis d'après ton profil. Les facultatifs se font quand tu veux.</p>
  ${P.map(p => { const L = JOURS.flatMap((j, a) => j.p === p ? j.i.filter(x => x.k === 'm').map(x => [x, a]) : []), v = L.filter(([x]) => dispo(M[x.id]) || S.m[x.id]?.done); return `<div class="wk ${v.length ? '' : 'lock'}"><div><h2>${esc(p)}</h2><p class="sm mut">${L.filter(([x]) => S.m[x.id]?.done).length} sur ${L.length}</p></div><div>${v.map(([x, a]) => { const m = M[x.id], e = S.m[m.id]; return `<button class="mc" data-a="go" data-id="${m.id}"><span><b>${esc(m.t)}</b><span class="sm mut">${esc(JOURS[a].d.replace(/ \d{4}$/, ''))}${x.o ? ', facultatif' : x.spe ? ', pour ton objectif' : ''}</span></span><span class="tag ${e?.done ? 'ok' : e?.corr ? 'ko' : ''}">${e?.done ? souple(m) ? 'Envoyé' : e.score + '/100' : e?.corr ? 'À corriger' : m.min + ' min'}</span></button>`; }).join('') || '<p class="mut">Pas encore commencé.</p>'}</div></div>`; }).join('')}</div>`;
}
const souple = m => m.id === 'c1' || m.id === 'c2';
const revu = (st, e, i) => juge(st, e.d, i) >= (st.k === 'write' ? 65 : st.k === 'info' ? 100 : st.k === 'xls' ? 88 : 85);
function vPiece(m, i, p, j) {
  const e = ms(m.id), k = i + '.' + j, d = e.d[k] ?? vide(p), c = e.c[i], r = c ? (c.rev || !c.r ? jugePiece(p, d) : c.r[j]) : null;
  return `<div class="pc" data-k="${k}">${facture(p.d)}<div>${p.d.b ? '' : `<div class="seg"><button data-a="mode" data-v="c" aria-pressed="${d.mode === 'c'}">Comptabiliser</button><button data-a="mode" data-v="x" aria-pressed="${d.mode === 'x'}">Écarter</button></div>`}
  ${d.mode === 'x' ? `<select id="x-${m.id}-${k}" data-f="x" aria-label="Motif">${MOTIFS.map(o => `<option value="${o[0]}" ${d.x === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>` : d.mode === 'c' ? `<div class="li sm mut" aria-hidden="true"><span>Compte</span><span style="text-align:right">Débit</span><span style="text-align:right">Crédit</span></div>${d.L.map((l, n) => `<div class="li" data-n="${n}"><input id="l-${m.id}-${k}-${n}-0" data-c="0" inputmode="numeric" aria-label="Compte, ligne ${n + 1}" value="${esc(l[0])}"><input id="l-${m.id}-${k}-${n}-1" data-c="1" aria-label="Débit, ligne ${n + 1}" value="${esc(l[1])}"><input id="l-${m.id}-${k}-${n}-2" data-c="2" aria-label="Crédit, ligne ${n + 1}" value="${esc(l[2])}"><button data-a="del" aria-label="Supprimer la ligne ${n + 1}">×</button><small>${esc(nomCompte(l[0]))}</small></div>`).join('')}<div class="row"><button class="b" data-a="add">Ajouter une ligne</button><span class="sm mut tot">${totaux(d.L)}</span></div>` : '<p class="mut">Décide d\'abord : ce document entre-t-il dans les comptes ?</p>'}
  ${r ? `<div class="fb ${r.s === 1 ? 'ok' : ''}">${r.s === 1 ? '<b>Juste.</b> ' + esc(p.why) : r.msg.map(x => `<div>${esc(x)}</div>`).join('')}${c.rev && r.s < 1 ? `<div style="margin-top:10px"><b>Attendu</b>${attendu(p)}<p style="margin-top:8px">${esc(p.why)}</p><button class="b" style="margin-top:10px" data-a="fix">Corriger mes comptes</button></div>` : ''}</div>` : ''}</div></div>`;
}
function vStep(m, st, i) {
  const e = ms(m.id), c = e.c[i], d = e.d[i]; let b = '';
  if (st.k === 'entry') b = st.pieces.map((p, j) => vPiece(m, i, p, j)).join('');
  if (st.k === 'calc') b = st.f.map((f, j) => { const ok = c && (c.rev || !c.r ? okF(f, d?.[j]) : c.r[j]); return `<div class="cf"><label for="f-${m.id}-${i}-${j}">${esc(f[0])}</label><input id="f-${m.id}-${i}-${j}" data-calc="${j}" value="${esc(d?.[j])}" autocomplete="off"><span class="mut">${esc(f[2])}</span><div class="x" data-x="${j}">${c ? (ok ? `<span style="color:var(--ok)"><b>Juste.</b> ${esc(f[3])}</span>` : `<span style="color:var(--ko)"><b>À revoir.</b> ${c.rev ? `Attendu : ${court(f[1])} ${esc(f[2])}. ${esc(f[3])}` : ''}</span>`) : ''}</div></div>`; }).join('');
  if (st.k === 'pick') { const bon = c && (c.rev || c.r === undefined ? juge(st, e.d, i) === 100 : c.r); b = st.o.map((o, j) => `<label class="ck"><input type="checkbox" id="p-${m.id}-${i}-${j}" data-pick="${j}" ${d?.[j] ? 'checked' : ''}><span>${esc(o[0])}${c?.rev ? ` <b style="color:var(--${o[1] ? 'ok' : 'ko'})">${o[1] ? 'oui' : 'non'}</b>` : ''}</span></label>`).join(''); if (c) b += `<div class="fb ${bon ? 'ok' : ''}">${bon ? '<b>Juste.</b> ' + esc(st.why) : c.rev ? esc(st.why) : "Ta sélection n'est pas encore la bonne."}</div>`; }
  if (st.k === 'write') { const w = d || {}, a = w.ai, n = (w.x || '').trim().split(/\s+/).filter(Boolean).length;
    b = `<div class="wr"><p>${esc(st.brief)}</p>${souple(m) ? `<div class="cle"><b>À mettre dans ton mail</b><ul>${st.rub.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}<label for="w-${m.id}-${i}" class="sm mut">À : ${esc(st.to)}</label><textarea id="w-${m.id}-${i}" data-write ${st.long ? 'style="min-height:360px"' : ''}>${esc(w.x)}</textarea><div class="row"><button class="b" data-a="modele">${w.vu ? "Masquer l'exemple" : 'Voir un exemple' + (sample ? '' : " et m'évaluer")}</button>${w.x ? `<button class="b" data-a="copieia">Copier pour mon IA</button>` : ''}<span class="sm mut cnt">${n} mots</span></div>
    ${a && souple(m) ? `<div class="fb ok"><b>C'est envoyé.</b>${a.bien.length ? `<p style="margin-top:6px">Ce qui marche : ${a.bien.map(x => esc(x.charAt(0).toLowerCase() + x.slice(1))).join(' ; ')}.</p>` : ''}${a.revoir.length ? `<p style="margin-top:6px">Pour tes vrais mails, pense aussi à ceci : ${a.revoir.map(x => esc(x.charAt(0).toLowerCase() + x.slice(1))).join(' ; ')}.</p>` : ''}</div>` : a ? `<div class="fb ${a.note >= 65 ? 'ok' : ''}"><b>${a.note}/100</b><p class="pre">${esc(a.avis)}</p>${a.bien.length ? `<p style="margin-top:8px"><b>Réussi :</b> ${a.bien.map(esc).join(' ; ')}</p>` : ''}${a.revoir.length ? `<p style="margin-top:8px"><b>À reprendre :</b> ${a.revoir.map(esc).join(' ; ')}</p>` : ''}</div>` : ''}
    ${w.vu ? `<details open><summary>Un exemple possible</summary><p class="pre">${esc(st.model)}</p></details>${sample ? '' : `<h3>Coche ce que ton texte contient vraiment</h3>${st.rub.map((r, j) => `<label class="ck"><input type="checkbox" id="s-${m.id}-${i}-${j}" data-self="${j}" ${w.self?.[j] ? 'checked' : ''}><span>${esc(r)}</span></label>`).join('')}`}` : ''}</div>`; }
  if (st.k === 'info') b = `<p class="mut">Passe voir la bonne personne ou appelle-la, puis demande précisément ce qu'il te faut.</p>${st.ids.map(x => { const f = INFOS[x], g = GENS[f.g]; return `<div class="info ${S.inf[x] ? 'ok' : ''}">${face(f.g)}<div><b>${esc(f.t)}</b><p class="sm">${S.inf[x] ? esc(g.n.split(' ')[0]) + ' : ' + esc(f.x) : esc(f.d)}</p></div>${S.inf[x] ? I('ok') : `<span class="row">${g.ext ? '' : `<a class="b" href="#l-${f.g}">Passer le voir</a>`}<a class="b p" href="#t-${f.g}">Appeler</a></span>`}</div>`; }).join('')}`;
  if (st.k === 'xls') { const w = d || {};
    b = `<p class="pcm">Ce fichier se travaille mieux sur un ordinateur. Tu peux continuer les autres étapes ici et le rendre plus tard.</p><div class="att" style="margin:14px 0"><div><b>${esc(st.f)}.xlsx</b><div class="sm">Compatible Excel 2013. Commence par l'onglet « Lisez-moi ».</div></div><button class="b p" data-a="tele" data-id="${st.f}">Télécharger</button></div>
    <label class="depot" id="depot-${m.id}-${i}">${I('pj', 26)}<b>${w.nom ? esc(w.nom) : 'Dépose ton fichier terminé'}</b><span class="sm">${w.nom ? 'Touche pour le remplacer' : 'ou touche ici pour le choisir, au format .xlsx'}</span><input type="file" id="x-${m.id}-${i}" data-xls accept=".xlsx"></label>
    ${w.err ? `<div class="fb">${esc(w.err)}</div>` : ''}${w.nom && !/_v\d/i.test(w.nom) ? '<p class="sm mut" style="margin-top:8px">Rappel de la charte : un nom de fichier porte un numéro de version, par exemple _v1.</p>' : ''}
    ${w.v ? `<div class="scroll" style="margin-top:14px"><table><thead><tr><th>Lu dans l'onglet Réponses</th><th class="n">Ta valeur</th>${c ? '<th>Retour</th>' : ''}</tr></thead><tbody>${st.r.map((q, j) => { const x = w.v[q[1]], ok = c && (c.rev || !c.r ? okX(q, x) : c.r[j]); return `<tr><td>${esc(q[0])}</td><td class="n">${x == null || x === '' ? 'vide' : typeof x === 'number' ? court(q[3] === '%' && Math.abs(x) <= 1.5 ? x * 100 : x) + ' ' + esc(q[3]) : esc(x)}</td>${c ? `<td style="color:var(--${ok ? 'ok' : 'ko'})"><b>${ok ? 'Juste' : 'À revoir'}</b>${c.rev && !ok ? '. Attendu : ' + (typeof q[2] === 'number' ? court(q[2]) + ' ' + esc(q[3]) : 'voir ci-contre') : ''}${(ok || c.rev) && q[4] ? '. ' + esc(q[4]) : ''}</td>` : ''}</tr>`; }).join('')}</tbody></table></div>` : ''}
    ${c && w.v && !formules(st, w) ? `<div class="fb">${st.plan ? "L'onglet Plan doit contenir des formules reliées à l'onglet Hypothèses, pas des valeurs tapées." : 'Je ne vois presque aucune formule : on ne peut pas vérifier comment tu as trouvé tes chiffres.'}</div>` : ''}${w.avis ? `<div class="fb ok"><b>En ouvrant ton fichier</b><p class="pre">${esc(w.avis)}</p></div>` : ''}`; }
  return `<section class="step" data-i="${i}"><div class="row" style="justify-content:space-between"><h2>${esc(st.t)}</h2>${c && !souple(m) ? `<span class="tag ${c.s >= 60 ? 'ok' : 'ko'}">${Math.round(c.s)}/100</span>` : ''}</div>${b}${st.k !== 'write' && st.k !== 'info' && c && !c.rev && !revu(st, e, i) ? '<div class="row" style="margin-top:16px"><button class="b" data-a="rev">Voir la correction</button></div>' : ''}</section>`;
}
function vMission(m) {
  const e = ms(m.id), occ = occupe['e-' + m.id], v = (e.v || 0) + 1, qui = m.id === 'c1' || m.id === 'c2' ? 'Inès' : m.de === 'karim' ? 'Karim' : 'Hélène', j = JOURS[PLACE[m.id][0]];
  return `<div class="page"><a href="#bureau" class="b" style="display:inline-block;text-decoration:none;line-height:26px">Retour au bureau</a><h1 style="margin-top:18px">${esc(m.t)}</h1><div class="who">${face(m.de)}<div><b>${esc(GENS[m.de].n)}</b><div class="sm mut">${esc(j.d)}, environ ${m.min} min</div></div></div><p class="pre" style="max-width:68ch">${esc(m.mail)}</p>
  ${e.corr && !e.done ? `<div class="fb" style="margin-top:20px"><b>Version ${e.v} à corriger</b>${e.corr.map(c => `<div>${esc(c)}</div>`).join('')}</div>` : ''}
  <details ${e.v || e.done || Object.keys(e.d).length || PLACE[m.id][0] >= JOURS.findIndex(j => /^Janvier/.test(j.p)) ? '' : 'open'}><summary>Rappel de cours</summary><dl style="margin:0">${m.cours.map(c => `<dt>${esc(c[0])}</dt><dd>${esc(c[1])}</dd>`).join('')}</dl></details>
  ${m.docs ? `<div class="docs">${m.docs.map(tab).join('')}</div>` : ''}${m.steps.some(s => s.k === 'calc' || s.k === 'entry') ? '<p class="sm mut" style="margin-top:18px">Tu peux calculer dans les cases, par exemple 4200*5,5%.</p>' : ''}
  ${m.steps.map((s, i) => vStep(m, s, i)).join('')}
  <div class="end"><div><h2>${e.done ? souple(m) ? 'Envoyé' : `Validé : ${e.score}/100` : e.v ? `Renvoyer la version ${v}` : `Envoyer à ${qui}`}</h2><p class="sm">${e.done ? souple(m) ? 'Rien à refaire. Tu peux passer à la suite.' : 'Le retour est dans tes mails.' : souple(m) ? (m.id === 'c1' ? 'Cette étape est facultative et n\'est pas notée.' : 'Inès corrigera avec toi si besoin. Rien n\'est noté ici.') : occ ? `${qui} lit ton travail…` : e.v ? 'Reprends les points signalés, puis renvoie.' : `${qui} te renverra tes erreurs à corriger, comme au bureau. La première version compte le plus.`}</p></div><div class="row">${e.done ? '<button class="b" data-a="reset">Refaire</button><a class="b p" style="text-decoration:none;line-height:26px" href="#bureau">Retour au bureau</a>' : `<button class="b p" data-a="envoyer" ${occ ? 'disabled' : ''}>${occ ? 'Lecture en cours…' : 'Envoyer'}</button>`}</div></div></div>`;
}
async function envoyer(m) {
  const e = ms(m.id), v = (e.v || 0) + 1, k = 'e-' + m.id;
  for (const [i, st] of m.steps.entries()) { if (st.k !== 'write') continue; const w = e.d[i] || {}, n = (w.x || '').trim().split(/\s+/).filter(Boolean).length; if (n < (souple(m) ? 4 : 20)) return toast(`« ${st.t} » : écris d'abord ton texte.`); if (!sample && !w.self?.some(Boolean)) return toast(aiReady ? "Ouvre l'exemple et évalue ton texte avant d'envoyer." : 'Connexion en cours, réessaie dans un instant.'); }
  for (const [i, st] of m.steps.entries()) { if (st.k === 'info' && juge(st, e.d, i) < 100) return toast('Il te manque encore des informations à demander.'); if (st.k === 'xls' && !e.d[i]?.v) return toast("Dépose d'abord ton fichier Excel."); }
  if (!m.steps.some((st, i) => st.k === 'write' || st.k === 'xls' || (st.k === 'entry' ? st.pieces.some((p, j) => e.d[i + '.' + j]?.mode === 'x' || lignes(e.d[i + '.' + j]).length) : e.d[i]?.some(Boolean)))) return toast('Ton dossier est encore vide.');
  occupe[k] = 1; render(true);
  for (const [i, st] of m.steps.entries()) if (st.k === 'write' && sample && !(e.d[i].ai?.x === e.d[i].x)) { if (!await relire(m, i)) { delete occupe[k]; return render(true); } }
  for (const [i, st] of m.steps.entries()) if (st.k === 'xls' && sample) await avisFichier(m, st, e.d[i]);
  const malus = 1 - Math.min(.3, .1 * (v - 1)), corr = [];
  m.steps.forEach((st, i) => { const n = juge(st, e.d, i), a = e.c[i], ok = souple(m) || revu(st, e, i) || (st.k === 'write' && v >= 3);
    e.c[i] = { ...a, n: v, s: Math.max(a?.s || 0, a?.rev ? 0 : n * malus), r: st.k === 'entry' ? st.pieces.map((p, j) => jugePiece(p, e.d[i + '.' + j])) : st.k === 'calc' ? st.f.map((f, j) => okF(f, e.d[i]?.[j])) : st.k === 'pick' ? n === 100 : st.k === 'xls' ? st.r.map(q => okX(q, e.d[i].v[q[1]])) : undefined };
    if (souple(m) && n < 100 && st.k !== 'write') e.c[i].rev = 1;
    if (!ok) { const nb = st.k === 'entry' ? e.c[i].r.filter(r => r.s < 1).length + ' écriture(s) à revoir' : st.k === 'calc' ? st.f.filter((f, j) => !e.c[i].r[j]).map(f => f[0].toLowerCase()).slice(0, 4).join(', ') : st.k === 'pick' ? 'la sélection est à revoir' : st.k === 'xls' ? [...st.r.filter((q, j) => !e.c[i].r[j]).map(q => q[0].toLowerCase()), ...(formules(st, e.d[i]) ? [] : ['des formules sont attendues'])].slice(0, 4).join(', ') : (e.d[i].ai?.revoir || []).slice(0, 2).join(' ; ') || 'à compléter'; corr.push(`${st.t} : ${nb}`); } });
  e.v = v; delete occupe[k];
  if (corr.length) { e.corr = corr; save(m.id); render(); toast('Nouveau mail : des corrections à faire.'); }
  else { e.done = Date.now(); e.score = note(m); delete e.corr; save(m.id); if (souple(m)) { render(); main.scrollTop = 0; scrollTo(0, 0); return toast(m.id === 'c1' ? 'Mail envoyé.' : 'Envoyé à Inès.'); } location.hash = 'bureau'; render(); toast(`Validé : ${e.score}/100. Le retour est dans tes mails.`); }
}
/* ---------- fichiers Excel ---------- */
let lib = null;
const xl = () => lib ??= new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'xlsx.js'; s.onload = () => ok(XLSX); s.onerror = () => { lib = null; ko(new Error('lecteur Excel')); }; document.head.append(s); });
// Aperçu texte d'un classeur, formules comprises, pour que les collègues puissent le lire
function apercu(wb, max = 5000) {
  let t = ''; for (const n of wb.SheetNames) { if (n === 'Lisez-moi') continue; const w = wb.Sheets[n]; t += `\n## Onglet ${n} (${w['!ref'] || 'vide'})\n`; let k = 0; for (const a in w) { if (a[0] === '!' || k++ > 90) continue; t += `${a}: ${w[a].f ? '=' + w[a].f + ' -> ' : ''}${String(w[a].v ?? '').slice(0, 40)}; `; } if (t.length > max) break; }
  return t.slice(0, max);
}
async function telecharger(n) {
  if (!dl) return toast(window.claude?.use ? "Le téléchargement n'est pas disponible ici. Ouvre la page dans un navigateur, sur ton PC." : 'Le téléchargement marche dans claude.ai.');
  try { const r = await fetch('files/' + n + '.txt'); if (!r.ok) throw new Error(r.status); const o = Uint8Array.from(atob((await r.text()).trim()), c => c.charCodeAt(0)); await dl.save({ filename: n + '.xlsx', data: new Blob([o], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }) }); toast('Fichier téléchargé.'); }
  catch (e) { console.warn(e); if (e?.code !== 'declined' && e?.code !== 'dismissed') toast("Le téléchargement n'a pas abouti. Réessaie."); }
}
async function lireRendu(m, i, file) {
  const st = m.steps[i], e = ms(m.id), w = { nom: file.name };
  try {
    const X = await xl(), wb = X.read(await file.arrayBuffer(), { cellFormula: true }), rep = wb.Sheets['Réponses'] || wb.Sheets[wb.SheetNames.find(n => /r[ée]ponses/i.test(n))];
    if (!rep) w.err = "Je ne trouve pas l'onglet « Réponses » dans ce fichier.";
    else { w.v = {}; for (const q of st.r) { const c = rep[q[1]]; w.v[q[1]] = c?.t === 'e' ? 'erreur ' + (c.w || '') : c?.v ?? ''; }
      w.nf = 0; for (const n of wb.SheetNames) for (const a in wb.Sheets[n]) if (a[0] !== '!' && wb.Sheets[n][a].f) w.nf++;
      if (st.plan) { w.fp = {}; for (const c of st.plan) w.fp[c] = /[A-Z]\$?\d/.test(wb.Sheets.Plan?.[c]?.f || '') ? 1 : 0; }
      w.txt = apercu(wb, 3500); if (st.r.every(q => w.v[q[1]] === '')) w.err = "L'onglet Réponses est vide. As-tu enregistré le fichier après l'avoir rempli ?"; }
  } catch (x) { console.warn(x); w.err = "Je n'arrive pas à ouvrir ce fichier. Enregistre-le au format .xlsx et réessaie."; }
  e.d[i] = w; save(m.id); render(true); if (!w.err) toast('Fichier reçu. Vérifie les valeurs lues, puis envoie.');
}
async function joindre(id, file) {
  try { let txt; if (/\.xlsx?$/i.test(file.name)) txt = apercu((await xl()).read(await file.arrayBuffer(), { cellFormula: true }), 4000); else txt = (await file.text()).slice(0, 4000); joint[id] = { nom: file.name, txt }; render(true); } catch (e) { console.warn(e); toast("Je n'arrive pas à lire ce fichier."); }
}
/* ---------- comptes ---------- */
function livres() {
  const A = [], R = [];
  for (const m of MISSIONS) m.steps.forEach((st, i) => { if (st.k !== 'entry' || !S.m[m.id]?.c[i]) return;
    st.pieces.forEach((p, j) => { const d = S.m[m.id].d[i + '.' + j], o = { m: m.id, k: i + '.' + j, dt: p.d.dt, lib: p.d.no ? `${p.d.de}, ${p.d.no}` : p.d.de };
      if (d?.mode === 'c' && lignes(d).length) A.push({ ...o, L: lignes(d).map(l => [String(l[0]).trim(), val(l[1]), val(l[2])]) });
      if (!p.x) R.push({ ...o, L: p.e }); }); });
  return [A, R];
}
const effet = (J, f, s = 1) => J.reduce((a, e) => a + e.L.reduce((b, l) => b + (f.test(l[0]) ? s * (l[1] - l[2]) : 0), 0), 0);
let cpt = null;
function vComptes() {
  const [A, R] = livres();
  if (!A.length) return `<div class="page"><h1>Tes comptes</h1><p style="margin-top:14px;max-width:60ch">Aucune écriture pour l'instant. Dès que tu auras envoyé ta première mission de saisie, ton journal et ta balance apparaîtront ici, avec tes erreurs éventuelles et leur effet en euros.</p><a class="b p" style="display:inline-block;margin-top:18px;text-decoration:none;line-height:26px" href="#missions">Ouvrir la première mission de saisie</a></div>`;
  const B = {}; A.forEach(e => e.L.forEach(l => { const b = B[l[0]] ??= { d: 0, c: 0, L: [] }; b.d += l[1]; b.c += l[2]; b.L.push([e, l]); }));
  const K = Object.keys(B).sort(), k = [['Résultat', /^[67]/, -1], ['Banque', /^512/, 1], ['TVA', /^445/, -1]];
  const D = K.reduce((a, c) => a + B[c].d, 0), C = K.reduce((a, c) => a + B[c].c, 0);
  return `<div class="page"><h1>Tes comptes</h1><p class="mut" style="margin-top:10px;max-width:64ch">Ce que tes écritures disent de l'entreprise, justes ou non. Seuls les mouvements que tu as passés figurent ici, pas les soldes d'ouverture.</p>
  <div class="kp">${k.map(([t, f, s]) => { const a = effet(A, f, s), g = a - effet(R, f, s); return `<div><span class="sm">${t === 'TVA' ? 'TVA due' : 'Effet sur : ' + t.toLowerCase()}</span><b class="num">${eur(a)} €</b><span class="sm" style="color:var(--${Math.abs(g) < .01 ? 'ok' : 'ko'})">${Math.abs(g) < .01 ? 'Conforme à la référence' : 'Erreur de ' + (g > 0 ? '+' : '') + eur(g) + ' €'}</span></div>`; }).join('')}</div>
  <h2>Balance</h2><p class="sm mut">Touche un compte pour ouvrir son grand livre.</p><div class="scroll"><table><thead><tr><th>Compte</th><th class="n">Débit</th><th class="n">Crédit</th><th class="n">Solde</th></tr></thead><tbody>${K.map(c => `<tr><td><button data-a="cpt" data-id="${esc(c)}" style="text-align:left;padding:4px 0;min-height:36px"><b>${esc(c)}</b> ${esc(nomCompte(c))}</button></td><td class="n">${eur(B[c].d)}</td><td class="n">${eur(B[c].c)}</td><td class="n">${eur(Math.abs(B[c].d - B[c].c))} ${B[c].d - B[c].c > .004 ? 'D' : B[c].d - B[c].c < -.004 ? 'C' : ''}</td></tr>${cpt === c ? B[c].L.map(([e, l]) => `<tr class="sm" style="background:var(--soft)"><td style="padding-left:14px">${esc(e.dt)}, ${esc(e.lib)}</td><td class="n">${l[1] ? eur(l[1]) : ''}</td><td class="n">${l[2] ? eur(l[2]) : ''}</td><td></td></tr>`).join('') : ''}`).join('')}<tr><td><b>Total</b></td><td class="n"><b>${eur(D)}</b></td><td class="n"><b>${eur(C)}</b></td><td class="n">${Math.abs(D - C) < .01 ? 'Équilibrée' : 'Écart ' + eur(Math.abs(D - C))}</td></tr></tbody></table></div>
  <section><h2>Journal</h2><div class="scroll"><table><tbody>${A.map(e => `<tr><td colspan="3" style="padding-top:16px"><b>${esc(e.dt)}</b> ${esc(e.lib)}</td></tr>${e.L.map(l => `<tr><td style="padding-left:${l[2] ? 32 : 12}px">${esc(l[0])} ${esc(nomCompte(l[0]))}</td><td class="n">${l[1] ? eur(l[1]) : ''}</td><td class="n">${l[2] ? eur(l[2]) : ''}</td></tr>`).join('')}`).join('')}</tbody></table></div></section></div>`;
}
let q = '';
const sansAcc = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const vListe = () => { const w = sansAcc(q.trim()), L = Object.entries(COMPTES).sort((a, b) => a[0].localeCompare(b[0])).filter(([c, n]) => !w || (/^\d+$/.test(w) ? c.startsWith(w) : sansAcc(n).includes(w))); return Object.entries(CLASSES).map(([k, [t, d]]) => { const X = L.filter(([c]) => c[0] === k); return X.length ? `<details class="cl" name="${w ? '' : 'classe'}" ${w ? 'open' : ''}><summary><strong>${k}</strong><span><b>${t}</b><small>${d}</small></span><em>${X.length}</em></summary><div>${X.map(([c, n]) => `<p><b class="num">${c}</b><span>${esc(n)}</span>${UTILES.has(c) ? '<i>dans ton stage</i>' : ''}</p>`).join('')}</div></details>` : ''; }).join('') || '<p class="mut" style="padding:14px 0">Aucun compte trouvé. Essaie un mot plus court.</p>'; };
const vMemento = () => `<div class="page mem"><h1>Le mémento</h1><p class="mut" style="margin-top:8px;max-width:62ch">À garder sous la main pendant tes dossiers.</p><div class="row som">${[['ecr', 'Écritures expliquées'], ['cpt', 'Numéros de compte'], ['for', 'Formules']].map(([i, t]) => `<button class="b" data-a="vers" data-v="m-${i}">${t}</button>`).join('')}</div>
<section id="m-ecr"><h2>Les écritures, pas à pas</h2><div class="regle"><p><b>Une écriture a toujours deux côtés, et les deux totaux sont égaux.</b></p><p>Pour la banque, les clients et les charges : ce qui augmente va au <b>débit</b> (colonne de gauche). Pour les dettes et les ventes : ce qui augmente va au <b>crédit</b> (colonne de droite).</p></div>${TYPES.map(([t, s, L], i) => `<details class="ty" name="type" ${i ? '' : 'open'}><summary>${t}</summary><p>${s}</p><div class="scroll"><table><thead><tr><th>Compte</th><th class="n">Débit</th><th class="n">Crédit</th></tr></thead><tbody>${L.map(([c, d, m, x]) => `<tr><td><b>${c} ${esc(COMPTES[c])}</b><br><span class="mut">${x}</span></td><td class="n">${d === 'd' ? eur(m) : ''}</td><td class="n">${d === 'c' ? eur(m) : ''}</td></tr>`).join('')}</tbody></table></div></details>`).join('')}</section>
<section id="m-cpt"><h2>Trouver un numéro de compte</h2><p class="mut" style="max-width:62ch">${Object.keys(COMPTES).length} comptes courants en entreprise, à jour du plan comptable français actuel. Le premier chiffre donne la famille.</p><input id="q" type="search" style="margin:14px 0;max-width:420px" placeholder="Numéro ou nom, par exemple TVA" aria-label="Chercher un compte" value="${esc(q)}"><div id="lc">${vListe()}</div></section>
<section id="m-for"><h2>Les formules, avec un exemple</h2>${Object.entries(CALCULS).map(([g, L]) => `<h3>${g}</h3><div class="fo">${L.map(([n, d, f, x]) => `<div><b>${n}</b><p>${d}</p><p class="ff">${f}</p><p class="mut">${x}</p></div>`).join('')}</div>`).join('')}</section></div>`;

/* ---------- bilan ---------- */
const moy = L => L.length ? Math.round(L.reduce((a, b) => a + b, 0) / L.length) : null;
const MOIS = { Candidature: 'Sept.', 'Octobre : comprendre': 'Oct.', 'Novembre : mesurer': 'Nov.', 'Décembre : prévoir': 'Déc.', 'Janvier et février : expliquer': 'Janv. et févr.' };
const mot2 = v => v >= 85 ? 'Solide' : v >= 70 ? 'Bien engagé' : v >= 55 ? 'En progrès' : 'À reprendre';
function vBilan() {
  const F = JOURS.flatMap((j, a) => j.i.filter(x => x.k === 'm' && S.m[x.id]?.done && !souple(M[x.id])).map(x => ({ m: M[x.id], e: S.m[x.id], a, spe: x.spe }))), sc = s => F.filter(f => s.includes(f.m.s)), no = L => moy(L.map(f => f.e.score)), ap = Object.entries(S.ap).filter(([k, a]) => k !== 'coach' && a.note != null), imp = Object.entries(S.imp), fini = S.ap.soutenance?.ok, P = POSTES[S.profil?.objectif] || POSTES.cdg, nb = (n, x, y = x + 's') => `${n} ${n > 1 ? y : x}`;
  const ecr = F.flatMap(f => f.m.steps.map((s, i) => s.k === 'write' ? ms(f.m.id).c[i]?.s : null)).filter(x => x != null), xl = F.filter(f => f.m.steps[0].k === 'xls'), prem = F.filter(f => (f.e.v || 1) === 1).length;
  const G = [['Coûts et décisions', no(sc([3])), nb(sc([3]).length, 'dossier')], ['Budget et prévisions', no(sc([4])), nb(sc([4]).length, 'dossier')], ['Analyse des écarts', no(sc([6])), nb(sc([6]).length, 'dossier')], ['Reporting', no(sc([7])), nb(sc([7]).length, 'dossier')], ['Comptabilité et banque', no(sc([0, 1, 2, 5])), nb(sc([0, 1, 2, 5]).length, 'dossier')], ['Écrire clairement', moy(ecr), nb(ecr.length, 'texte')], ['Parler et convaincre', moy(ap.map(([, a]) => a.note)), nb(ap.length, 'échange')], ['Excel', no(xl), nb(xl.length, 'classeur')], ['Réflexes au bureau', moy(imp.map(([, x]) => x.n)), nb(imp.length, 'imprévu')]];
  const vu = G.filter(g => g[1] != null).sort((a, b) => b[1] - a[1]), avenir = G.filter(g => g[1] == null), N = no(F), h = F.slice(0, Math.ceil(F.length / 2)), t = F.slice(Math.ceil(F.length / 2)), dv = F.length >= 4 ? no(t) - no(h) : null;
  const recit = !vu.length ? "Tu n'as pas encore rendu de dossier noté. Ta fiche se remplira au fil des journées : notes, points forts, retours de l'équipe, et ce que tu pourras raconter à un recruteur." : [`${F.length ? `Tu as rendu ${nb(F.length, 'dossier')}${N != null ? `, avec ${N} sur 100 en moyenne` : ''}.` : ''} Ton point fort : ${vu[0][0].toLowerCase()}, à ${vu[0][1]}.`, vu.length > 1 && vu.at(-1)[1] < 80 ? `Ce qui mérite le plus d'attention : ${vu.at(-1)[0].toLowerCase()}, à ${vu.at(-1)[1]}.` : '', dv == null ? '' : dv >= 4 ? `Tu progresses : tes derniers dossiers valent ${dv} points de plus que les premiers.` : dv <= -4 ? 'Tes derniers dossiers sont un peu moins bien notés : ils sont aussi plus difficiles.' : 'Tes notes sont régulières du début à maintenant.'].filter(Boolean).join(' ');
  const gens = ['helene', 'karim', 'thomas', 'nadia', 'solene', 'ines'].filter(g => S.vu[g]), dit = g => { const v = rel(g), L = F.filter(f => f.m.de === g), a = ap.filter(([k]) => (APPELS[k].avec || [APPELS[k].de]).includes(g)); return v < 0 ? ['Sur la réserve', S.rel[g].w] : v > 0 ? ['En confiance', 'Votre dernier échange a compté.'] : L.length ? ['Travaille avec toi', `${nb(L.length, 'dossier')} pour ${/^[AEIOUYH]/.test(GENS[g].n) ? 'elle' : GENS[g].n.split(' ')[0]}${a.length ? `, ${nb(a.length, 'échange')}` : ''}.`.replace('pour elle', 'ensemble')] : ['Te connaît encore peu', 'Passe la voir ou appelle.'.replace('la voir', /karim|thomas/.test(g) ? 'le voir' : 'la voir')]; };
  const choix = imp.map(([k, x]) => ({ x: IMPREVUS[k], c: IMPREVUS[k].c[x.c], n: x.n })), trav = [...ap.filter(([, a]) => a.revoir?.length).map(([k, a]) => [APPELS[k].t, a.revoir.slice(0, 2), 'a-' + k]), ...F.filter(f => f.e.score < 70).map(f => [f.m.t, [`${f.e.score} sur 100${(f.e.v || 1) > 1 ? `, en ${f.e.v} versions` : ''}. Relis la correction à froid : c'est là que ça s'ancre.`], f.m.id])].slice(0, 4);
  const col = F.length ? `<div class="graph" role="img" aria-label="Notes de ${F.length} dossiers, de ${Math.min(...F.map(f => f.e.score))} à ${Math.max(...F.map(f => f.e.score))} sur 100"><div class="gy" aria-hidden="true"><span style="bottom:100%">100</span><span style="bottom:50%">50</span><span style="bottom:0">0</span></div><div class="gx">${Object.keys(MOIS).map(p => { const L = F.filter(f => JOURS[f.a].p === p); return L.length ? `<div class="gm" style="flex:${L.length} 1 0;max-width:${L.length * 28 + 4}px"><div class="gc">${L.map(f => `<a href="#${f.m.id}" style="--h:${f.e.score}%" data-n="${f.e.score}" data-t="${esc(f.m.t)}" aria-label="${esc(f.m.t)}, ${f.e.score} sur 100"><i></i></a>`).join('')}</div><small>${MOIS[p]}</small></div>` : ''; }).join('')}</div></div><p class="gt mut" id="gt">Touche une barre pour voir le dossier.</p>` : '';
  return `<div class="page bil"><div class="bh">${`<img src="img/${avatar(S.profil?.av)}.webp?3" alt="">`}<div><p>Stagiaire en ${esc(P.en)}, Brûlerie Vernay</p><h1>${fini ? `${esc(ME)}, ta fiche de fin de stage` : `${esc(ME)}, où tu en es`}</h1><p class="rc">${recit}</p></div></div>
  <div class="chif"><div><b>${S.j + 1}<small> sur ${JOURS.length}</small></b><span>journées</span></div><div><b>${F.length}</b><span>dossiers rendus</span></div><div><b>${F.length ? prem : '–'}</b><span>validés du premier coup</span></div><div><b>${ap.filter(([, a]) => a.ok).length}</b><span>entretiens et réunions</span></div></div>
  ${col ? `<section><h2>Tes notes, dossier après dossier</h2>${col}</section>` : ''}
  ${vu.length ? `<section><h2>Ce que tu sais faire</h2><div class="comp">${vu.map(([t, v, d]) => `<div><span><b>${t}</b><small>${d}</small></span><i style="--w:${v}%"></i><strong class="num">${v}</strong><em>${mot2(v)}</em></div>`).join('')}</div>${avenir.length ? `<p class="mut" style="margin-top:14px">À découvrir dans la suite du stage : ${avenir.map(g => g[0].toLowerCase()).join(', ')}.</p>` : ''}</section>` : ''}
  ${gens.length ? `<section><h2>Ce que l'équipe retient de toi</h2><div class="avis">${gens.map(g => { const [a, b] = dit(g); return `<div>${face(g)}<div><b>${esc(GENS[g].n)}</b><strong>${a}</strong><p>${esc(MAJ(b))}</p></div></div>`; }).join('')}</div></section>` : ''}
  ${choix.length ? `<section><h2>Les moments où tu as dû choisir</h2><div class="mom">${choix.map(({ x, c, n }) => `<div><span class="tag ${n >= 80 ? 'ok' : n < 50 ? 'ko' : ''}">${n >= 80 ? 'Bon réflexe' : n >= 50 ? 'Ça passe' : 'À revoir'}</span><h3>${esc(x.t)}</h3><p><b>Ton choix.</b> ${esc(c[0])}</p><p><b>La suite.</b> ${esc(c[2])}</p></div>`).join('')}</div></section>` : ''}
  ${trav.length ? `<section><h2>Par où progresser</h2><div class="trav">${trav.map(([t, L, h]) => `<a href="#${h}"><b>${esc(t)}</b><ul>${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul><span>Relire</span></a>`).join('')}</div></section>` : ''}
  <section class="rec"><h2>Ce que tu peux raconter à un recruteur</h2>${F.filter(f => f.m.s !== 8).length ? `<ul>${F.filter(f => f.m.s !== 8).sort((a, b) => (b.spe || 0) - (a.spe || 0) || b.e.score - a.e.score).map(f => `<li>${I('ok', 20)}<span>${esc(f.m.cv)}</span></li>`).join('')}</ul><div class="row"><button class="b p" data-a="copy">Copier la liste</button><button class="b" data-a="imprimer">Imprimer ma fiche</button></div>` : '<p>La liste se remplira avec tes dossiers validés.</p>'}<p class="sm" style="margin-top:14px;max-width:64ch">Entreprise, personnes et chiffres sont fictifs. Sur un CV, présente ce travail comme un entraînement sur cas pratique, pas comme un stage.</p></section>
  ${fini ? `<section class="suite2"><h2>Et maintenant, un autre stage ?</h2><p>Tu connais la maison. Postule à un autre poste à la Brûlerie Vernay : nouvelle offre, nouvel entretien, d'autres dossiers. Ta note de ce stage est gardée.</p><div class="row">${Object.keys(OBJ).filter(o => o !== S.profil.objectif).map(o => `<button class="b" data-a="autre" data-v="${o}">${OBJ[o]}</button>`).join('')}</div></section>` : ''}
  ${S.hist?.length ? `<section><h2>Tes stages terminés</h2><div class="comp">${S.hist.map(h => `<div><span><b>${OBJ[h.o]}</b><small>${nb(h.d, 'dossier')}</small></span><i style="--w:${h.n}%"></i><strong class="num">${h.n}</strong><em>${mot2(h.n)}</em></div>`).join('')}</div></section>` : ''}
  <details class="raz"><summary>Recommencer depuis le début</summary><p class="mut">Efface tout le stage, candidature comprise. Ton prénom et ton avatar sont gardés.</p><button class="b" style="margin-top:10px" data-a="zero">${zero ? 'Confirmer : tout effacer' : 'Recommencer le stage'}</button></details></div>`;
}
/* Sonnerie, tonalité et nouveau message. Le navigateur n'autorise le son qu'après un premier geste. */
const SON = new Audio(); let sonNom = '', sonTours = 0, sonCle = '';
function sonner(n, tours = 1) { sonNom = n; sonTours = tours; if (!voix) return; SON.src = `sons/${n}.mp3`; SON.play().catch(() => {}); }
SON.onended = () => { if (--sonTours > 0) { SON.currentTime = 0; SON.play().catch(() => {}); } else sonNom = ''; };
function silence() { sonNom = ''; sonTours = 0; SON.pause(); }
addEventListener('pointerdown', e => { if (sonNom === 'sonnerie' && SON.paused && sonTours > 0 && !e.target.closest?.('#guide')) SON.play().catch(() => {}); });
function alerter(x) { const k = x?.k || ''; if (k === sonCle) return; sonCle = k; const tel = /^Ton téléphone/.test(x?.t || ''); if (!tel && sonNom === 'sonnerie') silence(); if (tel) sonner('sonnerie', 6); else if (x?.mail) sonner('message'); }
/* Inès, dans le coin : ce qui vient d'arriver et ce qui attend */
let vuGuide = '', ouvert = false;
function nouvelles() {
  if (!S.profil || S.tr) return []; const j = J(), v = embauche() ? 1 : 0, L = [], nl = mails().filter(x => !S.read[x.id] && x.mi?.id !== vue()), de = g => { const p = GENS[g].n.split(' ')[0]; return (/^[AEIOUYÉHI]/.test(p) ? "d'" : 'de ') + p; };
  j.i.forEach((x, n) => { if (x.k === 'imp' && !fait(x) && arrivee(S.j, n)) { const q = IMPREVUS[x.id]; L.push({ k: 'imp' + x.id, h: 'i-' + x.id, t: q.canal === 'tel' ? 'Ton téléphone sonne !' : `${q.t}.`, d: q.canal === 'tel' ? (q.num || GENS[q.de].n) : 'Ça ne peut pas attendre.', b: q.canal === 'tel' ? 'Décrocher' : 'Voir', pop: 1 }); } });
  if (nl.length) { const x = nl[0]; L.push({ k: 'mail' + nl.map(m => m.id).join(), h: 'mail', id: x.id, t: nl.length > 1 ? `${v ? 'Tu as' : 'Vous avez'} ${nl.length} mails non lus.` : `${v ? 'Tu as' : 'Vous avez'} reçu un mail ${de(x.de)}.`, d: `« ${x.s} »`, b: 'Lire', pop: 1, mail: 1 }); }
  MISSIONS.filter(m => S.m[m.id]?.corr && !S.m[m.id].done && PLACE[m.id]).forEach(m => L.push({ k: 'corr' + m.id + S.m[m.id].v, h: m.id, t: 'Un dossier est revenu avec des corrections.', d: m.t, b: 'Corriger', pop: 1 }));
  if (jourFini() && S.j < JOURS.length - 1) L.push({ k: 'fin' + S.j, h: 'bureau', t: v ? 'Ta journée est bouclée.' : 'Tout est en ordre pour aujourd\'hui.', d: v ? 'Tu peux la terminer, ou avancer un dossier facultatif.' : 'Vous pouvez passer à la suite.', b: 'Aller au bureau', pop: 1 });
  else { const n = j.i.findIndex((x, n) => !x.o && !fait(x) && arrivee(S.j, n)), x = j.i[n]; if (x && !/imp|mail/.test(x.k)) { const [t, d, , h] = infos(x); L.push({ k: 'suite' + x.id, h, t: v ? 'Ta prochaine étape' : 'Votre prochaine étape', d: `${t}, ${MAJ(d).toLowerCase()}`, b: 'Y aller' }); } }
  return L;
}
function guide() {
  const g = $('#guide'), v = vue(), nu = document.body.classList.contains('nu'); if (nu || S.tr || /^[at]-/.test(v)) { if (sonNom === 'sonnerie') silence(); g.innerHTML = ''; ouvert = false; return; }
  const L = nouvelles().filter(x => x.h !== v || x.mail && v !== 'mail').filter(x => !(x.mail && v === 'mail')), p = L.find(x => x.pop && vuGuide.split('|').indexOf(x.k) < 0), nb = L.filter(x => x.pop).length, lien = x => `<div class="gl"><b>${esc(x.t)}</b><span>${esc(x.d)}</span><a class="b p" href="#${x.h}" data-a="${x.id ? 'lire' : 'guideva'}" data-id="${x.id || ''}">${x.b}</a></div>`;
  g.innerHTML = `${ouvert ? `<div class="gb" role="dialog" aria-label="Inès t'aide à t'y retrouver"><button class="gx0" data-a="guidex" aria-label="Fermer">×</button><p class="gn">Inès</p>${L.length ? L.slice(0, 3).map(lien).join('') : `<div class="gl"><b>Rien de nouveau.</b><span>${embauche() ? 'Tu es à jour.' : 'Vous êtes à jour.'}</span></div>`}<div class="gr"><a href="#bilan">Mon bilan</a><a href="#memento">Mémento</a><a href="#profil">Mon profil</a><a href="#accueil">Page d'accueil du site</a></div></div>` : p ? `<div class="gb" role="status"><button class="gx0" data-a="guidex" aria-label="Fermer">×</button>${lien(p)}</div>` : ''}<button class="gf" data-a="guide" aria-expanded="${ouvert}" aria-label="Inès, ${nb ? nb + ' nouvelles' : 'aide'}">${face('ines')}${nb ? `<i>${nb}</i>` : ''}</button>`;
  alerter(p);
}
// Un nouveau stage dans la même entreprise : on garde la note du précédent
function autre(o) { const F = MISSIONS.filter(m => S.m[m.id]?.done && !souple(m)); S = { ...neuf(), profil: { ...S.profil, objectif: o }, offre: S.offre, coach: S.coach, hist: [...(S.hist || []), { o: S.profil.objectif, n: moy(F.map(m => S.m[m.id].score)) || 0, d: F.length }], t: Date.now(), g: (S.g || 0) + 1 }; vuGuide = ''; prenom(); save(); location.hash = 'bureau'; render(); toast('Nouvelle candidature envoyée.'); }
let zero = false;
/* ---------- appels ---------- */
function vAppel(id) {
  const A = APPELS[id], e = S.ap[id] ??= {}, k = 'a-' + id, fil = S.chat[k] || [], n = fil.filter(c => c.r === 'me').length, p = GENS[A.de], pn = p.n.split(' ')[0];
  if (!A.hors && !arrivee(...PLACE[id])) return vBureau();
  if (A.hors && !S.offre && !fil.length) return vCoach();
  if (e.ok || (e.note != null && !fil.length)) return `<div class="page" style="max-width:800px"><a href="#${A.hors ? 'coach' : 'bureau'}" class="b" style="display:inline-block;text-decoration:none;line-height:26px">${A.hors ? 'Mes entretiens blancs' : 'Retour au bureau'}</a><div class="who" style="margin-top:22px">${face(A.de, 'gd')}<div><h1>${esc(A.t)}</h1><p class="mut">${esc(p.n)}</p></div></div><div class="fb ${e.ok ? 'ok' : ''}"><b>${id === 'entretien' && !e.ok ? "Pas encore retenu, " : ''}${e.note}/100</b><p class="pre">${esc(e.avis)}</p></div>${e.det?.length ? `<section style="margin-top:24px"><h2>Le détail</h2>${e.det.map(d => `<div class="bar"><span>${esc(d.c)}</span><i style="--w:${d.n}%"></i><b class="num" style="text-align:right">${d.n}</b></div>`).join('')}</section>` : ''}${e.bien?.length ? `<section style="margin-top:24px"><h2>Réussi</h2><ul>${e.bien.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : ''}${e.revoir?.length ? `<section style="margin-top:24px"><h2>À travailler</h2><ul>${e.revoir.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>` : ''}<div class="row" style="margin-top:20px">${A.hors ? `<button class="b p" data-a="appeler" data-id="${id}">Recommencer</button>` : e.ok ? '<a class="b p" style="text-decoration:none;line-height:26px" href="#bureau">Continuer</a>' : `<button class="b p" data-a="appeler" data-id="${id}">Repasser ${id === 'entretien' ? "l'entretien" : 'la soutenance'}</button>${id === 'entretien' ? '<a class="b" style="text-decoration:none;line-height:26px" href="#d-prepa">Relire la préparation</a>' : ''}`}</div>${e.fil?.length ? `<details><summary>Relire l'échange</summary>${e.fil.map(c => `<p style="margin-top:10px"><b>${c.r === 'me' ? 'Toi' : esc(pn)} :</b> <span class="pre">${esc(c.x)}</span></p>`).join('')}</details>` : ''}</div>`;
  if (!fil.length) return `<div class="visio attente"><div>${face(A.de, 'gd')}<h1>${esc(A.t)}</h1><p>${esc(p.n)}, ${esc(A.ou.charAt(0).toLowerCase() + A.ou.slice(1))}. ${A.n} échanges au minimum.</p><p class="sm">${!sample && aiReady ? "Cet échange a besoin de Claude : ouvre la page dans claude.ai, connecté à ton compte." : dic ? `${esc(pn)} te parle à voix haute. ${CHOIX[id] ? 'Tu choisis tes réponses.' : 'Réponds au micro, ou au clavier.'}` : tts ? `${esc(pn)} te parle à voix haute. ${CHOIX[id] ? 'Tu choisis tes réponses.' : 'Réponds au clavier : le micro marche dans Chrome et Edge.'}` : 'Réponds au clavier.'}</p><button class="b p" data-a="appeler" data-id="${id}" ${sample && !occupe[k] ? '' : 'disabled'}>${occupe[k] ? `${esc(pn)} arrive…` : "C'est parti"}</button><a href="#bureau">Plus tard</a></div></div>`;
  return `<div class="visio"><div class="cam ${A.avec ? 'plus' : ''}">${A.avec ? `<div class="table">${A.avec.map(g => `<span data-g="${g}">${face(g, 'gd')}<small>${esc(GENS[g].n.split(' ')[0])}</small></span>`).join('')}</div>` : face(A.de, 'gd')}<div class="mini">${face('moi', 'pm')}</div><div class="qui"><b>${esc(A.avec ? A.t : p.n)}</b><p id="ph" role="status"></p></div>${tts ? `<div class="row"><button class="b" data-a="redire" data-id="${k}" ${occupe[k] || !voix ? 'disabled' : ''}>Réécouter</button><button class="b" data-a="voix" aria-pressed="${voix}">${voix ? 'Couper sa voix' : 'Entendre sa voix'}</button><button class="b" data-a="st">${S.muetTexte ? 'Afficher le texte' : 'Masquer le texte'}</button></div>` : ''}</div><div class="dia"><div class="filv">${S.muetTexte && tts && voix ? `<p class="mut" style="padding:20px 0">Texte masqué, comme dans un vrai entretien. ${fil.length > 1 ? 'Tu pourras tout relire à la fin.' : 'Écoute, puis réponds.'}</p>` : filDe(k, A.de)}</div>${libre(id) && id !== 'soutenance' && !occupe[k] && !occupe['f-' + id] && n < A.n && e.plan?.[e.pos] ? `<details class="pouce"><summary>Un coup de pouce</summary><p>${esc(question(e.plan[e.pos]).b)}</p></details>` : ''}${occupe['f-' + id] ? `<p class="mut" style="padding:16px 0">${esc(pn)} fait le bilan de l'échange…</p>` : `<div class="saisie">${micro(k, 1)}<textarea id="rep-${k}" data-rep="${k}" aria-label="Ta réponse" placeholder="${dic ? 'Touche le micro ou la barre d\'espace, puis parle' : 'Ta réponse'}">${esc(S.draft?.[k] || '')}</textarea><button class="b p" data-a="send" data-id="${k}" data-de="${A.de}" ${occupe[k] ? 'disabled' : ''}>Répondre</button></div><div class="row" style="justify-content:space-between"><span class="sm mut">${n < A.n ? `${n} réponse${n > 1 ? 's' : ''} sur ${A.n}` : e.clos ? `${esc(pn)} a terminé.` : 'Tu peux conclure, ou continuer.'}</span>${dic ? `<label class="ck sm" style="border:0;padding:0"><input type="checkbox" id="auto" data-a="auto" ${S.manuel ? '' : 'checked'}>Envoyer après un silence</label>` : ''}<button class="b ${e.clos ? 'p' : ''}" data-a="finir" data-id="${id}" ${n >= A.n && !occupe[k] ? '' : 'disabled'}>Terminer et avoir le retour</button></div>`}</div></div>`;
}
/* Imprévus */
function vImp(id) {
  const x = IMPREVUS[id], e = S.imp[id], tel = x.canal === 'tel'; if (!arrivee(...PLACE[id])) return vBureau();
  return `<div class="page" style="max-width:760px"><a href="#bureau" class="b" style="display:inline-block;text-decoration:none;line-height:26px">Retour au bureau</a><h1 style="margin:20px 0 6px">${esc(x.t)}</h1><p class="mut">${tel ? 'Appel de : ' + esc(x.num || GENS[x.de].n) : x.canal === 'mail' ? 'Message urgent' : 'Que fais-tu ?'}</p><div class="msg" style="margin:22px 0">${x.num ? `<span class="inc">${I('tel', 20)}</span>` : face(x.canal === 'situation' ? 'moi' : x.de)}<div class="pre">${esc(x.m)}</div></div>
  ${e ? `<div class="fb ${e.n >= 80 ? 'ok' : ''}"><b>Tu as choisi : ${esc(x.c[e.c][0])}</b><p style="margin-top:8px">${esc(x.c[e.c][2])}</p></div><p style="margin:18px 0"><b>À retenir.</b> ${esc(x.l)}</p><a class="b p" style="display:inline-block;text-decoration:none;line-height:26px" href="#bureau">Reprendre le travail</a>` : `<div class="choix">${x.c.map((c, k) => `<button data-a="choix" data-id="${id}" data-n="${k}">${esc(c[0])}</button>`).join('')}</div>`}</div>`;
}
/* Téléphone : appels libres, à l'initiative du stagiaire */
function vTel(g) {
  if (!embauche()) return `<div class="page"><h1>Téléphone</h1><p style="margin-top:12px">Tu auras ta ligne à ton arrivée.</p></div>`;
  if (!g) { const bl = (t, L) => `<section><h2>${t}</h2>${L.map(k => `<a class="ct" href="#t-${k}">${face(k)}<span><b>${esc(GENS[k].n)}</b><span class="sm mut">${esc(GENS[k].r)}</span></span>${I('tel')}</a>`).join('')}</section>`; return `<div class="page" style="max-width:860px"><h1>Téléphone</h1><p class="mut" style="margin-top:8px">Pour une réponse rapide. Présente-toi, va droit au but, reformule avant de raccrocher.</p>${bl('En interne', REPERTOIRE.filter(k => !GENS[k].ext))}${bl("À l'extérieur", REPERTOIRE.filter(k => GENS[k].ext))}${S.tel.length ? `<section><h2>Derniers appels</h2>${S.tel.slice(-8).reverse().map(c => `<details><summary>${esc(GENS[c.g].n)}, ${esc(c.d)}</summary>${c.fil.map(l => `<p style="margin-top:8px"><b>${l.r === 'me' ? 'Toi' : esc(GENS[c.g].n.split(' ')[0])} :</b> ${esc(l.x)}</p>`).join('')}</details>`).join('')}</section>` : ''}</div>`; }
  const k = 't-' + g, p = GENS[g], pn = p.n.split(' ')[0], fil = S.chat[k] || [];
  if (!fil.length) return `<div class="visio attente"><div>${face(g, 'gd')}<h1>${esc(p.n)}</h1><p>${esc(p.r)}</p><button class="b p" data-a="numero" data-id="${g}" ${sample && !occupe[k] ? '' : 'disabled'}>${occupe[k] ? 'Ça sonne…' : 'Appeler'}</button>${!sample && aiReady ? '<p class="sm" style="margin-top:14px">Les appels ont besoin de Claude : ouvre la page dans claude.ai.</p>' : ''}<a href="#tel">Annuler</a></div></div>`;
  return `<div class="visio"><div class="cam">${face(g, 'gd')}<div class="qui"><b>${esc(p.n)}</b><p id="ph" role="status"></p></div><div class="row">${tts ? `<button class="b" data-a="redire" data-id="${k}" ${occupe[k] || !voix ? 'disabled' : ''}>Réécouter</button><button class="b" data-a="voix">${voix ? 'Couper sa voix' : 'Entendre sa voix'}</button>` : ''}<button class="b racc" data-a="raccrocher" data-id="${g}">Raccrocher</button></div></div><div class="dia"><div class="filv">${filDe(k, g)}</div><div class="saisie">${micro(k, 1)}<textarea id="rep-${k}" data-rep="${k}" aria-label="Ce que tu dis" placeholder="${dic ? 'Touche le micro, puis parle' : 'Ce que tu dis'}">${esc(S.draft?.[k] || '')}</textarea><button class="b p" data-a="send" data-id="${k}" data-de="${g}" ${occupe[k] ? 'disabled' : ''}>Dire</button></div>${dic ? `<label class="ck sm" style="border:0;padding:0"><input type="checkbox" id="auto" data-a="auto" ${S.manuel ? '' : 'checked'}>Envoyer après un silence</label>` : ''}</div></div>`;
}
/* Entraînement sur une vraie offre */
function vCoach() {
  return `<div class="page coach" style="max-width:980px"><div class="bh m"><img src="img/recruteur.webp?3" alt=""><div><h1>Prépare un vrai entretien</h1><p class="rc">Marc Delorme joue le recruteur de l'offre que tu vises. Il pose six questions, dont une technique choisie d'après les missions, puis te dit quoi améliorer. C'est à part de ton stage.</p></div></div>
  <div class="cq"><div><label for="offre"><b>Colle l'offre</b></label><textarea id="offre" data-offre placeholder="Intitulé, entreprise, missions, profil recherché…">${esc(S.offre)}</textarea><button class="b p gros" data-a="coach">${S.chat['a-coach']?.length ? "Reprendre l'entretien" : "Commencer l'entretien"}</button></div>
  <div class="cle"><b>Avant de commencer</b><ul><li>Prépare une présentation de deux minutes : formation, expérience utile, pourquoi ce poste.</li><li>Choisis un exemple vécu avec un résultat chiffré.</li><li>Trouve une question à poser sur l'équipe ou les missions.</li><li>Parle à voix haute : c'est là que l'entraînement paie.</li></ul></div></div>
  ${S.coach.length ? `<section><h2>Tes entretiens passés</h2><div class="comp">${S.coach.slice(-6).map(c => `<div><span><b>${esc(c.t)}</b></span><i style="--w:${c.note}%"></i><strong class="num">${c.note}</strong><em>${mot2(c.note)}</em></div>`).join('')}</div>${S.coach.slice().reverse().map(c => `<details><summary>${esc(c.t)}, ${c.note}/100</summary><p class="pre">${esc(c.avis)}</p><ul>${c.revoir.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`).join('')}</section>` : ''}</div>`;
}
/* Conversation orale : une seule voix à la fois, micro fermé avant toute parole.
   La plateforme refuse de parler tant que le micro est ouvert, et n'ouvre le micro que sur un clic ou une touche. */
const attendre = ms => new Promise(r => setTimeout(r, ms));
let tour = 0, muet = null;
async function dire(g, x) {
  if (!tts || !voix || !x) return; const moi = ++tour; muet = null;
  for (let k = 0; k < 15; k++) {
    if (moi !== tour) return;
    if (dic?.active?.()) { await attendre(300); continue; }
    try { await tts.speak((Array.isArray(x) ? x : [{ g, t: x }]).map(q => ({ text: q.t.slice(0, 1900), voice: GENS[q.g].v, id: q.g, voix: q.voix }))); return; }
    catch (e) { if (moi !== tour) return; if (e?.code === 'busy' || (e?.reason === 'interrupted' && k < 3)) { await attendre(400); continue; } if (e?.reason === 'viewer_stopped' || e?.reason === 'hidden') return; muet = e?.code || 'erreur'; phase(); return; }
  }
  muet = 'busy'; phase();
}
const qui = id => /^a-/.test(id) ? APPELS[id.slice(2)].de : id.slice(2);
const taire = () => { tour++; tts?.stop?.()?.catch?.(() => {}); };
let ecoute = null, base = '', ferme = false, mot = 0, sonne = 'idle';
const zone = id => document.getElementById('rep-' + id);
function brancherMicro() {
  const met = x => { if (zone(ecoute)) zone(ecoute).value = x; (S.draft ??= {})[ecoute] = x; };
  dic.onPartial(({ text }) => { if (!ecoute) return; if (text) mot = Date.now(); met((base + ' ' + text).trim()); });
  dic.onFinal(({ text }) => { if (!ecoute) return; mot = Date.now(); base = (base + ' ' + text.trim()).trim(); met(base); });
  dic.onState(({ state, reason }) => { document.body.classList.toggle('ecoute', state === 'listening' || state === 'starting');
    if (state === 'idle' && ecoute && !ferme) { if (reason === 'viewer_stopped') fermer(true); else { ecoute = null; if (reason === 'upstream_error' || reason === 'time_limit') toast('Le micro s\'est coupé. Ton texte est gardé, touche le micro pour continuer.'); } }
    phase(); });
  setInterval(silence, 250);
}
// À l'oral, un silence envoie la réponse. Reparler annule le compte à rebours.
const PAUSE = 3000, ENVOI = 6000;
function silence() {
  if (!ecoute || ferme || S.manuel || !/^[at]-/.test(ecoute) || !zone(ecoute)?.value.trim() || !mot) return;
  const t = Date.now() - mot; if (t > ENVOI) fermer(true); else if (t > PAUSE) phase(Math.ceil((ENVOI - t) / 1000)); else phase();
}
async function fermer(envoie) {
  if (!ecoute || ferme) return; ferme = true; const id = ecoute;
  try { await Promise.race([dic.stop(), attendre(3000)]); } catch {}
  ecoute = null; ferme = false; mot = 0; phase();
  if (envoie && /^[at]-/.test(id) && vue() === id && zone(id)?.value.trim()) envoi(id, qui(id));
}
function mic(id) {
  if (ecoute === id) return fermer(true); if (occupe[id] || ferme) return;
  const d = dic.start(); // doit partir du clic, sans rien attendre avant
  taire(); ecoute = id; mot = 0; base = zone(id)?.value.trim() || ''; phase();
  d.catch(e => { if (ecoute === id && !ferme) ecoute = null; phase(); if (e?.code === 'stopped') return; toast(e?.code === 'not_granted' ? 'Micro refusé. Tu peux répondre au clavier.' : "Le micro n'a pas démarré. Touche-le encore une fois."); });
}
function phase(n) {
  const v = vue(), el = $('#ph'); if (!el || !/^[at]-/.test(v)) return; const pn = APPELS[v.slice(2)]?.avec && /^a-/.test(v) ? 'La salle' : GENS[qui(v)].n.split(' ')[0];
  el.textContent = ecoute ? (n ? `J'envoie dans ${n} s. Continue à parler pour annuler.` : ferme ? 'Un instant…' : `${pn} t'écoute`) : sonne === 'speaking' ? `${pn} parle` : occupe[v] || sonne === 'starting' ? `${pn} réfléchit…` : S.ap[v.slice(2)]?.clos ? 'Échange terminé' : muet && voix ? `Le son n'est pas passé. Touche « Réécouter ».` : 'À toi de parler';
  document.body.classList.toggle('atoi', !ecoute && sonne === 'idle' && !occupe[v]);
  const m = $('.mic.gros'); if (m) m.setAttribute('aria-label', ecoute ? 'Envoyer ma réponse' : 'Répondre au micro');
}
/* ---------- moteur de scénarios (sans IA) ---------- */
const tpl = x => x.replace(/\{formation\}/g, S.profil?.formation || 'finance');
const hach = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const melange = (L, g) => L.map((x, i) => [hach(g + i + x[0]), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const mots = x => (x || '').trim().split(/\s+/).filter(Boolean).length;
for (const k in CHOIX) APPELS[k].n = CHOIX[k].length;
// Ce que le stagiaire peut dire maintenant : [texte, note, réaction, suite]
function options(id) {
  const fil = S.chat[id] || [], dits = fil.filter(c => c.r === 'me');
  if (/^a-/.test(id)) { const t = CHOIX[id.slice(2)]?.[dits.length]; return t ? melange(t.c, id + dits.length) : []; }
  if (/^[lt]-/.test(id)) {
    const g = id.slice(2), deja = new Set(dits.map(c => c.x));
    if (id[0] === 't' && GENS[g].ext && !dits.some(c => c.n === 100)) return melange([[`Bonjour, je suis ${ME}, stagiaire ${POSTES[S.profil?.objectif]?.de || 'en finance'} à la Brûlerie Vernay. Je vous appelle de la part de ${g === 'altura' ? 'Karim Belhadj' : 'Solène Vernay'}.`, 100, g === 'ecole' ? 'Ah, bonjour ! Comment se passe votre stage ?' : 'Bonjour, enchanté. Que puis-je faire pour vous ?'], ["Allô, j'aurais besoin d'un chiffre rapidement.", 20, "Bonjour… Excusez-moi, vous êtes ?"]], g + dits.length);
    const inf = Object.entries(INFOS).filter(([k, f]) => f.g === g && M[f.m] && dispo(M[f.m])).map(([k]) => [PRECISES[k], 90, REPONSES[k]]);
    return [...inf, ...(DEMANDES[g] || []).map(d => [d[0], 90, d[1]])].filter(o => !deja.has(o[0]));
  }
  if (dits.length) return [];
  const ml = mails().find(x => x.id === id), m = ml?.mi; if (!ml) return [];
  if (/-a$/.test(id)) return melange(MAILS[m.id] || [], id);
  if (m && !S.m[m.id]?.done) return [["Je bloque un peu. Tu aurais un indice ?", 90, `Commence par relire ce point : ${m.cours[hach(id) % m.cours.length].join('. ')}\n\nEt souligne la question exacte dans mon mail : la moitié des erreurs vient de là.`], ["Bien reçu, je m'en occupe.", 90, 'Parfait. Prends le temps de vérifier avant d\'envoyer.']];
  return /^x/.test(id) ? [["Merci beaucoup pour votre message, c'est bien noté.", 90, 'Parfait, à très bientôt !']] : [["Merci pour ton retour, j'en tiens compte.", 90, "Avec plaisir. C'est comme ça qu'on avance."]];
}
const vOptions = (id, de) => { const L = occupe[id] ? [] : options(id), ap = /^a-/.test(id); return `<div class="opts">${L.length ? `<b>${/^[lt]-/.test(id) ? 'Que veux-tu demander ?' : 'Que réponds-tu ?'}</b>` : occupe[id] ? '' : ap ? '' : /^[lt]-/.test(id) ? '<p class="mut">Tu as posé toutes tes questions pour le moment.</p>' : ''}${L.map(o => `<button data-a="opt" data-id="${id}" data-de="${de}" data-x="${esc(tpl(o[0]))}">${esc(tpl(o[0]))}</button>`).join('')}</div>`; };
async function repondreScene(id, de, x) {
  const o = options(id).find(q => tpl(q[0]) === x); if (!o || occupe[id]) return; const ap = /^a-/.test(id) && id.slice(2), fil = S.chat[id] ??= [];
  fil.push({ r: 'me', x, n: o[1] }); let y = o[2];
  if (ap) { const T = CHOIX[ap], t = T[fil.filter(c => c.r === 'me').length]; const dernier = T[0].q.split(' : ')[0]; if (APPELS[ap].avec && !/^[A-ZÀ-Ý][a-zà-ÿ]+ : /.test(y)) y = dernier + ' : ' + y; y += '\n\n' + (t ? tpl(t.q) : FIN[ap]); if (!t) S.ap[ap].clos = 1; }
  await dit(id, de, y); for (const [k, f] of Object.entries(INFOS)) if (REPONSES[k] === o[2]) { S.inf[k] = 1; save(); toast('Information notée : ' + f.t); }
  render(true); bas();
}
async function dit(id, de, y) {
  occupe[id] = 1; save(); render(true); bas(); if (/^t-/.test(id) && !S.chat[id]?.length) { sonner('tonalite'); await attendre(2100); if (vue() !== id) { delete occupe[id]; return; } } await attendre(500 + Math.min(1100, y.length * 4)); delete occupe[id];
  (S.chat[id] ??= []).push({ r: 'eux', x: y }); save(); render(true); bas(); if (/^[alt]-/.test(id) && vue() === id) dire(de, repliques(id, y, de));
}
/* Échanges libres : analyse par règles */
function noter(q, x) {
  const n = mots(x), t = q.k.map(k => k.test(x)), l = Math.min(35, n * 35 / 38), i = t.filter(Boolean).length / t.length * 45, c = Math.min(20, (/\d/.test(x) ? 8 : 0) + (/par exemple|notamment|concrètement|comme (le|la|les|un|une|quand)|lorsque|quand/i.test(x) ? 7 : 0) + (/j'ai|j'étais|je (suis|dis|vérifi|prévien|propos|fais|ferais|veux|voudrais)/i.test(x) ? 8 : 0));
  return Math.round(n < 6 ? n * 3 : q.b && q.k.length === 2 ? Math.min(100, t.filter(Boolean).length * 40 + Math.min(20, n)) : Math.min(100, l + i + c));
}
function plan(id) {
  const e = S.ap[id], h = hach(id + (e.rates?.length || 0) + (S.coach?.length || 0) + ME), P = PLANS[id], L = Array.isArray(P) ? P.map((k, i) => k === 'offre' ? ['offre', 0] : k === 'metier' ? ['metier', Math.max(0, [METIERS.findIndex(m => m[0].test(S.offre || ''))].map(i => i < 0 ? METIERS.length - 1 : i)[0])] : id === 'entretien' && k === 'tech' && METIER_DE[S.profil?.objectif] != null ? ['metier', METIER_DE[S.profil.objectif]] : [k, (h + i) % Q[k].length]) : Q[P].map((_, i) => [P, i]);
  Object.assign(e, { plan: L, pos: 0, notes: [], rel: 0 });
}
const question = ([k, i]) => k === 'offre' ? Q_OFFRE : k === 'metier' ? METIERS[i][1] || Q.tech[hach(S.offre || '') % Q.tech.length] : Q[k][i];
async function repondreLibre(id, de, x) {
  const a = id.slice(2), e = S.ap[a], q = question(e.plan[e.pos]), tout = (e.rel ? e.notes[e.pos].x + ' ' : '') + x, redit = e.notes.slice(0, e.pos).some(z => mots(z.x) > 12 && simil(tout, z.x) > .5), n = redit ? Math.min(25, noter(q, tout)) : noter(q, tout); e.notes[e.pos] = { n, x: tout };
  let y; if (n < 52 && !e.rel && q.r) { e.rel = 1; y = (redit ? 'Vous me l\'avez déjà dit. ' : mots(x) < 8 ? "Vous pouvez développer ? " : '') + q.r; if (!/entretien|coach|soutenance/.test(a)) y = y.replace('Vous pouvez développer', 'Tu peux développer').replace('Vous me l\'avez', 'Tu me l\'as'); }
  else { e.rel = 0; e.pos++; const s = RELAIS[n >= 65 ? 0 : 1], r = s[(e.pos + n) % s.length]; if (e.pos < e.plan.length) y = r + ' ' + question(e.plan[e.pos]).q; else { e.clos = 1; y = a === 'entretien' ? "Sur ce point, le premier mois sera surtout fait d'observation et de questions, puis vous aurez vos propres dossiers. Merci pour cet échange. Inès vous donnera ma réponse très vite." : a === 'coach' ? "C'est une bonne question à poser le jour venu. Merci, l'entretien est terminé. Regardez votre retour." : a === 'soutenance' ? 'Merci. Nous avons tout ce qu\'il nous faut, nous allons délibérer.' : "Merci, c'était utile. Je te fais un retour tout de suite."; } }
  await dit(id, de, y);
}
const libre = a => !!PLANS[a];
function parler(id, de, ouverture) {
  const a = id.slice(2);
  if (/^a-/.test(id)) { S.ap[a] ??= {}; if (ouverture) { if (libre(a)) { plan(a); return dit(id, de, question(S.ap[a].plan[0]).q); } return dit(id, de, tpl(CHOIX[a][0].q)); } const d = S.chat[id].at(-1); if (!S.ap[a].plan) plan(a); return repondreLibre(id, de, d.x); }
  if (ouverture) return dit(id, de, GENS[a].ext ? `${GENS[a].n.split(' ')[0] === 'Étienne' ? 'Banque des Canuts, Étienne Roche' : GENS[a].n}, bonjour ?` : /helene|karim|thomas|nadia|ines/.test(a) ? "Oui, allô ? Dis-moi." : 'Oui, je vous écoute.');
}
async function finir(id) {
  const A = APPELS[id], k = 'a-' + id, fil = S.chat[k], e = S.ap[id]; taire(); fermer(false); occupe['f-' + id] = 1; render(true); await attendre(900);
  let L, revoir; const vous = /entretien|coach|soutenance/.test(id), me = fil.filter(c => c.r === 'me');
  if (libre(id)) { L = e.notes.map((n, i) => ({ q: question(e.plan[i]), ...n })); revoir = L.filter(l => l.n < 65).sort((a, b) => a.n - b.n).slice(0, 4).map(l => `« ${l.q.q.split('. ').at(-1)} » ${l.q.b}`); const H = me.map(c => c.x).join(' '), h = (H.match(/\b(euh|bah|ben|du coup|genre|voilà|en fait)\b/gi) || []).length, my = moy(L.map(l => mots(l.x))); L.push({ q: { c: 4 }, n: Math.max(20, Math.min(100, (my >= 25 ? 85 : my * 3.2) - Math.max(0, h - 3) * 4 + 5)) }); if (h > 5) revoir.push(`${h} mots de remplissage (« euh », « du coup », « voilà ») : une courte pause passe beaucoup mieux.`); }
  else { L = CHOIX[id].map((t, i) => ({ q: { c: t.k, q: t.q }, n: me[i]?.n || 0, i })); revoir = L.filter(l => l.n < 80).map(l => `Plutôt que « ${me[l.i].x} », essaie : « ${tpl(CHOIX[id][l.i].c.reduce((a, b) => b[1] > a[1] ? b : a)[0])} »`); }
  const det = A.crit.map((c, i) => ({ c, n: moy(L.filter(l => l.q.c === i).map(l => l.n)) })).filter(d => d.n != null), nt = moy(det.map(d => d.n)), ok = !A.seuil || nt >= A.seuil || (e.rates || []).length >= 2, top = det.slice().sort((a, b) => b.n - a.n), x = { note: nt, avis: `${nt >= 80 ? 'Très bon échange' : nt >= 60 ? 'Échange convaincant' : 'Des bases, mais il manque encore de la matière'}. ${top[0].n >= 60 ? `Point fort : ${top[0].c.charAt(0).toLowerCase() + top[0].c.slice(1)}. ` : ''}${top.at(-1).n < 75 ? `Priorité : ${top.at(-1).c.charAt(0).toLowerCase() + top.at(-1).c.slice(1)}.` : 'Aucun point faible marqué.'}`, bien: top.filter(d => d.n >= 70).map(d => d.c), revoir };
  S.ap[id] = { ...e, ...x, det, ok, fil, t: Date.now(), rates: ok ? e.rates : [...(e.rates || []), x] }; delete S.chat[k];
  if (A.hors) S.coach.push({ t: (S.offre.trim().split('\n')[0] || 'Entretien').slice(0, 80), note: nt, avis: x.avis, revoir });
  else for (const g of A.avec || [A.de]) if (/thomas|nadia/.test(g)) { if (nt < 45) bouge(g, -1, `l'échange « ${A.t} » s'est mal passé.`); else if (nt >= 80) bouge(g, 1, ''); }
  save(); delete occupe['f-' + id]; render(); if (!ok) toast(id === 'entretien' ? 'Inès vous a écrit.' : "Hélène t'a écrit.");
}
/* Textes : un test par critère */
const simil = (a, b) => { const g = x => new Set((x.toLowerCase().match(/[a-zà-ÿ0-9]+/g) || []).map((w, i, L) => L.slice(i, i + 4).join(' '))), A = g(a), B = g(b); return [...A].filter(w => B.has(w)).length / Math.max(1, A.size); };
async function relire(m, i) {
  const st = m.steps[i], w = ms(m.id).d[i], x = w.x, R = TESTS[m.id + '.' + i] || TESTS.rapport, n = mots(x), [mn, mx] = R.mots, long = n >= mn * .8 && n <= mx * 1.25;
  const ok = st.rub.map((r, k) => { const t = R.t[k]; return t == null ? long : t.non ? !t.non.test(x) && long : t.test(x); });
  let note = Math.round(18 + 82 * ok.filter(Boolean).length / ok.length); if (!long) note -= 15; const cop = simil(x, st.model) > .6; if (cop) note = Math.min(note, 50);
  w.ai = { note: Math.max(0, note), x, avis: cop ? "Ton texte reprend l'exemple presque mot pour mot. Réécris-le avec tes phrases : c'est là qu'on apprend." : `${ok.every(Boolean) ? 'Tout ce que j\'attendais est là.' : `${ok.filter(Boolean).length} points attendus sur ${ok.length}.`} ${n < mn * .8 ? `C'est court : ${n} mots, vise au moins ${mn}.` : n > mx * 1.25 ? `C'est long : ${n} mots, vise ${mx} au plus.` : 'La longueur est bonne.'}`, bien: st.rub.filter((r, k) => ok[k]), revoir: st.rub.filter((r, k) => !ok[k]) }; save(m.id); return true;
}
async function avisFichier(m, st, w) { const f = w.nf || 0; w.avis = f === 0 ? "Je ne vois aucune formule. Si une donnée change demain, il faudra tout refaire à la main." : f < 8 ? `Je compte ${f} formule${f > 1 ? 's' : ''}. C'est un début : relie aussi tes totaux aux données pour qu'on puisse les vérifier.` : `Je compte ${f} formules : on peut suivre ton raisonnement. Pense à garder un contrôle visible, par exemple un total qui doit retomber sur celui des données.`; }
const demandeIA = (m, i) => { const st = m.steps[i]; return `Tu es responsable financière dans une PME et tutrice de stage. Relis mon texte avec exigence et bienveillance.\n\nContexte : ${m.mail}\n\nDestinataire : ${st.to}\nConsigne : ${st.brief}\nCritères : ${st.rub.join(' ; ')}\n\nMon texte :\n${ms(m.id).d[i]?.x || ''}\n\nDis-moi ce qui est réussi, ce que je dois corriger, et propose une meilleure formulation pour les deux phrases les plus faibles. N'écris pas tout le texte à ma place.`; };

/* ---------- voix et micro du navigateur ---------- */
// Les répliques connues ont une vraie voix enregistrée d'avance (voix/). Le reste s'affiche sans voix.
const clef = (g, t) => hach(g + '|' + t).toString(36), phrases = t => t.match(/[^.!?…]+[.!?…]+\s*|[^.!?…]+$/g) || [t];
function decoupe(g, x) {
  const P = phrases(x.replace(/\s+/g, ' ').trim()), L = [];
  for (let i = 0; i < P.length;) { let j = P.length; for (; j > i; j--) { const t = P.slice(i, j).join('').trim(), k = clef(g, t); if (VOIX.has(k)) { L.push({ k, t }); break; } } if (j > i) i = j; else { if (L.at(-1) && !L.at(-1).k) L.at(-1).t += ' ' + P[i].trim(); else L.push({ t: P[i].trim() }); i++; } }
  return L;
}
function voixNavigateur() {
  const st = [], ln = [], A = new Audio(); let jeton = 0, lache = null; const etat = (state, reason) => st.forEach(f => f({ state, reason }));
  const fichier = k => new Promise((ok, ko) => { lache = ok; A.onended = ok; A.onerror = () => ko({ code: 'fichier' }); A.src = `voix/${k}.mp3`; A.play().catch(e => ko({ code: e?.name === 'NotAllowedError' ? 'no_gesture' : 'fichier' })); });
  /* Jamais de voix robot : une réplique sans enregistrement reste écrite à l'écran. */
  const couper = () => { jeton++; A.pause(); lache?.(); lache = null; };
  const lire = async L => { couper(); const moi = jeton; etat('starting');
    const M = L.flatMap((l, i) => decoupe(l.voix || l.id, l.text).map(q => ({ ...q, l, i })));
    try { for (const [n, q] of M.entries()) { const suiv = M[n + 1]?.k; if (suiv) { const p = new Audio(); p.preload = 'auto'; p.src = `voix/${suiv}.mp3`; } etat('speaking'); ln.forEach(f => f({ line: q.i, id: q.l.id })); if (q.k) await fichier(q.k).catch(async e => { if (e.code !== 'fichier' || moi !== jeton) throw e; await attendre(500); if (moi === jeton) await fichier(q.k); }); if (moi !== jeton) throw { code: 'stopped' }; if (n < M.length - 1) { await attendre(q.l !== M[n + 1].l ? 420 : 160); if (moi !== jeton) throw { code: 'stopped' }; } } }
    catch (e) { if (moi === jeton) etat('idle', e.code); throw e; }
    etat('idle', 'completed'); };
  return { speak: x => lire(Array.isArray(x) ? x : [{ text: x }]), add: x => lire(x), stop: async () => { couper(); etat('idle', 'stopped'); }, onState: f => { st.push(f); }, onLine: f => { ln.push(f); } };
}
function microNavigateur() {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return null; let P = [], F = [], E = [], r = null, veut = false, fin = null; const etat = (state, reason) => E.forEach(f => f({ state, reason }));
  return { active: () => !!r, onPartial: f => P.push(f), onFinal: f => F.push(f), onState: f => E.push(f),
    start: () => new Promise((ok, ko) => { veut = true; r = new R(); r.lang = 'fr-FR'; r.continuous = true; r.interimResults = true; etat('starting'); let err = null; r.onstart = () => { etat('listening'); ok(); }; r.onresult = e => { let p = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) F.forEach(f => f({ text: t })); else p += t; } P.forEach(f => f({ text: p })); }; r.onerror = e => { if (e.error !== 'no-speech') err = /not-allowed|service/.test(e.error) ? 'not_granted' : 'upstream_error'; }; r.onend = () => { if (veut && !err) { try { r.start(); return; } catch {} } r = null; etat('idle', err || 'stopped'); fin?.(); if (err) ko({ code: err }); }; try { r.start(); } catch (e) { r = null; ko({ code: 'upstream_error' }); } }),
    stop: () => new Promise(ok => { veut = false; if (!r) return ok(); fin = ok; r.stop(); }) };
}
const fichierNavigateur = () => ({ save: async ({ filename, data }) => { const u = URL.createObjectURL(data), a = document.createElement('a'); a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); } });
async function brancher() {
  sample = {}; aiReady = true; const c = window.claude?.use, pris = async n => c ? Promise.race([c(n).catch(() => null), attendre(15000)]) : null;
  const pose = () => { const a = document.activeElement; if (!/INPUT|TEXTAREA|SELECT/.test(a?.tagName || '')) render(true); };
  dl = c ? null : fichierNavigateur(); tts = c ? null : voixNavigateur(); dic = c ? null : microNavigateur();
  const voixOk = () => { tts?.onState(e => { sonne = e.state; if (e.state === 'idle') document.querySelectorAll('.dit').forEach(x => x.classList.remove('dit')); document.body.classList.toggle('parle', e.state === 'speaking'); phase(); }); tts?.onLine(({ id }) => document.querySelectorAll('.table span').forEach(x => x.classList.toggle('dit', x.dataset.g === id))); };
  if (c) { pris('downloads').then(d => dl = d); pris('tts').then(t => { tts = t || voixNavigateur(); voixOk(); pose(); }); pris('dictation').then(d => { dic = d; if (d) { brancherMicro(); pose(); } }); } else { voixOk(); if (dic) brancherMicro(); }
  render(true);
  EN_LIGNE.demarrer(u => { ref = null; synced = false; if (!u) { pose(); return; } ref = EN_LIGNE.doc(u.uid); let first = true;
    ref.onSnapshot(s => { if (s.metadata?.fromCache && first) return; const o = s.exists ? s.data() : null; if (o?.json && o.t !== S.t) { const av = S.t; try { fusion(JSON.parse(o.json)); prenom(); } catch {} pose(); if (first && av > o.t) { synced = true; push(); } } if (first) { first = false; synced = true; if (!o && S.t) push(); if (/^(compte|accueil)$/.test(vue())) location.hash = S.profil ? 'bureau' : 'profil'; } }, e => console.warn(e)); pose(); });
}
function prenom() { ME = S.profil?.prenom || 'Toi'; adapter(S.profil?.objectif || 'cdg', S.m); for (const k in PLACE) delete PLACE[k]; JOURS.forEach((j, a) => j.i.forEach((x, n) => PLACE[x.id] = [a, n])); }

const bas = () => { const f = $('.filv'); if (f) f.scrollTop = f.scrollHeight; };
function envoi(id, de) { if (ecoute === id) return fermer(true); const x = $('#rep-' + CSS.escape(id))?.value.trim(); if (!x) return toast("Écris ou dicte d'abord ta réponse."); if (occupe[id]) return; (S.chat[id] ??= []).push({ r: 'me', x }); if (S.draft) delete S.draft[id]; save(); parler(id, de); }
/* ---------- affichage et actions ---------- */
const NOM = 'Avant-Poste', LIEN = 'text-decoration:none;line-height:26px';
/* Une journée type : chaque moment montre l'écran que l'on aura vraiment */
const JOURNEE = [
  ['9 h 05', 'Un besoin, pas un exercice', 'helene', () => `<div class="ap-mail"><div class="de">${face('helene')}<div><b>Hélène Marchetti</b><span>Responsable administrative et financière, ta tutrice</span></div></div><h4>Les ventes d'octobre, avant midi</h4><p>Bonjour,</p><p>Solène me demande où on en est, et l'export de la caisse est en vrac : doublons, dates mélangées, canaux mal écrits. J'ai besoin de chiffres propres, par canal.</p><p>Si quelque chose te surprend, dis-le-moi. Ne me livre pas juste un tableau.</p><div class="pjx">${I('pj', 18)}2026-10_ventes_export.xlsx</div></div>`],
  ['10 h 40', 'On compte sur ta réponse', 'thomas', () => `<div class="ap-tel"><div class="de">${face('thomas')}<div><b>Thomas Guérin</b><span>Responsable commercial, au téléphone</span></div></div><p class="bulle">J'ai le Comptoir Lyonnais en face de moi. Ils prennent 900 kilos si je leur fais 15 %. Je peux ?</p>${avis == null ? `<div class="opts"><button data-a="avis" data-v="0">Notre règle, c'est 5 % sous une tonne. Laisse-moi chiffrer, je te rappelle dans dix minutes.</button><button data-a="avis" data-v="1">Vas-y, c'est un gros client.</button></div>` : `<div class="suite"><b>${['La suite, le soir même', 'La suite, trois semaines plus tard'][avis]}</b><p>${["Thomas râle un peu, puis repart avec une vraie proposition : le tarif baisse si le client s'engage sur le volume. La prochaine fois, il t'appellera avant.", "Le client est ravi. Mais il manque 1 800 € de marge dans le reporting, et c'est à toi qu'Hélène demande d'expliquer pourquoi."][avis]}</p><button class="lien" data-a="avis" data-v="">Répondre autrement</button></div>`}</div>`],
  ['14 h 00', 'La réponse est sur le terrain', 'nadia', () => `<div class="ap-tel"><div class="de">${face('nadia')}<div><b>Nadia Costa</b><span>Responsable de la torréfaction, à l'atelier</span></div></div><p class="bulle">Tu cherches pourquoi on consomme trop de café vert ? Un lot est arrivé trop humide. Je l'ai dit à Karim, mais personne ne l'a noté.</p><p class="note">Ton tableur montrait un écart. C'est en descendant à l'atelier, et en posant la bonne question, que tu en trouves la cause.</p></div>`],
  ['16 h 30', 'Ta version 1 revient annotée', 'helene', () => `<div class="ap-mail"><div class="de">${face('helene')}<div><b>Hélène Marchetti</b><span>Re : note sur les ventes d'octobre</span></div></div><p>Tes totaux sont justes. Deux choses à reprendre :</p><ul class="annot"><li>La conclusion arrive à la fin. Solène lira les deux premières lignes, commence par là.</li><li>Tu écris « forte baisse ». De combien ?</li></ul><p>Renvoie-moi une version 2 avant ce soir. C'est normal, tout le monde en fait.</p></div>`],
  ['17 h 45', 'Et demain change un peu', 'solene', () => `<div class="ap-mail"><div class="de">${face('solene')}<div><b>Solène Vernay</b><span>Directrice générale</span></div></div><h4>Votre note</h4><p>J'ai lu votre note, elle est claire. Venez la présenter au comité. Dix minutes, sans jargon, et dites-nous ce qu'il faut décider.</p><p class="note">Le travail bien fait t'amène d'autres responsabilités. Une erreur aussi a une suite, et tu as l'occasion de la réparer.</p></div>`]
];
const EQUIPE = [
  ['helene', '#b81838', 'Ta tutrice', "Elle relit tout. Exigeante, juste, et elle remarque quand tu progresses."],
  ['thomas', '#c97700', 'Commerce', "Il défend ses clients et conteste volontiers tes chiffres. À toi de tenir bon."],
  ['nadia', '#7a3e8e', 'Torréfaction', "Elle connaît la vraie raison des écarts. Encore faut-il aller lui parler."],
  ['karim', '#1f6f5c', 'Comptabilité', "Aucune pièce ne lui échappe. Ton meilleur allié quand un compte ne tombe pas juste."],
  ['solene', '#2b4c9b', 'Direction', "Toujours pressée. Sa question préférée : « et donc, on fait quoi ? »"],
  ['ines', '#0b7d86', 'Ressources humaines', "Ton premier contact, dès la candidature. Elle connaît tout le monde."]
];
const ETAPE = [
  ['Septembre', 'Tu postules', "Un mail de réponse, un entretien avec Hélène, une convention à relire avant de signer."],
  ['Octobre', 'Tu comprends la maison', "Tu rencontres l'équipe, tu suis l'argent du café vert jusqu'à l'encaissement."],
  ['Novembre', 'Tu mesures', "Premier reporting, premières questions gênantes, premières explications à donner."],
  ['Décembre', 'Tu prévois', "Coût de revient, budget 2027, plan de trésorerie. Tes hypothèses engagent les autres."],
  ['Février', 'Tu défends', "Comité de direction, puis soutenance devant Solène et Hélène."]
];
const FAQ = [
  ['Comment mes réponses sont-elles corrigées ?', "Les calculs, les écritures et les fichiers Excel sont vérifiés case par case. Les textes et l'entretien sont lus par des règles automatiques : idées attendues, chiffres cités, clarté. Tu reçois un retour précis, tu corriges, tu renvoies. C'est un repère, pas un jugement humain."],
  ['Combien de temps faut-il ?', "Une vingtaine d'heures en tout. Le stage raconte cinq mois en 28 journées. La plupart durent entre un quart d'heure et 1 h 15 ; les plus chargées, comme le budget ou la clôture, montent à 2 h. Tu peux en faire une par jour ou plusieurs d'affilée, et t'arrêter quand tu veux."],
  ['Faut-il déjà s\'y connaître en finance ?', "Des bases aident, mais chaque dossier commence par un rappel de cours et tu peux demander un coup de main à tes collègues. Un niveau licence, BTS ou début de master suffit."],
  ['Et si je rate l\'entretien ?', "Tu reçois les remarques d'Hélène et tu le repasses. Tu peux relire la préparation et demander un coup de pouce à chaque question."],
  ['Le stage s\'adapte-t-il à ce que je vise ?', "Oui. Selon ton objectif, l'offre, la question technique de l'entretien, ta lettre de mission et une partie de tes dossiers changent, dès le premier. Le cœur du stage reste commun : dans une PME, chacun touche à tout."],
  ['Mes choix changent-ils vraiment quelque chose ?', "Oui. Un collègue vexé répond moins volontiers, une remise acceptée trop vite se retrouve dans la marge, une information demandée à temps t'évite une erreur. Rien de dramatique : des suites normales, comme au bureau."],
  ['De quoi ai-je besoin ?', "D'un ordinateur avec Excel ou un équivalent pour les quatre classeurs. Le téléphone suffit pour les mails et les échanges. Le micro marche dans Chrome et Edge, sinon tu réponds au clavier."],
  ['Est-ce que je peux en parler à un recruteur ?', "Oui, comme d'un entraînement sur cas pratique. Le bilan te donne une liste de réalisations à raconter en entretien, avec les mots justes."],
  ['Est-ce que ça remplace un vrai stage ?', "Non : il n'y a ni convention, ni attestation. L'outil te fait vivre le plus possible de situations réelles, pour que ton premier jour ne soit pas une découverte."]
];
const VOIES = { cdg: "Comprendre ce qui coûte, ce qui rapporte, et aider à décider.", reporting: "Transformer les chiffres du mois en explications claires.", treso: "Suivre la banque, prévoir les creux, préparer les financements.", compta: "Tenir des comptes justes, de la facture à la clôture.", explore: "Goûter aux quatre métiers avant de choisir." };
let moment = 0, avis = null, voieChoisie = null;
function vAccueil() {
  const co = EN_LIGNE.actif && !EN_LIGNE.moi, go = S.profil ? ['#bureau', 'Reprendre mon stage'] : ['#offres', 'Voir les offres de stage'];
  const foule = ['b-karim', 'h-b0', 'b-thomas', 'h-a0', 'b-helene', 'h-c2', 'b-nadia'];
  return `<div class="land">
  <div class="hero"><header><a class="marque" href="#accueil">${NOM}</a><nav aria-label="Sections"><button data-a="vers" data-v="journee">Une journée</button><button data-a="vers" data-v="equipe">L'équipe</button><button data-a="vers" data-v="questions">Questions</button></nav><div class="row">${co ? `<a class="b clair" style="${LIEN}" href="#compte">Se connecter</a>` : ''}<a class="b blanc" style="${LIEN}" href="${go[0]}">${S.profil ? 'Reprendre' : 'Voir les offres'}</a></div></header>
  <div class="tx"><h1>Vis ton stage en finance avant de le commencer</h1><p>Contrôle de gestion, reporting, trésorerie ou comptabilité : tu choisis une offre, tu postules, tu passes l'entretien. Ensuite, une équipe compte sur toi.</p><div class="row"><a class="b g" style="${LIEN}" href="${go[0]}">${go[1]}</a><span>Gratuit, sans inscription</span></div></div>
  <div class="foule" role="img" aria-label="Toi, au milieu de tes futurs collègues">${foule.map((f, i) => `<img class="f${i}" src="img/${f}.webp" alt="">`).join('')}</div></div>
  <section class="bl intro"><div><h2>Tu n'as pas une liste d'exercices. Tu as un poste.</h2><p>Tu entres dans une PME fictive, avec ses clients, ses habitudes et ses tensions. Ta tutrice te confie un sujet, et l'équipe attend des réponses.</p><p>Chaque demande vient de quelqu'un, pour une raison. Tes chiffres servent à une réunion, à un client ou à un achat. Quand tu te trompes, ça se voit, et tu corriges.</p></div><img src="img/comite.webp" alt="Un stagiaire présente un graphique à trois collègues en salle de réunion" loading="lazy"></section>
  <section class="bl teinte" id="journee"><h2>Un mardi de novembre</h2><p class="ch">Touche un moment de la journée. À 10 h 40, c'est toi qui réponds.</p><div class="jr"><div class="mo" role="group" aria-label="Moments de la journée">${JOURNEE.map((m, i) => `<button data-a="moment" data-v="${i}" aria-pressed="${i === moment}"><span class="num">${m[0]}</span><b>${m[1]}</b></button>`).join('')}</div><div class="ecr" aria-live="polite">${JOURNEE[moment][3]()}</div></div></section>
  <section class="bl" id="equipe"><h2>Une équipe qui a ses priorités</h2><p class="ch">Ils t'aident, te relancent, te contredisent. Ils se souviennent aussi de la façon dont tu leur as parlé.</p><div class="eq">${EQUIPE.map(([g, c, r, x]) => `<article tabindex="0" style="--c:${c}"><img src="img/b-${g}.webp" alt="" loading="lazy"><div><h3>${esc(GENS[g].n)}</h3><b>${r}</b><p>${x}</p></div></article>`).join('')}</div></section>
  <section class="bl serre"><h2>Cinq mois de stage, en 28 journées</h2><ol class="etp">${ETAPE.map(([m, t, x]) => `<li><span>${m}</span><h3>${t}</h3><p>${x}</p></li>`).join('')}</ol></section>
  <section class="bl acquis"><img src="img/atelier.webp" alt="Un stagiaire interroge la responsable de la torréfaction devant la machine" loading="lazy"><div><h2>Le jour où tu commences pour de vrai</h2><ul>${['Tu sais calculer un coût de revient, et dire si une commande vaut le coup.', 'Tu as déjà monté un budget et un plan de trésorerie dans Excel.', "Tu sais expliquer un écart à quelqu'un qui n'aime pas les chiffres.", 'On a déjà contesté tes calculs, et tu as su répondre.', "Tu as des situations précises à raconter en entretien."].map(x => `<li>${I('ok', 22)}<span>${x}</span></li>`).join('')}</ul></div><div class="emporte"><h3>Tu repars avec</h3><p><b>Ta fiche d'évaluation</b>Compétence par compétence</p><p><b>Ton rapport de stage</b>Écrit au fil des mois</p><p><b>Tes quatre classeurs Excel</b>Remplis par toi</p><p><b>Un entraînement à l'entretien</b>Sur les offres que tu vises vraiment</p></div></section>
  <section class="bl teinte" id="stages"><h2>Choisis ton stage</h2><p class="ch">Ton choix change l'offre, l'entretien et tes dossiers, dès le premier. Une fois le stage terminé, tu peux postuler à un autre.</p><div class="voies">${Object.keys(OBJ).map(o => { const P = POSTES[o], f = (S.hist || []).find(h => h.o === o), ici = S.profil && S.profil.objectif === o; return `<a href="#offres-${o}"><b>${OBJ[o]}</b><span>${VOIES[o]}</span><small>Premier dossier : « ${esc(MI(P.un).t)} »</small><em>${ici ? (S.ap.soutenance?.ok ? 'Stage terminé' : 'Ton stage en cours') : f ? `Terminé, ${f.n} sur 100` : "Voir l'offre de stage"}</em></a>`; }).join('')}</div>
  <div class="cat"><article class="ent"><div><span class="ouv">Recrute en ce moment</span><h3>Brûlerie Vernay</h3><p>Torréfaction de café, Villeurbanne, 14${'\u00a0'}salariés</p><dl><div><dt>Durée</dt><dd>28 journées, une vingtaine d'heures à ton rythme</dd></div><div><dt>Au programme</dt><dd>37 à 40 dossiers, 10 réunions et entretiens, des imprévus</dd></div></dl></div><img src="img/b-solene.webp" alt="" loading="lazy"></article><article class="soon"><h3>D'autres entreprises viendront s'ajouter</h3><p>Aujourd'hui, les cinq stages se passent à la Brûlerie Vernay. La prochaine entreprise sera dans un autre secteur, avec une nouvelle équipe.</p><p class="mut">Elle est en préparation. Aucune date n'est fixée.</p></article></div></section>
  <section class="bl faq" id="questions"><h2>Tes questions</h2><div>${FAQ.map(([q, r]) => `<details name="faq"><summary>${q}<i aria-hidden="true"></i></summary><p>${r}</p></details>`).join('')}</div></section>
  <section class="fin"><div><h2>Inès attend ta candidature</h2><p>Lis l'offre, puis postule. Il te faut un prénom, une formation et deux minutes.</p><a class="b g" style="${LIEN}" href="${go[0]}">${go[1]}</a></div><img src="img/b-ines.webp" alt="" loading="lazy"></section>
  <footer><span>Entreprise, personnes et chiffres fictifs. Règles françaises 2026.</span><a href="#confidentialite">Confidentialité et mentions</a></footer></div>`;
}
/* Les offres de stage : une liste, une annonce complète, puis la candidature */
const OUTILS = { cdg: ['Excel', 'Coût de revient', 'Budget', 'Analyse des écarts', 'Esprit de synthèse'], reporting: ['Excel', 'Reporting', 'Analyse financière', 'Tableau de bord', 'Rédaction'], treso: ['Excel', 'Plan de trésorerie', 'Rapprochement bancaire', 'Relance clients', 'Négociation'], compta: ['Comptabilité générale', 'TVA', 'Lettrage', 'Clôture', 'Rigueur'], explore: ['Excel', 'Curiosité', "Bases de comptabilité", 'Esprit de synthèse', 'Communication'] };
const PUBLIE = { cdg: '7 septembre', reporting: '8 septembre', treso: '8 septembre', compta: '4 septembre', explore: '9 septembre' };
const sigle = c => `<span class="sig ${c || ''}" aria-hidden="true">BV</span>`;
function vOffres(o) {
  const choisi = POSTES[o] ? o : S.profil?.objectif || 'cdg', P = POSTES[choisi], B = JSON.parse(BASE.offre).b, nom = MAJ(P.p), liste = x => x.split('\n').map(l => `<li>${esc(l)}</li>`).join(''), ici = S.profil?.objectif === choisi, L = PROPRES.filter(p => p[0] === choisi).map(p => MI(p[3]).t), h = (S.hist || []).find(x => x.o === choisi);
  const act = ici ? (S.ap.soutenance?.ok ? 'Voir mon bilan' : 'Reprendre mon stage') : 'Postuler', bt = c => `<button class="b p ${c}" data-a="voie" data-v="${choisi}">${act}</button>`;
  return `<div class="offres ${POSTES[o] ? 'une' : ''}"><header><a class="marque" href="#accueil">${NOM}</a>${S.profil ? `<a class="b" style="${LIEN}" href="#bureau">Mon bureau</a>` : ''}</header><div class="og">
  <nav class="ol" aria-label="Offres de stage"><h1>Offres de stage</h1><p class="mut">5 offres en finance, Villeurbanne</p>${Object.keys(OBJ).map(k => `<a href="#offres-${k}" ${k === choisi ? 'aria-current="true"' : ''}>${sigle()}<span><b>${esc(MAJ(POSTES[k].p))}</b><span>Brûlerie Vernay</span><small>Villeurbanne (69), sur site</small><small>${(S.hist || []).find(x => x.o === k) ? 'Stage terminé' : S.profil?.objectif === k ? 'Ta candidature' : `Publiée le ${PUBLIE[k]}`}</small></span></a>`).join('')}</nav>
  <article class="od"><a class="b retour" style="${LIEN}" href="#offres">Toutes les offres</a><div class="oh">${sigle('gd')}<div><p>Brûlerie Vernay</p><h2>${esc(nom)}</h2><p class="mut">Villeurbanne (69), sur site. Publiée le ${PUBLIE[choisi]} 2026.</p></div></div>
  <ul class="ot"><li>Stage de 5 mois</li><li>Temps plein, 35 h</li><li>Bac +4 ou équivalent</li><li>PME de 14 salariés</li></ul><div class="row oa">${bt('gros')}${h ? `<span class="mut">Déjà terminé, ${h.n} sur 100</span>` : ''}</div>
  <div class="opub">${face('ines')}<div><b>Inès Faure</b><span>Ressources humaines, a publié cette offre</span></div></div>
  <h3>À propos de l'entreprise</h3><p>${esc(B[0][1])}</p><h3>Pourquoi ce stage</h3><p>${esc(P.pq)}</p><h3>Tes missions</h3><ul>${liste(P.ms)}</ul><h3>Le profil recherché</h3><p>${esc(B[3][1].replace('contrôle de gestion', P.en))}</p><ul class="oc">${OUTILS[choisi].map(x => `<li>${x}</li>`).join('')}</ul>
  <h3>Conditions</h3><dl><div><dt>Dates</dt><dd>Du 5 octobre 2026 au 26 février 2027</dd></div><div><dt>Rythme</dt><dd>Présence adaptée au calendrier de l'école</dd></div><div><dt>Gratification</dt><dd>Minimum légal</dd></div><div><dt>Tutrice</dt><dd>Hélène Marchetti, responsable administrative et financière</dd></div></dl>
  <h3>Les étapes du recrutement</h3><ol class="oe"><li><b>Ta candidature</b><span>Deux minutes, sans CV à joindre</span></li><li><b>La réponse d'Inès, par mail</b><span>Avec une date d'entretien</span></li><li><b>L'entretien en visio avec Hélène</b><span>Six questions, à l'oral ou au clavier</span></li><li><b>La décision</b><span>Puis ta convention et ton premier jour</span></li></ol>
  <div class="osim"><b>Une offre fictive, pour t'entraîner</b><p>L'entreprise et l'équipe sont inventées. Le stage tient en 28 journées, soit une vingtaine d'heures à ton rythme. Premier dossier : « ${esc(MI(P.un).t)} »${L.length > 1 ? `, puis ${L.slice(1).map(x => `« ${esc(x)} »`).join(' et ')}` : ''}.</p></div>
  <div class="obar"><span><b>${esc(nom)}</b>Brûlerie Vernay</span>${bt('')}</div></article></div></div>`;
}
/* Juste après la candidature */
function vEnvoyee() {
  const P = POSTES[S.profil?.objectif] || POSTES.cdg;
  return `<div class="envoi"><div><img src="img/b-ines.webp" alt=""><h1>Ta candidature est partie</h1><p>Inès Faure l'a reçue pour le stage ${esc(P.de)}. Sa réponse arrive par mail, avec la suite du recrutement.</p><button class="b g" data-a="boite">Ouvrir ma boîte mail</button><a href="#offres-${S.profil?.objectif || 'cdg'}">Relire l'offre</a></div></div>`;
}
/* Mobile : ce qui n'a pas d'onglet */
function vPlus() {
  const L = [...(embauche() ? [['tel', 'Téléphone', 'Appeler un collègue, la banque ou un fournisseur'], ['comptes', 'Tes comptes', 'Ce que tes écritures changent']] : []), ['memento', 'Mémento', 'Écritures, comptes et formules'], ['bilan', 'Bilan', 'Tes notes et ce que l\'équipe retient'], ['d-offre', "L'offre de stage", 'À relire avant l\'entretien'], ['coach', 'Préparer un vrai entretien', 'Sur une offre que tu vises'], ['profil', 'Mon profil', 'Prénom, objectif et personnage'], ['accueil', "Page d'accueil", 'Le site et les autres stages']];
  return `<div class="page"><h1>Plus</h1><div class="plusl">${L.map(([h, t, d]) => `<a href="#${h}"><span><b>${t}</b><span>${d}</span></span><i aria-hidden="true"></i></a>`).join('')}</div></div>`;
}
let brou = null;
function vProfil() {
  const p = brou ??= { prenom: '', formation: '', objectif: 'cdg', ...S.profil, ...(voieChoisie && !S.profil ? { objectif: voieChoisie } : {}), av: { ...AV0, ...S.profil?.av } }, a = p.av = { ...p.av, l: /^[01]$/.test(p.av.l) ? p.av.l : '0' }, old = S.profil, im = (x, t) => `<img src="img/${avatar({ ...a, ...x })}.webp?3" alt="${t}" width="90" height="120">`;
  const grp = (k, lab, L) => `<fieldset><legend>${lab}</legend><div class="chx ${k}">${L.map(([v, t]) => `<button type="button" data-a="av" data-part="${k}" data-v="${v}" aria-pressed="${String(a[k]) === String(v)}">${k === 'c' ? im({ c: v }, t) : `<i>${im({ [k]: v }, '')}</i><span>${t}</span>`}</button>`).join('')}</div></fieldset>`;
  return `<div class="page prof"><a class="b" style="display:inline-block;${LIEN}" href="#${old ? 'bureau' : 'offres-' + p.objectif}">${old ? 'Retour' : "Relire l'offre"}</a><div class="pg"><div class="badge"><img src="img/${avatar(a)}.webp?3" alt="Ton avatar"><b>${esc(p.prenom || 'Ton prénom')}</b><span>Stagiaire en ${esc((POSTES[p.objectif] || POSTES.cdg).en)}</span><small>Brûlerie Vernay</small></div>
  <div><h1>${old ? 'Ton profil' : 'Ta candidature'}</h1><p class="mut" style="margin-top:8px">${old ? "Ton équipe t'appelle par ton prénom. Ton objectif change l'entretien et tes dossiers." : `Pour le stage ${esc((POSTES[p.objectif] || POSTES.cdg).de)}. Ton équipe t'appellera par ton prénom.`}</p><label for="p-prenom">Ton prénom</label><input id="p-prenom" data-p="prenom" maxlength="24" autocomplete="given-name" value="${esc(p.prenom)}"><label for="p-formation">Ta formation</label><input id="p-formation" data-p="formation" maxlength="60" placeholder="Master 1 finance, BTS CG, licence…" value="${esc(p.formation)}"><label for="p-objectif">${old ? 'Ce que tu vises' : 'Le stage demandé'}</label><select id="p-objectif" data-p="objectif">${Object.entries(OBJ).map(([k, o]) => `<option value="${k}" ${p.objectif === k ? 'selected' : ''}>${o}</option>`).join('')}</select><div class="vise" id="vise">${vise(p.objectif)}</div>${old && S.j >= 1 ? '<p class="sm mut" style="margin-top:8px">Tu peux changer en cours de route : ce que tu as rendu reste, et tes prochains dossiers s\'adaptent.</p>' : ''}
  ${grp('c', 'Ton personnage', PERSOS)}${grp('o', 'Ta tenue', TENUES.map((t, i) => [i, t]))}${grp('l', 'Lunettes', [[0, 'Sans'], [1, 'Avec']])}
  <button class="b p gros" data-a="profil">${old ? 'Enregistrer' : 'Envoyer ma candidature'}</button>${EN_LIGNE.actif ? '' : '<p class="sm mut" style="margin-top:12px">Ta progression est enregistrée dans ce navigateur, sur cet appareil.</p>'}</div></div></div>`;
}
const OBJ = { cdg: 'Contrôle de gestion', reporting: 'Reporting et analyse financière', treso: 'Trésorerie', compta: 'Comptabilité', explore: 'Je découvre la finance' };
const MAJ = x => x.charAt(0).toUpperCase() + x.slice(1);
const vise = o => { const P = POSTES[o] || POSTES.cdg, L = PROPRES.filter(p => p[0] === o).map(p => MI(p[3]).t); return `<b>Tu postules à un stage ${esc(P.de)}</b><p>Premier dossier : « ${esc(MI(P.un).t)} ».${L.length > 1 ? ` Puis, rien que pour toi : ${L.slice(1).map(x => `« ${esc(x)} »`).join(' et ')}.` : ' Coûts, marges, budget et écarts occupent la plus grande partie du stage.'}</p>`; };
const conseille = x => x.spe;
function vCompte() {
  if (!EN_LIGNE.actif) return `<div class="page"><h1>Compte</h1><p style="margin-top:12px">Les comptes ne sont pas encore ouverts. Ta progression est enregistrée dans ce navigateur.</p><a class="b" style="display:inline-block;margin-top:16px;text-decoration:none;line-height:26px" href="#bureau">Retour</a></div>`;
  if (EN_LIGNE.moi) return `<div class="page" style="max-width:620px"><h1>Ton compte</h1><p style="margin:12px 0 22px">${esc(EN_LIGNE.moi.email)}. Ta progression te suit sur tous tes appareils.</p><div class="row"><a class="b" style="text-decoration:none;line-height:26px" href="#profil">Modifier mon profil</a><button class="b" data-a="sortir">Me déconnecter</button></div><section><h2>Supprimer mon compte</h2><p class="mut">Efface ton adresse et toute ta progression, définitivement.</p><button class="b" style="margin-top:10px" data-a="effacer">${zero ? 'Confirmer la suppression' : 'Supprimer mon compte'}</button></section></div>`;
  return `<div class="page" style="max-width:480px"><a class="b" style="display:inline-block;text-decoration:none;line-height:26px" href="#accueil">Retour</a><h1 style="margin:18px 0">Crée ton compte ou connecte-toi</h1><label for="c-mail">Adresse mail</label><input id="c-mail" type="email" autocomplete="email"><label for="c-pass">Mot de passe</label><input id="c-pass" type="password" autocomplete="current-password" minlength="8"><p class="sm mut" style="margin-top:6px">8 caractères au moins pour un nouveau compte.</p><div class="row" style="margin-top:18px"><button class="b p" data-a="entrer">Me connecter</button><button class="b" data-a="inscrire">Créer mon compte</button></div><button class="b" style="margin-top:12px" data-a="google">Continuer avec Google</button><p style="margin-top:18px"><button style="text-decoration:underline;min-height:44px" data-a="oubli">Mot de passe oublié</button></p><p class="sm mut">En créant un compte, tu acceptes que ton adresse serve à te connecter et à enregistrer ta progression, rien d'autre. <a href="#confidentialite">Le détail</a>.</p></div>`;
}
const vConf = () => `<div class="page" style="max-width:760px"><a class="b" style="display:inline-block;text-decoration:none;line-height:26px" href="#${S.profil ? 'bureau' : 'accueil'}">Retour</a><h1 style="margin:18px 0">Confidentialité et mentions</h1>${[["Qui édite cet outil", `${EN_LIGNE.editeur || 'Projet étudiant personnel, gratuit et sans publicité.'}${EN_LIGNE.contact ? ' Contact : ' + EN_LIGNE.contact + '.' : ''}`], ['Ce qui est enregistré', "Ton prénom, ta formation, ton objectif, ton avatar, tes réponses et tes notes. " + (EN_LIGNE.actif ? "Avec un compte, ton adresse mail et ta progression sont conservées chez Google Firebase pour te suivre d'un appareil à l'autre. Sans compte, tout reste dans ton navigateur." : 'Tout reste dans ton navigateur : rien n\'est envoyé à un serveur.')], ['À quoi ça sert', "Uniquement à faire fonctionner l'outil. Pas de publicité, pas de revente, pas de mesure d'audience."], ['Le micro', "Il ne s'ouvre que si tu le touches. C'est ton navigateur qui transforme ta voix en texte ; Chrome, par exemple, peut envoyer le son à Google pour cela. L'outil ne reçoit que le texte. Tu peux tout faire au clavier."], ['Tes fichiers Excel', 'Ils sont lus dans ton navigateur et ne sont pas envoyés.'], ['Combien de temps, et tes droits', EN_LIGNE.actif ? 'Tes données sont gardées tant que ton compte existe. Tu peux les corriger dans ton profil et tout supprimer depuis la page Compte. En cas de problème, tu peux saisir la CNIL.' : "Tu peux tout effacer depuis la page Bilan, « Recommencer », ou en vidant les données du site dans ton navigateur."], ['Une simulation', "L'entreprise, les personnes et les chiffres sont fictifs. L'outil ne délivre ni diplôme, ni attestation, ni convention, et ne donne pas de conseil comptable ou fiscal pour une situation réelle."], ['Crédits', 'Personnages et décors créés avec ChatGPT pour ce projet. Les voix sont des voix de synthèse : aucune personne réelle ne dit ces phrases. Elles sont produites avec Pocket TTS de Kyutai (CC BY 4.0) et Chatterbox de Resemble AI (MIT), à partir de voix libres publiées par Kyutai et du corpus CML-TTS (CC BY 4.0). Lecture des fichiers Excel : SheetJS. Outil construit avec l\'aide de Claude.']].map(([a, b]) => `<h2 style="margin-top:22px">${a}</h2><p>${esc(b)}</p>`).join('')}</div>`;
let tt; const toast = x => { $('#toast').textContent = x; clearTimeout(tt); tt = setTimeout(() => $('#toast').textContent = '', 5000); };
const vue = () => location.hash.slice(1) || 'bureau';
function render(garde) {
  const v = vue(), f = document.activeElement?.id, y = main.scrollTop, wy = scrollY, mr = $('.mr')?.scrollTop, ml = $('.ml')?.scrollTop, fv = $('.filv')?.scrollTop, m = M[v], pos = f && document.activeElement.selectionStart;
  if (/^l-/.test(v) && embauche() && !S.vu[v.slice(2)] && GENS[v.slice(2)]) { S.vu[v.slice(2)] = 1; save(); }
  const nu = v === 'confidentialite' || v === 'compte' || v === 'profil' || v === 'accueil' || v === 'envoyee' || /^offres/.test(v) || !S.profil; document.body.classList.toggle('nu', nu);
  if (nu) { $('#guide').innerHTML = ''; main.innerHTML = v === 'confidentialite' ? vConf() : v === 'compte' ? vCompte() : v === 'profil' ? vProfil() : /^offres/.test(v) ? vOffres(v.slice(7)) : v === 'envoyee' && S.profil ? vEnvoyee() : vAccueil(); if (garde) { main.scrollTop = y; scrollTo(0, wy); const el = f && document.getElementById(f); if (el) { el.focus({ preventScroll: true }); try { el.setSelectionRange(pos, pos); } catch {} } } else { main.scrollTop = 0; scrollTo(0, 0); } return; }
  main.innerHTML = m && (dispo(m) || S.m[m.id]?.done) ? vMission(m) : v === 'missions' || m ? vMissions() : v === 'comptes' ? vComptes() : v === 'plus' ? vPlus() : v === 'memento' ? vMemento() : v === 'bilan' ? vBilan() : v === 'mail' ? vMail() : v === 'locaux' ? vLocaux() : /^l-/.test(v) && GENS[v.slice(2)] ? vLocaux(v.slice(2)) : /^d-/.test(v) && DOCS[v.slice(2)] ? vDoc(v.slice(2)) : v === 'tel' ? vTel() : /^t-/.test(v) && REPERTOIRE.includes(v.slice(2)) ? vTel(v.slice(2)) : /^i-/.test(v) && IMPREVUS[v.slice(2)] ? vImp(v.slice(2)) : v === 'coach' ? vCoach() : /^a-/.test(v) && APPELS[v.slice(2)] ? vAppel(v.slice(2)) : vBureau();
  guide();
  { const z = $('.saisie'); if (z && (/^t-/.test(v) || CHOIX[v.slice(2)] && /^a-/.test(v))) { z.outerHTML = vOptions(v, qui(v)); $('#auto')?.closest('label').remove(); } }
  const nl = mails().filter(x => !S.read[x.id]).length, act = v === 'plus' ? 'plus' : m || v === 'missions' ? 'missions' : /^l-/.test(v) ? 'locaux' : /^t-/.test(v) ? 'tel' : NAV.some(n => n[0] === v) ? v : 'bureau';
  $('#nav').innerHTML = `<a class="logo" href="#accueil" title="Page d'accueil">${NOM}</a><p class="ou">${embauche() ? 'Brûlerie Vernay' : 'Ta candidature'}</p>${NAV.filter(([k]) => embauche() || !/locaux|comptes|tel/.test(k)).map(([k, t]) => `<a href="#${k}" class="n-${k}" ${act === k ? 'aria-current="page"' : ''}>${I(k)}${k === 'bureau' && !embauche() ? 'Accueil' : t}${k === 'mail' && nl ? `<i>${nl}</i>` : ''}</a>`).join('')}<a href="#plus" class="n-plus" ${/^(plus|tel|comptes|memento|bilan)$/.test(act) || v === 'plus' ? 'aria-current="page"' : ''}>${I('plus')}Plus</a><div class="pied"><a href="#profil">${face('moi')}<span>${esc(ME)}</span></a>${EN_LIGNE.actif ? '<a href="#compte">Compte</a>' : ''}<a href="#accueil">Page d'accueil</a><a href="#confidentialite">Confidentialité</a></div>`;
  if (garde) { main.scrollTop = y; scrollTo(0, wy); if ($('.mr')) $('.mr').scrollTop = mr || 0; if ($('.ml')) $('.ml').scrollTop = ml || 0; if ($('.filv')) $('.filv').scrollTop = fv || 0; const el = f && document.getElementById(f); if (el) { el.focus({ preventScroll: true }); try { el.setSelectionRange(pos, pos); } catch {} } }
  else { main.scrollTop = 0; scrollTo(0, 0); bas(); }
  if (cherche && v === 'mail') filtrer();
  phase();
}
const filtrer = () => document.querySelectorAll('.mi').forEach(b => b.hidden = !b.dataset.t.includes(cherche.toLowerCase()));
const lieu = el => { const m = M[vue()], i = +el.closest('[data-i]')?.dataset.i, k = el.closest('[data-k]')?.dataset.k; const p = k && m.steps[i].pieces[+k.split('.')[1]]; return { m, i, k, p, e: m && ms(m.id) }; };
const piece = o => o.e.d[o.k] ??= vide(o.p);

document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, id = b.dataset.id, o = lieu(b);
  if (a !== 'zero' && a !== 'effacer') zero = false;
  if (a === 'open' || a === 'lire') { sel = id; if (a === 'open') render(true); }
  if (a === 'close') { sel = null; render(); }
  if (a === 'go') location.hash = id;
  if (a === 'lu') { S.f[id] = 1; save(); location.hash = 'bureau'; }
  if (a === 'soir') { S.j++; S.tr = 1; sel = null; save(); render(); }
  if (a === 'matin') { S.tr = 0; save(); render(); }
  if (a === 'cpt') { cpt = cpt === id ? null : id; render(true); }
  if (a === 'mode') { piece(o).mode = b.dataset.v; save(o.m.id); render(true); }
  if (a === 'add') { piece(o).L.push(['', '', '']); save(o.m.id); render(true); }
  if (a === 'del') { piece(o).L.splice(+b.closest('[data-n]').dataset.n, 1); save(o.m.id); render(true); }
  if (a === 'fix') { o.e.d[o.k] = o.p.x ? { mode: 'x', x: o.p.x, L: [] } : { mode: 'c', L: o.p.e.map(l => [l[0], l[1] ? String(l[1]).replace('.', ',') : '', l[2] ? String(l[2]).replace('.', ',') : '']) }; save(o.m.id); render(true); toast('Écriture corrigée. La note ne change pas.'); }
  if (a === 'rev') { o.e.c[o.i].rev = 1; save(o.m.id); render(true); }
  if (a === 'modele') { const w = o.e.d[o.i] ??= {}; w.vu = !w.vu; save(o.m.id); render(true); }
  if (a === 'envoyer') envoyer(o.m);
  if (a === 'reset') { S.m[o.m.id] = { d: {}, c: {}, t: 0, v: 0, done: o.e.done, score: o.e.score }; S.m[o.m.id].done = 0; if (PLACE[o.m.id][0] < S.j) S.m[o.m.id].re = 1; save(o.m.id); render(); }
  if (a === 'send') envoi(id, b.dataset.de);
  if (a === 'mic') { mic(id); if (/^[at]-/.test(id)) b.blur(); }
  if (a === 'voix') { voix = !voix; if (!voix) taire(); render(true); }
  if (a === 'redire') { const l = (S.chat[id] || []).filter(c => c.r !== 'me').at(-1); if (l) { fermer(false); dire(qui(id), repliques(id, l.x, qui(id))); } }
  if (a === 'st') { S.muetTexte = !S.muetTexte; save(); render(true); }
  if (a === 'auto') { S.manuel = !b.checked; save(); }
  if (a === 'dire') dire(id, LIEUX.find(l => l.g === id).x);
  if (a === 'appeler') { if (APPELS[id].hors) S.ap[id] = {}; S.chat['a-' + id] = []; const e = S.ap[id] ??= {}; delete e.note; delete e.clos; save(); parler('a-' + id, APPELS[id].de, true); }
  if (a === 'finir') finir(id);
  if (a === 'zero') { if (zero) { S = { ...neuf(), profil: S.profil, hist: S.hist, t: Date.now(), g: (S.g || 0) + 1 }; zero = false; prenom(); save(); location.hash = 'bureau'; } else zero = true; render(true); }
  if (a === 'opt') repondreScene(id, b.dataset.de, b.dataset.x);
  if (a === 'copieia') navigator.clipboard.writeText(demandeIA(o.m, o.i)).then(() => toast('Demande copiée. Colle-la dans Claude ou ChatGPT.'), () => toast('Copie refusée par le navigateur.'));
  if (a === 'guide') { ouvert = !ouvert; return guide(); }
  if (a === 'guidex') { nouvelles().forEach(x => vuGuide += '|' + x.k); ouvert = false; return guide(); }
  if (a === 'guideva') { ouvert = false; nouvelles().forEach(x => vuGuide += '|' + x.k); setTimeout(guide, 50); }
  if (a === 'imprimer') print();
  if (a === 'boite') { S.read.x1 = 1; sel = 'x1'; save(); location.hash = 'mail'; }
  if (a === 'voie') { const o = b.dataset.v; if (!S.profil) { voieChoisie = o; brou = null; location.hash = 'profil'; } else if (S.profil.objectif === o) location.hash = S.ap.soutenance?.ok ? 'bilan' : 'bureau'; else if (S.ap.soutenance?.ok) autre(o); else { toast('Termine ou recommence ton stage en cours avant de postuler ailleurs. Tu peux aussi changer d\'objectif dans ton profil.'); } }
  if (a === 'autre') autre(b.dataset.v);
  if (a === 'vers') document.getElementById(b.dataset.v)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  if (a === 'moment' || a === 'avis') { if (a === 'moment') { moment = +b.dataset.v; avis = null; } else avis = b.dataset.v === '' ? null : +b.dataset.v; document.querySelectorAll('.mo button').forEach((x, i) => x.setAttribute('aria-pressed', i === moment)); $('.ecr').innerHTML = JOURNEE[moment][3](); return; }
  if (a === 'av') { brou.av[b.dataset.part] = b.dataset.v; const y = main.scrollTop, x = $('.tetes')?.scrollLeft; render(true); if ($('.tetes')) $('.tetes').scrollLeft = x; main.scrollTop = y; }
  if (a === 'profil') { if (!brou.prenom.trim()) { toast('Il manque ton prénom.'); return $('#p-prenom').focus(); } const nouv = !S.profil; S.profil = { ...brou, prenom: brou.prenom.trim() }; brou = null; prenom(); save(); location.hash = nouv && EN_LIGNE.actif && !EN_LIGNE.moi ? 'compte' : nouv ? 'envoyee' : 'bureau'; }
  if (/^(entrer|inscrire|google|oubli|sortir|effacer)$/.test(a)) { const ml = $('#c-mail')?.value.trim(), mp = $('#c-pass')?.value; if (a === 'effacer' && !zero) { zero = true; return render(true); }
    const go = a === 'inscrire' && (mp || '').length < 8 ? Promise.reject({ code: 'auth/weak-password' }) : EN_LIGNE[a](ml, mp); go.then(() => { if (a === 'oubli') toast('Si un compte existe, un mail vient de partir.'); if (a === 'sortir' || a === 'effacer') { S = neuf(); try { localStorage.removeItem(KEY); } catch {} location.hash = 'accueil'; render(); } }, e => toast(EN_LIGNE.message(e))); }
  if (a === 'tele') telecharger(id);
  if (a === 'choix') { const x = IMPREVUS[id], k = +b.dataset.n, n = x.c[k][1]; S.imp[id] = { c: k, n }; if (id === 'salaires' && k === 0) bouge('nadia', -1, "tu as parlé des salaires de son équipe."); if (id === 'absent' && k === 0) bouge('nadia', -1, 'tu avais inventé un chiffre sur son atelier.'); save(); taire(); render(); }
  if (a === 'numero') { S.chat['t-' + id] = []; parler('t-' + id, id, true); }
  if (a === 'raccrocher') { taire(); fermer(false); const f = S.chat['t-' + id] || []; if (f.length > 1) S.tel = [...S.tel, { g: id, d: J().d.replace(/ \d{4}$/, ''), fil: f.slice(-20) }].slice(-12); S.chat['t-' + id] = []; save(); const w = MISSIONS.find(m => dispo(m) && !S.m[m.id]?.done && m.steps[0].k === 'info'); location.hash = w && Object.values(INFOS).some(q => q.g === id && q.m === w.id) ? w.id : 'tel'; }
  if (a === 'coach') { if ((S.offre || '').trim().length < 60) return toast("Colle d'abord le texte de l'offre."); if (!S.chat['a-coach']?.length) S.ap.coach = {}; save(); location.hash = 'a-coach'; }
  if (a === 'copy') navigator.clipboard.writeText(MISSIONS.filter(m => S.m[m.id]?.done && m.s !== 8).map(m => '- ' + m.cv).join('\n')).then(() => toast('Liste copiée.'), () => toast('Copie refusée par le navigateur.'));
});
document.addEventListener('input', ev => {
  const t = ev.target, D = t.dataset;
  if (D.p) { brou[D.p] = t.value; if (D.p === 'objectif') { $('#vise').innerHTML = vise(t.value); $('.badge span').textContent = 'Stagiaire en ' + POSTES[t.value].en; } if (D.p === 'prenom') $('.badge b').textContent = t.value || 'Ton prénom'; return; }
  if (t.id === 'q') { q = t.value; $('#lc').innerHTML = vListe(); return; }
  if (t.id === 'cm') { cherche = t.value; filtrer(); return; }
  if ('notes' in D) { S.notes = t.value; save(); return; }
  if ('offre' in D) { S.offre = t.value; save(); return; }
  if ('cv' in D) { S.cv = t.value; save(); return; }
  if (t.type === 'file') return;
  if (D.rep) { (S.draft ??= {})[D.rep] = t.value; if (ecoute === D.rep) base = t.value; save(); return; }
  const o = lieu(t); if (!o.m || isNaN(o.i)) return;
  if (D.c) { const n = +t.closest('[data-n]').dataset.n, p = piece(o); p.L[n][+D.c] = t.value; if (D.c === '0') t.closest('.li').querySelector('small').textContent = nomCompte(t.value); t.closest('.pc').querySelector('.tot').textContent = totaux(p.L); }
  else if (D.f === 'x') piece(o).x = t.value;
  else if (D.calc) { (o.e.d[o.i] ??= [])[+D.calc] = t.value; const v = calc(t.value); t.closest('.step').querySelector(`[data-x="${D.calc}"]`).textContent = estCalc(t.value) && !isNaN(v) ? '= ' + court(v) : ''; }
  else if (D.pick) (o.e.d[o.i] ??= [])[+D.pick] = t.checked;
  else if ('write' in D) { (o.e.d[o.i] ??= {}).x = t.value; t.closest('.wr').querySelector('.cnt').textContent = t.value.trim().split(/\s+/).filter(Boolean).length + ' mots'; }
  else if (D.self) { const w = o.e.d[o.i] ??= {}; (w.self ??= [])[+D.self] = t.checked; }
  save(o.m.id);
});
// En quittant une case, un calcul est remplacé par son résultat dans les écritures
document.addEventListener('change', ev => { const t = ev.target; if (t.type === 'file') { const f = t.files[0]; if (!f) return; if (t.dataset.pj) joindre(t.dataset.pj, f); else { const o = lieu(t); lireRendu(o.m, o.i, f); } return; } if ((t.dataset.c === '1' || t.dataset.c === '2') && estCalc(t.value) && !isNaN(calc(t.value))) { t.value = String(val(t.value)).replace('.', ','); t.dispatchEvent(new Event('input', { bubbles: true })); } });
for (const e of ['dragover', 'drop']) document.addEventListener(e, ev => { const z = ev.target.closest?.('.depot'); if (!z) return; ev.preventDefault(); if (e === 'drop' && ev.dataTransfer.files[0]) { const o = lieu(z); lireRendu(o.m, o.i, ev.dataTransfer.files[0]); } });
addEventListener('hashchange', () => { if (vue() !== 'profil') brou = null; taire(); fermer(false); render(); const x = /^i-/.test(vue()) && IMPREVUS[vue().slice(2)]; if (x?.canal === 'tel' && !S.imp[vue().slice(2)]) dire(x.de, [{ g: x.de, t: x.m, voix: x.num ? 'inconnu' : '' }]); });
for (const e of ['mouseover', 'focusin']) document.addEventListener(e, ev => { const x = ev.target.closest?.('.gc a'); if (x) $('#gt').textContent = `${x.dataset.t} : ${x.dataset.n} sur 100`; });
// Barre d'espace : parler, puis envoyer, quand on n'est pas en train d'écrire
document.addEventListener('keydown', ev => { const v = vue(); if (ev.code !== 'Space' || ev.repeat || !dic || !/^[at]-/.test(v) || !zone(v) || /INPUT|TEXTAREA|SELECT|BUTTON|A/.test(document.activeElement?.tagName)) return; ev.preventDefault(); mic(v); });
window.__stage = { options, noter, question, decoupe, repliques, juge, calc, get S() { return S; }, render };
prenom(); render(); brancher();
}
