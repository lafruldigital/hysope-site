// Serveur du site Hysope (Cloudflare Workers) : formulaires, emails et réponses de l'espace admin.
// Les pages de public/ sont servies par Cloudflare ; seul /api/* passe par ce fichier.
import { r as valider, t as libelle } from '../public/assets/validation.js';

const MENTION = "L'autorisation d'exercice ne confère aucune prérogative de puissance publique à l'entreprise ou aux personnes qui en bénéficient.";
const MAX_CV = 5 * 1024 * 1024;
const FORMULAIRES = {
  devis: { table: 'quotes', ecran: 'devis', nom: 'demande de devis', champs: ['nom', 'societe', 'email', 'telephone', 'prestation', 'lieu', 'date_debut', 'date_fin', 'message'] },
  contact: { table: 'contacts', ecran: 'contacts', nom: 'message de contact', champs: ['nom', 'email', 'message'] },
  candidature: { table: 'applications', ecran: 'candidatures', nom: 'candidature', champs: ['prenom', 'nom', 'email', 'telephone', 'ville', 'poste', 'message'] },
};
const TABLES = { devis: 'quotes', contacts: 'contacts', candidatures: 'applications' };

const json = (corps, status = 200) => new Response(JSON.stringify(corps), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const refus = (message, status, errors) => json({ ok: false, message, ...(errors && { errors }) }, status);
const echapper = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const manque = (env, ...noms) => noms.filter((n) => !env[n]);

/** Appel à Supabase. Les clés récentes (sb_…) vont seulement dans « apikey », les anciennes aussi dans « Authorization ». */
function supabase(env, chemin, { cle = env.SUPABASE_SECRET_KEY, jeton, headers, ...options } = {}) {
  const auth = jeton ?? (cle.startsWith('eyJ') ? cle : null);
  return fetch(env.SUPABASE_URL.replace(/\/$/, '') + chemin, { ...options, headers: { apikey: cle, ...(auth && { authorization: `Bearer ${auth}` }), ...headers } });
}

async function envoyerEmail(env, { a, objet, texte, repondreA, nomExpediteur = 'Hysope Sécurité Privée' }) {
  const r = await fetch(env.BREVO_API_URL || 'https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { name: nomExpediteur, email: env.MAIL_FROM }, to: a.map((email) => ({ email })), subject: objet, textContent: texte,
      htmlContent: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#231f20;white-space:pre-line">${echapper(texte)}</div>`,
      ...(repondreA && { replyTo: { email: repondreA } }),
    }),
  });
  if (!r.ok) throw new Error(`Brevo ${r.status}`);
}

/** Bas de chaque email : numéro(s) d'autorisation et mention de l'article L. 612-14 du Code de la sécurité intérieure. */
function signature(reglages) {
  const autres = (reglages?.establishments ?? []).filter((e) => e?.number);
  return ['Hysope Sécurité Privée', '07 66 55 66 26',
    `Autorisation d'exercer : ${reglages?.cnaps_number || 'AUT-010-2123-06-25-20240938844'}`,
    ...autres.map((e) => `Autorisation d'exercer : ${e.number} (${e.label})`), MENTION].join('\n');
}
async function reglages(env, options) {
  const r = await supabase(env, '/rest/v1/settings?select=cnaps_number,establishments,reply_from_name&id=eq.1', options);
  return r.ok ? (await r.json())[0] : null;
}

async function robot(env, jeton, ip) {
  const r = await fetch(env.TURNSTILE_API_URL || 'https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ secret: env.TURNSTILE_SECRET_KEY, response: jeton, remoteip: ip }),
  });
  return !(await r.json()).success;
}

