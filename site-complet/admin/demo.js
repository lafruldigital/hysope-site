// Aperçu de démonstration de l'espace admin Hysope.
// Remplace Supabase par des données FICTIVES gardées dans le navigateur.
const KEY = 'hysope-admin-demo-v4';
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const daysFromNow = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
const uid = () => 'id-' + Math.random().toString(36).slice(2, 10);

const HYPER = { sat: [{ start: '08:30', end: '20:00' }], sun: [{ start: '09:00', end: '13:00' }] };
const hours = {
  hyper: { 1: HYPER.sat, 2: HYPER.sat, 3: HYPER.sat, 4: HYPER.sat, 5: HYPER.sat, 6: HYPER.sat, 7: HYPER.sun },
  brico: { 5: [{ start: '13:00', end: '19:00' }], 6: [{ start: '10:00', end: '19:00' }], 7: [{ start: '09:30', end: '12:30' }] },
};
const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

function makePlanning(id, agent_id, line, weekdays, status) {
  const now = new Date(), year = now.getFullYear(), month = now.getMonth() + 1, shifts = [];
  for (let d = 1; d <= new Date(year, month, 0).getDate(); d++) {
    const wd = new Date(year, month - 1, d).getDay() || 7;
    if (!weekdays.includes(wd)) continue;
    for (const s of hours[line][wd] ?? []) {
      const span = minutes(s.end) - minutes(s.start);
      shifts.push({ site_line_id: line, day: `${year}-${pad(month)}-${pad(d)}`, start_time: s.start, end_time: s.end, pause_minutes: span > 360 ? 60 : 0 });
    }
  }
  const total = shifts.reduce((t, s) => t + minutes(s.end_time) - minutes(s.start_time) - s.pause_minutes, 0);
  const valid = status === 'valide';
  return { id, agent_id, year, month, target_hours: total / 60, total_minutes: total, status, rest_weekdays: [], unavailable_dates: [], line_ids: [line],
    edition_date: valid ? iso(daysFromNow(-5)) : null, validated_at: valid ? daysFromNow(-5).toISOString() : null, updated_at: now.toISOString(), shifts };
}

