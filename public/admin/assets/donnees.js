// Accès aux données de l'espace admin (Supabase). Les droits sont vérifiés par la base, pas ici.
const base = () => window.__supabase;
function verifier({ data, error }, action) {
  if (!error) return data;
  console.error(`[admin] ${action}`, error.code);
  // P0001 : message écrit par la base pour la personne (carte expirée, planning supprimé…)
  throw Error(error.code === 'P0001' ? error.message : `Impossible de ${action}. Vérifiez votre connexion puis réessayez.`);
}
const lire = async (requete, action) => verifier(await requete, action);

const COLONNES = {
  sites: 'id, name, client, address, color, archived_at',
  site_lines: 'id, site_id, label, address, position, weekly_hours, color, archived_at',
  agents: 'id, last_name, first_name, phone, email, address_street, postal_code, city, card_number, card_valid_until, notes, archived_at',
  creneaux: 'site_line_id, day, start_time, end_time, pause_minutes, kind, label',
};
const TABLES = { devis: 'quotes', contacts: 'contacts', candidatures: 'applications' };

function table(nom, tri, un, plusieurs) {
  return {
    list() { return tri.reduce((q, c) => q.order(c), base().from(nom).select(COLONNES[nom])).then((r) => verifier(r, `charger ${plusieurs}`) ?? []); },
    save({ id, ...valeurs }) {
      const q = id ? base().from(nom).update(valeurs).eq('id', id) : base().from(nom).insert(valeurs);
      return lire(q.select(COLONNES[nom]).single(), `enregistrer ${un}`);
    },
    setArchived(id, oui) { return lire(base().from(nom).update({ archived_at: oui ? new Date().toISOString() : null }).eq('id', id), `${oui ? 'archiver' : 'réactiver'} ${un}`); },
  };
}

// Versions d'un planning : même racine, la dernière version validée est « en vigueur ».
const racine = (p) => p.root_id ?? p.id;
const enVigueur = (famille) => famille.filter((p) => p.status === 'valide').sort((a, b) => a.version - b.version).at(-1);
const regrouper = (liste) => Map.groupBy ? Map.groupBy(liste, racine) : liste.reduce((m, p) => m.set(racine(p), [...(m.get(racine(p)) ?? []), p]), new Map());
const creneau = (s) => ({ ...s, start_time: s.start_time.slice(0, 5), end_time: s.end_time.slice(0, 5) });

async function appeler(chemin, corps) {
  const { data } = await base().auth.getSession();
  if (!data.session) throw Error('Session expirée : reconnectez-vous.');
  let r;
  try {
    r = await fetch(chemin, { method: 'POST', headers: { authorization: `Bearer ${data.session.access_token}`, 'content-type': 'application/json' }, body: JSON.stringify(corps) });
  } catch { throw Error('Connexion impossible. Vérifiez votre accès à Internet.'); }
  const reponse = await r.json().catch(() => ({}));
  if (!r.ok || !reponse.ok) throw Error(reponse.message ?? 'L’envoi a échoué. Réessayez.');
  return reponse;
}

const donnees = {
  sites: table('sites', ['name'], 'le magasin', 'les magasins'),
  lines: table('site_lines', ['position', 'label'], 'la ligne de planning', 'les lignes de planning'),
  agents: table('agents', ['last_name', 'first_name'], "l'agent", 'les agents'),
  restrictions: {
    get: (id) => lire(base().from('restrictions').select('agent_id, rest_weekdays, allowed_line_ids').eq('agent_id', id).maybeSingle(), 'charger les restrictions'),
    save: (r) => lire(base().from('restrictions').upsert(r), 'enregistrer les restrictions'),
  },
  settings: {
    async get() { const { id, updated_at, ...s } = await lire(base().from('settings').select('*').eq('id', 1).single(), 'charger les paramètres'); return s; },
    save: (s) => lire(base().from('settings').update({ ...s, updated_at: new Date().toISOString() }).eq('id', 1), 'enregistrer les paramètres'),
  },
  plannings: {
    async list() {
      const liste = (await lire(base().from('plannings').select('id, agent_id, year, month, target_hours, status, total_minutes, edition_date, updated_at, root_id, version')
        .order('year', { ascending: false }).order('month', { ascending: false }).order('version', { ascending: false }), 'charger les plannings')) ?? [];
      const familles = regrouper(liste);
      return [...familles.values()].flatMap((f) => f.map((p) => ({ ...p, target_hours: Number(p.target_hours), versions: f.length, current: enVigueur(f)?.id === p.id })));
    },
    async get(id) {
      const { shifts, ...p } = await lire(base().from('plannings').select(`id, agent_id, year, month, target_hours, status, rest_weekdays, unavailable_dates, line_ids, edition_date, validated_at, root_id, version, shifts(${COLONNES.creneaux}, position)`)
        .eq('id', id).order('position', { referencedTable: 'shifts' }).single(), 'ouvrir ce planning');
      return { ...p, target_hours: Number(p.target_hours), shifts: shifts.map(({ position, ...s }) => creneau(s)) };
    },
    save({ shifts, ...planning }, total_minutes) { return lire(base().rpc('save_planning', { p_planning: { ...planning, total_minutes }, p_shifts: shifts }), 'enregistrer le planning'); },
    remove: (id) => lire(base().from('plannings').delete().eq('id', id), 'supprimer le planning'),
    /** Créneaux du même agent dans ses autres plannings du mois. Les autres versions du même planning ne comptent pas. */
    async otherShifts(agent, annee, mois, saufId) {
      const liste = (await lire(base().from('plannings').select(`id, root_id, version, status, shifts(${COLONNES.creneaux})`).eq('agent_id', agent).eq('year', annee).eq('month', mois), 'vérifier les autres plannings')) ?? [];
      const moi = liste.find((p) => p.id === saufId);
      return [...regrouper(liste)].filter(([r]) => !moi || r !== racine(moi))
        .flatMap(([, f]) => (enVigueur(f) ?? f.sort((a, b) => a.version - b.version).at(-1)).shifts.map(creneau));
    },
  },
  requests: {
    list: (genre) => lire(base().from(TABLES[genre]).select('*').order('created_at', { ascending: false }), 'charger les demandes').then((r) => r ?? []),
    update: (genre, id, valeurs) => lire(base().from(TABLES[genre]).update(valeurs).eq('id', id), 'enregistrer la demande'),
    async remove(genre, id) {
      if (genre === 'candidatures') {
        const d = await lire(base().from('applications').select('cv_path').eq('id', id).maybeSingle(), 'supprimer la candidature');
        if (d?.cv_path) await lire(base().storage.from('cv').remove([d.cv_path]), 'supprimer le CV');
      }
      await lire(base().from(TABLES[genre]).delete().eq('id', id), 'supprimer la demande');
    },
    async cvUrl(chemin) { return (await lire(base().storage.from('cv').createSignedUrl(chemin, 60, { download: 'cv.pdf' }), 'ouvrir le CV')).signedUrl; },
    reply: (kind, id, subject, message) => appeler('/api/admin/reply', { kind, id, subject, message }),
  },
};
export const creerDonnees = () => donnees;