async function recevoir(type, request, env, ctx) {
  const f = FORMULAIRES[type];
  const absents = manque(env, 'SUPABASE_URL', 'SUPABASE_SECRET_KEY', 'TURNSTILE_SECRET_KEY');
  if (absents.length) {
    console.error('Réglages manquants :', absents.join(', '));
    return refus('Le formulaire est momentanément indisponible. Appelez-nous au 07 66 55 66 26.', 503);
  }
  if (Number(request.headers.get('content-length') ?? 0) > MAX_CV + 200_000) return refus('Le CV ne doit pas dépasser 5 Mo.', 413);
  let form;
  try { form = await request.formData(); } catch { return refus('Formulaire illisible. Merci de réessayer.', 400); }
  if (form.get('site_web')) return json({ ok: true }); // champ piège rempli par un robot : on ne garde rien

  const valeurs = Object.fromEntries([...form].filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, v.trim()]));
  const cv = form.get('cv');
  const fichier = cv && typeof cv !== 'string' && cv.size > 0 ? cv : null;
  const erreurs = valider(type, valeurs, valeurs.consentement === 'oui', fichier);
  if (type === 'candidature' && fichier && !erreurs.cv) {
    const debut = new TextDecoder().decode(await fichier.slice(0, 5).arrayBuffer());
    if (debut !== '%PDF-') erreurs.cv = 'Le CV doit être un fichier PDF.';
  }
  if (Object.keys(erreurs).length) return refus('Certains champs sont à corriger :', 422, erreurs);
  if (await robot(env, valeurs['cf-turnstile-response'] ?? '', request.headers.get('cf-connecting-ip') ?? undefined))
    return refus('La vérification anti-spam a échoué. Merci de réessayer.', 403);

  const ligne = Object.fromEntries(f.champs.map((c) => [c, valeurs[c] || null]));
  ligne.id = crypto.randomUUID();
  if (type === 'candidature') {
    ligne.carte_pro = valeurs.carte_pro === 'oui';
    ligne.dossier = valeurs.poste === 'stage' ? 'stage' : 'emploi';
    ligne.cv_path = `${ligne.id}.pdf`;
    const envoi = await supabase(env, `/storage/v1/object/cv/${ligne.cv_path}`, { method: 'POST', headers: { 'content-type': 'application/pdf' }, body: await fichier.arrayBuffer() });
    if (!envoi.ok) { console.error('CV non enregistré', envoi.status); return refus('Votre CV n’a pas pu être enregistré. Merci de réessayer.', 502); }
  }
  const ajout = await supabase(env, `/rest/v1/${f.table}`, { method: 'POST', headers: { 'content-type': 'application/json', prefer: 'return=minimal' }, body: JSON.stringify(ligne) });
  if (!ajout.ok) {
    console.error('Demande non enregistrée', ajout.status, (await ajout.text()).slice(0, 200));
    if (ligne.cv_path) ctx.waitUntil(supabase(env, `/storage/v1/object/cv/${ligne.cv_path}`, { method: 'DELETE' }));
    return refus('Votre demande n’a pas pu être enregistrée. Merci de réessayer ou de nous appeler au 07 66 55 66 26.', 502);
  }
  // La demande est enregistrée : un email en échec ne doit pas faire croire le contraire au visiteur.
  if (!manque(env, 'BREVO_API_KEY', 'MAIL_FROM', 'MAIL_TO').length) {
    const qui = [ligne.prenom, ligne.nom].filter(Boolean).join(' ');
    const sujet = type === 'devis' ? libelle('prestation', ligne.prestation) : type === 'candidature' ? libelle('poste', ligne.poste) : '';
    ctx.waitUntil((async () => envoyerEmail(env, {
      a: env.MAIL_TO.split(',').map((e) => e.trim()).filter(Boolean),
      objet: `Site : nouvelle ${f.nom}`.replace('nouvelle message', 'nouveau message'),
      texte: `${qui}${sujet ? `, ${sujet}` : ''}\n\nOuvrir dans l'espace admin :\n${new URL(request.url).origin}/admin/${f.ecran}/?id=${ligne.id}\n\n-- \n${signature(await reglages(env))}`,
    }))().catch((e) => console.error('Notification non envoyée', e.message)));
  }
  return json({ ok: true });
}