function seed() {
  const agent = (id, last_name, first_name, city, postal_code, card, days) => ({ id, last_name, first_name, phone: '06 00 00 00 00', email: `${id}@exemple.fr`, address_street: '1 rue de l’Exemple', postal_code, city, card_number: card, card_valid_until: days === null ? null : iso(daysFromNow(days)), notes: null, archived_at: null });
  const req = (id, days, status, x) => ({ id, created_at: daysFromNow(-days).toISOString(), consent_at: daysFromNow(-days).toISOString(), status, notes: null, replied_at: null, telephone: '06 00 00 00 00', ...x });
  return {
    sites: [
      { id: 'site-h', name: 'HYPERMARCHÉ EXEMPLE', client: 'Client fictif', address: 'Sézanne (51)', color: '#2e3092', archived_at: null },
      { id: 'site-b', name: 'BRICOLAGE EXEMPLE', client: 'Client fictif', address: 'Sézanne (51)', color: '#c2541b', archived_at: null },
    ],
    lines: [
      { id: 'hyper', site_id: 'site-h', label: 'HYPERMARCHÉ EXEMPLE', address: 'Sézanne (51)', position: 0, weekly_hours: hours.hyper, archived_at: null },
      { id: 'brico', site_id: 'site-b', label: 'BRICOLAGE EXEMPLE', address: 'Sézanne (51)', position: 1, weekly_hours: hours.brico, archived_at: null },
    ],
    agents: [
      agent('agent-1', 'DUPONT', 'Alex', 'Romilly-sur-Seine', '10100', 'CAR-EXEMPLE-0001', 900),
      agent('agent-2', 'MARTIN', 'Camille', 'Sézanne', '51120', 'CAR-EXEMPLE-0002', 38),
      agent('agent-3', 'BERNARD', 'Sacha', 'Troyes', '10000', 'CAR-EXEMPLE-0003', -12),
    ],
    restrictions: { 'agent-1': { agent_id: 'agent-1', rest_weekdays: [7], allowed_line_ids: [] } },
    settings: {
      pdf_header_lines: ['HYSOPE SECURITE PRIVEE', '16 rue Jean-Baptiste de Lesseps', '10510 Maizières-la-Grande-Paroisse', '07 66 55 66 26', 'hysopesecuriteprivee@gmail.com'],
      pdf_warning: 'Toute modification du planning doit être validée par la direction.',
      pdf_pause_note: 'Pause de 1 h non comptée dans le temps de travail',
      pdf_footer_line: 'Hysope Sécurité Privée',
      cnaps_number: 'AUT-010-2123-06-25-20240938844', establishments: [], cnaps_notice: '',
      reply_from_name: 'Hysope Sécurité Privée',
      retention_quotes_days: 1095, retention_contacts_days: 1095, retention_applications_days: 730,
    },
    plannings: [makePlanning('planning-1', 'agent-1', 'hyper', [1, 2, 4], 'valide'), makePlanning('planning-2', 'agent-2', 'brico', [5, 6, 7], 'brouillon')],
    requests: {
      devis: [
        req('devis-1', 0, 'nouveau', { nom: 'Dominique Exemple', societe: 'BTP Exemple', email: 'btp@exemple.fr', prestation: 'surveillance-chantier', lieu: 'Épernay', date_debut: iso(daysFromNow(20)), date_fin: iso(daysFromNow(80)), message: 'Bonjour, nous cherchons une surveillance de nuit et le week-end pour un chantier de logements.' }),
        req('devis-2', 6, 'lu', { nom: 'Claude Exemple', societe: 'Comité des fêtes fictif', email: 'fetes@exemple.fr', prestation: 'evenementiel', lieu: 'Romilly-sur-Seine', date_debut: iso(daysFromNow(45)), date_fin: iso(daysFromNow(45)), message: 'Soirée de 300 personnes : combien d’agents faut-il prévoir ?' }),
        req('devis-3', 24, 'traite', { nom: 'Maxime Exemple', societe: null, email: 'maxime@exemple.fr', prestation: 'gardiennage', lieu: 'Meaux', date_debut: null, date_fin: null, message: 'Demande de tarif pour un entrepôt.', notes: 'Devis envoyé, à relancer.' }),
      ],
      contacts: [req('contact-1', 1, 'nouveau', { nom: 'Andréa Exemple', email: 'andrea@exemple.fr', telephone: null, message: 'Bonjour, intervenez-vous aussi à Coulommiers ?' })],
      candidatures: [
        req('cand-1', 3, 'nouveau', { prenom: 'Lou', nom: 'Exemple', email: 'lou@exemple.fr', ville: 'Troyes', poste: 'agent-magasin', carte_pro: true, cv_path: 'demo.pdf', message: 'Disponible dès le mois prochain.' }),
        req('cand-2', 800, 'traite', { prenom: 'Charlie', nom: 'Exemple', email: 'charlie@exemple.fr', ville: 'Meaux', poste: 'agent-securite', carte_pro: false, cv_path: null, message: null }),
        req('cand-3', 2, 'nouveau', { prenom: 'Noa', nom: 'Exemple', email: 'noa@exemple.fr', ville: 'Romilly-sur-Seine', poste: 'stage', carte_pro: false, cv_path: null, message: 'Je cherche un stage de deux semaines en sécurité.' }),
      ],
    },
  };
}

let db;
try { db = JSON.parse(localStorage.getItem(KEY)); } catch { /* stockage indisponible */ }
db ??= seed();
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* idem */ } };
const copy = (x) => structuredClone(x);

function table(name, sort) {
  return {
    async list() { return copy(db[name]).sort(sort); },
    async save({ id, ...values }) {
      let row = db[name].find((r) => r.id === id);
      if (row) Object.assign(row, values); else db[name].push((row = { id: uid(), position: db[name].length, ...values }));
      persist();
      return copy(row);
    },
    async setArchived(id, on) { db[name].find((r) => r.id === id).archived_at = on ? new Date().toISOString() : null; persist(); },
  };
}
const root = (p) => p.root_id ?? p.id;
const family = (p) => db.plannings.filter((x) => root(x) === root(p)).sort((a, b) => (a.version ?? 1) - (b.version ?? 1));
const inForce = (all) => all.filter((p) => p.status === 'valide').at(-1); // la dernière version validée
const find = (kind, id) => db.requests[kind].find((r) => r.id === id);

const repo = {
  sites: table('sites', (a, b) => a.name.localeCompare(b.name)),
  lines: table('lines', (a, b) => a.position - b.position),
  agents: table('agents', (a, b) => a.last_name.localeCompare(b.last_name)),
  restrictions: {
    async get(id) { return copy(db.restrictions[id] ?? null); },
    async save(r) { db.restrictions[r.agent_id] = copy(r); persist(); },
  },
  settings: {
    async get() { return copy(db.settings); },
    async save(s) { db.settings = copy(s); persist(); },
    async publish() { return 'Démo : le site n’est pas publié.'; },
  },
  plannings: {
    async list() {
      return copy(db.plannings).map((p) => { const all = family(p); return { ...p, versions: all.length, current: inForce(all)?.id === p.id }; })
        .sort((a, b) => b.year - a.year || b.month - a.month || root(a).localeCompare(root(b)) || (b.version ?? 1) - (a.version ?? 1));
    },
    async get(id) { const p = db.plannings.find((x) => x.id === id); if (!p) throw Error('Ce planning n’existe plus.'); return copy(p); },
    async save(p, total_minutes) {
      const version = p.version ?? (p.root_id ? Math.max(...db.plannings.filter((x) => root(x) === p.root_id).map((x) => x.version ?? 1)) + 1 : 1);
      const row = { ...copy(p), id: p.id ?? uid(), version, total_minutes, updated_at: new Date().toISOString() };
      db.plannings = [...db.plannings.filter((x) => x.id !== row.id), row]; persist();
      return row.id;
    },
    async remove(id) { db.plannings = db.plannings.filter((x) => x.id !== id); persist(); },
    async otherShifts(agent, year, month, except) {
      // Les autres versions d'un même planning ne comptent pas comme un conflit.
      const mine = db.plannings.find((p) => p.id === except);
      return copy(db.plannings.filter((p) => p.agent_id === agent && p.year === year && p.month === month && (!mine || root(p) !== root(mine)) && (inForce(family(p)) ?? family(p).at(-1)).id === p.id).flatMap((p) => p.shifts));
    },
  },
  requests: {
    async list(kind) { return copy(db.requests[kind]).sort((a, b) => b.created_at.localeCompare(a.created_at)); },
    async update(kind, id, values) { Object.assign(find(kind, id), values); persist(); },
    async remove(kind, id) { db.requests[kind] = db.requests[kind].filter((r) => r.id !== id); persist(); },
    async cvUrl() { throw Error('Démo : aucun CV réel à télécharger.'); },
    async reply(kind, id, subject, message) {
      const r = find(kind, id), at = new Date();
      r.replied_at = at.toISOString(); r.status = 'traite';
      r.notes = [r.notes, `[Démo, réponse simulée le ${at.toLocaleDateString('fr-FR')}] ${subject}\n${message}`].filter(Boolean).join('\n\n');
      persist();
      return { replied_at: r.replied_at, notes: r.notes, status: r.status };
    },
  },
};

const TITLES = { planning: 'Créer un planning', agents: 'Agents', magasins: 'Magasins', plannings: 'Plannings enregistrés', devis: 'Demandes de devis', contacts: 'Messages de contact', candidatures: 'Candidatures (CV)', parametres: 'Paramètres de l\'entreprise' };
let timer;
window.__demo = {
  repo, search: '',
  replace(url) { this.search = url.includes('?') ? url.slice(url.indexOf('?')) : ''; },
  notice(text) { const n = document.getElementById('demo-notice'); n.textContent = text; n.hidden = false; clearTimeout(timer); timer = setTimeout(() => (n.hidden = true), 4000); },
  reset() { db = seed(); persist(); show(current); },
  async savePdf(doc, filename) {
    if (!window.claude?.use) return doc.save(filename);
    const downloads = await window.claude.use('downloads');
    if (!downloads) throw Error('Téléchargement indisponible ici.');
    await downloads.save({ filename, data: doc.output('blob') });
  },
};

const [{ default: AdminShell }, { default: renderer }] = await Promise.all([import('./assets/AdminShell.CMTw18bY.js'), import('./assets/client.BXx7h2pV.js')]);
let current, host;
function show(section, search = '') {
  current = section; window.__demo.search = search;
  host?.dispatchEvent(new CustomEvent('astro:unmount')); host?.remove();
  host = document.createElement('div'); host.setAttribute('ssr', ''); document.getElementById('app').replaceChildren(host);
  renderer(host)(AdminShell, { section, title: TITLES[section] }, {}, { client: 'only' });
  scrollTo(0, 0);
}
const fromHash = () => (TITLES[location.hash.slice(1)] ? location.hash.slice(1) : 'plannings');
addEventListener('click', (e) => {
  const m = e.target.closest?.('a')?.getAttribute('href')?.match(/^\/admin\/([a-z]+)\/(\?.*)?$/);
  if (!m || !TITLES[m[1]]) return;
  e.preventDefault();
  history.replaceState(null, '', '#' + m[1]);
  show(m[1], m[2]);
});
addEventListener('hashchange', () => show(fromHash()));
show(fromHash());