async function repondre(request, env) {
  if (manque(env, 'SUPABASE_URL', 'SUPABASE_PUBLISHABLE_KEY').length) return refus('La base de données n’est pas encore reliée.', 503);
  const jeton = /^Bearer (\S+)$/.exec(request.headers.get('authorization') ?? '')?.[1];
  if (!jeton) return refus('Session expirée : reconnectez-vous.', 401);
  // Tout se fait avec les droits de la personne connectée, jamais avec la clé secrète.
  const moi = { cle: env.SUPABASE_PUBLISHABLE_KEY, jeton };
  const droit = await supabase(env, '/rest/v1/rpc/is_admin', { ...moi, method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
  if (!droit.ok || (await droit.json()) !== true) return refus('Accès refusé.', 403);
  if (manque(env, 'BREVO_API_KEY', 'MAIL_FROM').length) return refus('L’envoi d’emails n’est pas encore relié (Brevo).', 503);

  const { kind, id, subject, message } = await request.json().catch(() => ({}));
  const table = TABLES[kind];
  const objet = String(subject ?? '').replace(/\s+/g, ' ').trim(), corps = String(message ?? '').trim();
  if (!Object.hasOwn(TABLES, kind ?? '') || !/^[0-9a-f-]{36}$/i.test(id ?? '')) return refus('Demande inconnue.', 400);
  if (objet.length < 3 || objet.length > 200 || corps.length < 5 || corps.length > 5000) return refus('Vérifiez l’objet et le message.', 422);
  const lue = await supabase(env, `/rest/v1/${table}?select=email,notes&id=eq.${id}`, moi);
  const demande = lue.ok ? (await lue.json())[0] : null;
  if (!demande) return refus('Cette demande n’existe plus.', 404);

  const r = await reglages(env, moi);
  try {
    await envoyerEmail(env, { a: [demande.email], objet, texte: `${corps}\n\n-- \n${signature(r)}`, repondreA: env.MAIL_REPLY_TO || env.MAIL_FROM, nomExpediteur: r?.reply_from_name || undefined });
  } catch (e) { console.error('Réponse non envoyée', e.message); return refus('L’email n’a pas pu être envoyé. Réessayez dans quelques minutes.', 502); }

  const date = new Date();
  const suivi = { replied_at: date.toISOString(), status: 'traite', notes: [demande.notes, `[Réponse envoyée le ${date.toLocaleDateString('fr-FR', { timeZone: 'Europe/Paris' })}] ${objet}\n${corps}`].filter(Boolean).join('\n\n') };
  const maj = await supabase(env, `/rest/v1/${table}?id=eq.${id}`, { ...moi, method: 'PATCH', headers: { 'content-type': 'application/json', prefer: 'return=minimal' }, body: JSON.stringify(suivi) });
  if (!maj.ok) return refus('L’email est parti, mais le suivi n’a pas pu être enregistré. Ne renvoyez pas la réponse.', 500);
  return json({ ok: true, ...suivi });
}

export default {
  async fetch(request, env, ctx) {
    const { pathname, origin } = new URL(request.url);
    if (!pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    try {
      if (pathname === '/api/config' && request.method === 'GET')
        return json({ supabaseUrl: env.SUPABASE_URL ?? '', supabaseKey: env.SUPABASE_PUBLISHABLE_KEY ?? '', turnstileSiteKey: env.TURNSTILE_SITE_KEY ?? '' });
      if (request.method !== 'POST') return refus('Page introuvable.', 404);
      const venuDe = request.headers.get('origin');
      if (venuDe && venuDe !== origin) return refus('Origine refusée.', 403);
      const type = pathname.slice('/api/'.length).replace(/\/$/, '');
      if (Object.hasOwn(FORMULAIRES, type)) return await recevoir(type, request, env, ctx);
      if (type === 'admin/reply') return await repondre(request, env);
      return refus('Page introuvable.', 404);
    } catch (e) {
      console.error('Erreur', pathname, e.message);
      return refus('Une erreur est survenue. Merci de réessayer.', 500);
    }
  },
};
