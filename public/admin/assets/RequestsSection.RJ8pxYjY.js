import { t as e } from "./react.B54jxNxs.js";
import { a as t, c as n, i as r, l as i, n as a, o, r as s, s as c, t as l, u } from "./repo.TMXbvL1R.js";
import { i as d, r as f } from "./Screens.O-YkHqly.js";
import { c as p, i as m, l as h, n as g, o as _, r as v, t as y, u as b } from "./ui.BA7nGZwY.js";
var x = e(),
  S = d(),
  C = { nouveau: `danger`, lu: `warn`, traite: `ok` },
  w = (e) => new Date(e).toLocaleString(`fr-FR`, { timeZone: `Europe/Paris`, dateStyle: `short`, timeStyle: `short` }),
  T = (e) => new Date(e).toLocaleDateString(`fr-FR`, { timeZone: `Europe/Paris` });
// Mentions obligatoires de tout courrier (article L. 612-15 du CSI), d'après les Paramètres.
import { i as lignesAutorisation, r as numeros, n as mentionLegale } from "./legal.CllpQ-y3.js";
function signature(reglages) {
  return [`Hysope Sécurité Privée`, `07 66 55 66 26`, ...lignesAutorisation(numeros(reglages)), mentionLegale].join(`\n`);
}
function dossierDe(t) {
  return t.dossier ?? (t.poste === `stage` ? `stage` : `emploi`);
}
function E({ kind: e }) {
  let r = l(),
    o = a[e],
    {
      data: c,
      error: d,
      loading: E,
      reload: O,
    } = h(async () => {
      let [t, n] = await Promise.all([r.requests.list(e), r.settings.get()]);
      return { items: t, retentionDays: n[o.retentionKey] };
    }, [e]),
    [k, A] = (0, x.useState)(``),
    [j, M] = (0, x.useState)(``),
    [N, P] = (0, x.useState)(() => new URLSearchParams(window.location.search).get(`id`)),
    F = b(),
    I = c?.items ?? [],
    L = (0, x.useMemo)(() => (c ? t(I, c.retentionDays) : []), [c, I]),
    R = new Set(L.map((e) => e.id)),
    [dossier, setDossier] = (0, x.useState)(`emploi`),
    rangement = dossierDe,
    z = I.filter((t0) => e !== `candidatures` || rangement(t0) === dossier).filter((e) => {
      if (k && e.status !== k) return !1;
      let t = j.trim().toLowerCase();
      return !t || `${n(e)} ${e.societe ?? ``} ${e.email} ${e.telephone ?? ``} ${e.message ?? ``}`.toLowerCase().includes(t);
    }),
    B = { nouveau: 0, lu: 0, traite: 0 };
  let J0 = I.filter((t) => e !== `candidatures` || rangement(t) === dossier);
  J0.forEach((e) => B[e.status]++);
  let V = I.find((e) => e.id === N) ?? null,
    H = (e) => {
      (P(e), window.history.replaceState(null, ``, `?id=${e}`));
    },
    U = () => {
      (P(null), window.history.replaceState(null, ``, window.location.pathname));
    };
  (0, x.useEffect)(() => {
    V?.status === `nouveau` &&
      r.requests
        .update(e, V.id, { status: `lu` })
        .then(O)
        .catch(() => void 0);
  }, [V?.id]);
  async function W() {
    try {
      for (let t of L) await r.requests.remove(e, t.id);
      F.show(`${L.length} demande${L.length > 1 ? `s` : ``} supprimée${L.length > 1 ? `s` : ``}`);
    } catch (e) {
      F.show(e instanceof Error ? e.message : `Suppression impossible.`, `error`);
    }
    O();
  }
  return d
    ? (0, S.jsx)(m, { text: d })
    : E && !c
      ? (0, S.jsx)(`p`, { role: `status`, children: `Chargement…` })
      : (0, S.jsxs)(`div`, {
          className: `space-y-5`,
          children: [
            L.length > 0 &&
              c &&
              (0, S.jsxs)(`div`, {
                role: `alert`,
                className: `flex flex-wrap items-center justify-between gap-3 rounded-lg border-l-4 border-amber-500 bg-amber-50 p-4 text-sm text-amber-900`,
                children: [
                  (0, S.jsxs)(`p`, {
                    className: `flex items-start gap-2`,
                    children: [
                      (0, S.jsx)(f, { name: `alert`, className: `mt-0.5 h-5 w-5 shrink-0` }),
                      (0, S.jsxs)(`span`, {
                        children: [
                          (0, S.jsxs)(`strong`, {
                            children: [
                              L.length,
                              ` `,
                              L.length > 1 ? `${o.label.toLowerCase()} dépassent` : `${o.singular} dépasse`,
                            ],
                          }),
                          ` `,
                          `la durée de conservation de `,
                          u(c.retentionDays),
                          ` après le dernier contact, fixée dans les Paramètres : à supprimer pour respecter le RGPD.`,
                        ],
                      }),
                    ],
                  }),
                  (0, S.jsx)(g, {
                    icon: `trash`,
                    danger: !0,
                    label: `Supprimer ${L.length > 1 ? `ces ${L.length} demandes` : `cette demande`}`,
                    confirmLabel: `Suppression définitive ?`,
                    onConfirm: W,
                  }),
                ],
              }),
            I.length === 0
              ? (0, S.jsx)(v, {
                  icon: e === `candidatures` ? `badge` : e === `contacts` ? `mail` : `doc`,
                  title: `Aucune ${o.singular} pour l'instant`,
                  text: `Les demandes envoyées depuis le site apparaîtront ici, avec un email de notification à chaque nouvelle demande.`,
                })
              : (0, S.jsxs)(S.Fragment, {
                  children: [
                    e === `candidatures` &&
                  (0, S.jsx)(`div`, {
                    role: `group`,
                    "aria-label": `Dossiers de CV`,
                    className: `flex flex-wrap gap-3`,
                    children: [[`emploi`, `Emploi`], [`stage`, `Stage`]].map(([k0, nom]) =>
                      (0, S.jsxs)(`button`, {
                        type: `button`,
                        "aria-pressed": dossier === k0,
                        onClick: () => setDossier(k0),
                        className: `inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold shadow-sm ${dossier === k0 ? `bg-navy-700 text-white` : `bg-white text-navy-700 hover:bg-mist`}`,
                        children: [(0, S.jsx)(f, { name: `folder`, className: `h-5 w-5` }), `${nom} (${I.filter((t) => rangement(t) === k0).length})`],
                      }, k0)),
                  }),
                (0, S.jsxs)(`div`, {
                      className: `flex flex-wrap items-end gap-3`,
                      children: [
                        (0, S.jsxs)(`div`, {
                          className: `relative w-full max-w-xs`,
                          children: [
                            (0, S.jsx)(f, {
                              name: `search`,
                              className: `pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-body`,
                            }),
                            (0, S.jsx)(`label`, { htmlFor: `req-search`, className: `sr-only`, children: `Rechercher` }),
                            (0, S.jsx)(`input`, {
                              id: `req-search`,
                              type: `search`,
                              placeholder: `Rechercher un nom, un email…`,
                              value: j,
                              onChange: (e) => M(e.target.value),
                              className: `${p} pl-9`,
                            }),
                          ],
                        }),
                        (0, S.jsx)(`div`, {
                          role: `group`,
                          "aria-label": `Filtrer par statut`,
                          className: `flex flex-wrap gap-1 rounded-lg bg-white p-1 shadow-sm`,
                          children: [``, `nouveau`, `lu`, `traite`].map((e) =>
                            (0, S.jsx)(
                              `button`,
                              {
                                type: `button`,
                                "aria-pressed": k === e,
                                onClick: () => A(e),
                                className: `rounded-md px-3 py-1.5 text-sm font-medium ${k === e ? `bg-navy-700 text-white` : `text-navy-700 hover:bg-mist`}`,
                                children: e ? `${s[e]} (${B[e]})` : `Toutes (${J0.length})`,
                              },
                              e || `tous`,
                            ),
                          ),
                        }),
                      ],
                    }),
                    (0, S.jsx)(`ul`, {
                      className: `space-y-3 lg:hidden`,
                      children: z.map((t) =>
                        (0, S.jsx)(
                          `li`,
                          {
                            children: (0, S.jsxs)(`button`, {
                              type: `button`,
                              onClick: () => H(t.id),
                              className: `w-full rounded-xl bg-white p-4 text-left shadow-sm`,
                              children: [
                                (0, S.jsxs)(`span`, {
                                  className: `flex items-start justify-between gap-2`,
                                  children: [
                                    (0, S.jsx)(`span`, { className: `font-semibold text-navy-900`, children: n(t) }),
                                    (0, S.jsx)(y, { tone: C[t.status], children: s[t.status] }),
                                  ],
                                }),
                                (0, S.jsx)(`span`, { className: `mt-1 block text-xs`, children: w(t.created_at) }),
                                i(e, t) && (0, S.jsx)(`span`, { className: `mt-1 block text-sm`, children: i(e, t) }),
                                R.has(t.id) &&
                                  (0, S.jsx)(`span`, {
                                    className: `mt-2 block text-xs font-semibold text-amber-800`,
                                    children: `Durée de conservation dépassée`,
                                  }),
                              ],
                            }),
                          },
                          t.id,
                        ),
                      ),
                    }),
                    (0, S.jsx)(`div`, {
                      className: `hidden overflow-x-auto rounded-xl bg-white shadow-sm lg:block`,
                      children: (0, S.jsxs)(`table`, {
                        className: `w-full text-left text-sm`,
                        children: [
                          (0, S.jsx)(`thead`, {
                            className: `border-b border-line bg-mist text-xs tracking-wide text-body uppercase`,
                            children: (0, S.jsxs)(`tr`, {
                              children: [
                                (0, S.jsx)(`th`, { scope: `col`, className: `px-4 py-3`, children: `Reçue le` }),
                                (0, S.jsx)(`th`, {
                                  scope: `col`,
                                  className: `px-4 py-3`,
                                  children: e === `devis` ? `Client` : e === `candidatures` ? `Candidat` : `Expéditeur`,
                                }),
                                (0, S.jsx)(`th`, {
                                  scope: `col`,
                                  className: `px-4 py-3`,
                                  children: e === `devis` ? `Prestation` : e === `candidatures` ? `Poste` : `Message`,
                                }),
                                (0, S.jsx)(`th`, { scope: `col`, className: `px-4 py-3`, children: `Statut` }),
                                (0, S.jsx)(`th`, { scope: `col`, className: `px-4 py-3`, children: `Réponse` }),
                                (0, S.jsx)(`th`, {
                                  scope: `col`,
                                  className: `px-4 py-3`,
                                  children: (0, S.jsx)(`span`, { className: `sr-only`, children: `Actions` }),
                                }),
                              ],
                            }),
                          }),
                          (0, S.jsx)(`tbody`, {
                            className: `divide-y divide-line`,
                            children: z.map((t) =>
                              (0, S.jsxs)(
                                `tr`,
                                {
                                  onClick: () => H(t.id),
                                  className: `cursor-pointer hover:bg-mist/50 ${t.status === `nouveau` ? `font-semibold` : ``}`,
                                  children: [
                                    (0, S.jsx)(`td`, {
                                      className: `px-4 py-3 whitespace-nowrap tabular-nums`,
                                      children: w(t.created_at),
                                    }),
                                    (0, S.jsxs)(`td`, {
                                      className: `px-4 py-3`,
                                      children: [
                                        (0, S.jsx)(`span`, { className: `text-navy-900`, children: n(t) }),
                                        t.societe &&
                                          (0, S.jsx)(`span`, { className: `block text-xs font-normal`, children: t.societe }),
                                      ],
                                    }),
                                    (0, S.jsxs)(`td`, {
                                      className: `max-w-xs px-4 py-3 font-normal`,
                                      children: [
                                        i(e, t),
                                        R.has(t.id) &&
                                          (0, S.jsx)(`span`, {
                                            className: `mt-1 block text-xs font-semibold text-amber-800`,
                                            children: `Durée de conservation dépassée`,
                                          }),
                                      ],
                                    }),
                                    (0, S.jsx)(`td`, {
                                      className: `px-4 py-3`,
                                      children: (0, S.jsx)(y, { tone: C[t.status], children: s[t.status] }),
                                    }),
                                    (0, S.jsx)(`td`, {
                                      className: `px-4 py-3 font-normal whitespace-nowrap`,
                                      children: t.replied_at ? T(t.replied_at) : `—`,
                                    }),
                                    (0, S.jsx)(`td`, {
                                      className: `px-4 py-3 text-right`,
                                      children: (0, S.jsxs)(`button`, {
                                        type: `button`,
                                        onClick: () => H(t.id),
                                        className: `inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium text-navy-700 hover:bg-mist`,
                                        children: [(0, S.jsx)(f, { name: `doc`, className: `h-4 w-4` }), ` Ouvrir`],
                                      }),
                                    }),
                                  ],
                                },
                                t.id,
                              ),
                            ),
                          }),
                        ],
                      }),
                    }),
                    z.length === 0 &&
                      (0, S.jsx)(`p`, { className: `text-sm`, children: `Aucune demande ne correspond à ces critères.` }),
                  ],
                }),
            (0, S.jsx)(_, {
              open: !!V,
              wide: !0,
              title: V ? `${n(V)} · ${w(V.created_at)}` : ``,
              onClose: U,
              children:
                V &&
                (0, S.jsx)(
                  D,
                  {
                    kind: e,
                    item: V,
                    expired: R.has(V.id),
                    onChanged: O,
                    onDeleted: () => {
                      (U(), F.show(`Demande supprimée`), O());
                    },
                    notify: F.show,
                  },
                  V.id,
                ),
            }),
            F.node,
          ],
        });
}
function D({ kind: e, item: t, expired: i, onChanged: u, onDeleted: d, notify: h }) {
  let _ = l(),
    v = a[e],
    y = n(t),
    [b, C] = (0, x.useState)(t.notes ?? ``),
    [E, D] = (0, x.useState)(v.replySubject),
    [O, k] = (0, x.useState)(`Bonjour ${y},\n\n\n\nCordialement,\nHysope Sécurité Privée`),
    [A, j] = (0, x.useState)(``),
    [M, N] = (0, x.useState)(``);
  (0, x.useEffect)(() => C(t.notes ?? ``), [t.notes]);
  let [reglages, setReglages] = (0, x.useState)(null);
  (0, x.useEffect)(() => {
    _.settings.get().then(setReglages).catch(() => void 0);
  }, []);
  let P = `mailto:${t.email}?subject=${encodeURIComponent(E)}&body=${encodeURIComponent(`${O}\n\n-- \n${signature(reglages)}`)}`;
  async function F(n) {
    try {
      (await _.requests.update(e, t.id, { status: n }), u());
    } catch (e) {
      h(e instanceof Error ? e.message : `Erreur.`, `error`);
    }
  }
  async function I() {
    j(`notes`);
    try {
      (await _.requests.update(e, t.id, { notes: b.trim() || null }), h(`Notes enregistrées`), u());
    } catch (e) {
      h(e instanceof Error ? e.message : `Erreur.`, `error`);
    } finally {
      j(``);
    }
  }
  async function L(n) {
    if ((n.preventDefault(), N(``), E.trim().length < 3)) return N(`Saisissez un objet.`);
    if (O.trim().length < 5) return N(`Saisissez votre message.`);
    j(`reply`);
    try {
      let n = await _.requests.reply(e, t.id, E.trim(), O.trim());
      (C(n.notes), h(`Réponse envoyée à ${t.email}`), u());
    } catch (e) {
      N(e instanceof Error ? e.message : `La réponse n’a pas pu être envoyée.`);
    } finally {
      j(``);
    }
  }
  async function R() {
    if (t.cv_path) {
      j(`cv`);
      try {
        window.location.assign(await _.requests.cvUrl(t.cv_path));
      } catch (e) {
        h(e instanceof Error ? e.message : `CV inaccessible.`, `error`);
      } finally {
        j(``);
      }
    }
  }
  return (0, S.jsxs)(`div`, {
    className: `space-y-6`,
    children: [
      (0, S.jsxs)(`div`, {
        className: `flex flex-wrap items-center gap-2`,
        children: [
          e === `candidatures` &&
            (0, S.jsxs)(`label`, {
              className: `mr-4 flex items-center gap-2 text-sm font-semibold text-navy-900`,
              children: [
                `Dossier :`,
                (0, S.jsxs)(`select`, {
                  id: `cv-dossier`,
                  className: `rounded-md border border-line bg-white px-2 py-1.5 text-sm font-medium`,
                  value: dossierDe(t),
                  onChange: async (n) => {
                    let d = n.target.value;
                    try {
                      await _.requests.update(e, t.id, { dossier: d });
                      h(d === `stage` ? `CV rangé dans le dossier Stage` : `CV rangé dans le dossier Emploi`);
                      u();
                    } catch (n) {
                      h(n instanceof Error ? n.message : `Erreur.`, `error`);
                    }
                  },
                  children: [(0, S.jsx)(`option`, { value: `emploi`, children: `Emploi` }), (0, S.jsx)(`option`, { value: `stage`, children: `Stage` })],
                }),
              ],
            }),
          (0, S.jsx)(`span`, { className: `text-sm font-semibold text-navy-900`, children: `Statut :` }),
          [`nouveau`, `lu`, `traite`].map((e) =>
            (0, S.jsx)(
              `button`,
              {
                type: `button`,
                "aria-pressed": t.status === e,
                onClick: () => F(e),
                className: `rounded-full px-3 py-1 text-sm font-medium ring-1 ${t.status === e ? `bg-navy-700 text-white ring-navy-700` : `text-navy-700 ring-line hover:bg-mist`}`,
                children: s[e],
              },
              e,
            ),
          ),
          t.replied_at && (0, S.jsxs)(`span`, { className: `text-sm`, children: [`· Répondu le `, T(t.replied_at)] }),
        ],
      }),
      i &&
        (0, S.jsxs)(`p`, {
          className: `rounded-md bg-amber-50 p-3 text-sm text-amber-900`,
          children: [
            `Dernier contact il y a `,
            r(o(t)),
            ` jours : la durée de conservation est dépassée. Pensez à la supprimer.`,
          ],
        }),
      (0, S.jsxs)(`dl`, {
        className: `grid gap-x-6 gap-y-1 rounded-xl bg-mist px-4 pt-2 pb-4 sm:pt-4 text-sm sm:grid-cols-[11rem_1fr] sm:gap-y-3`,
        children: [
          c(e, t).map(([e, t]) =>
            (0, S.jsxs)(
              `div`,
              {
                className: `contents`,
                children: [
                  (0, S.jsx)(`dt`, { className: `mt-2 font-semibold text-navy-900 sm:mt-0`, children: e }),
                  (0, S.jsx)(`dd`, {
                    className: `break-words whitespace-pre-wrap`,
                    children:
                      e === `Email`
                        ? (0, S.jsx)(`a`, { className: `text-navy-700 underline`, href: `mailto:${t}`, children: t })
                        : t,
                  }),
                ],
              },
              e,
            ),
          ),
          e === `candidatures` &&
            (0, S.jsxs)(`div`, {
              className: `contents`,
              children: [
                (0, S.jsx)(`dt`, {
                  className: `mt-2 font-semibold text-navy-900 sm:mt-0`,
                  children: `Carte professionnelle déclarée`,
                }),
                (0, S.jsx)(`dd`, { children: t.carte_pro === !0 ? `Oui` : t.carte_pro === !1 ? `Non` : `Non renseigné` }),
              ],
            }),
          (0, S.jsxs)(`div`, {
            className: `contents`,
            children: [
              (0, S.jsx)(`dt`, { className: `mt-2 font-semibold text-navy-900 sm:mt-0`, children: `Consentement RGPD` }),
              (0, S.jsxs)(`dd`, { children: [`Accepté le `, w(t.consent_at)] }),
            ],
          }),
        ],
      }),
      e === `candidatures` &&
        (0, S.jsxs)(`div`, {
          className: `flex flex-wrap items-center gap-3`,
          children: [
            t.cv_path
              ? (0, S.jsxs)(`button`, {
                  type: `button`,
                  className: `btn-secondary min-h-10 px-4 py-2 text-sm`,
                  disabled: A === `cv`,
                  onClick: R,
                  children: [
                    (0, S.jsx)(f, { name: `download`, className: `h-4 w-4` }),
                    ` `,
                    A === `cv` ? `Préparation…` : `Télécharger le CV`,
                  ],
                })
              : (0, S.jsx)(`p`, {
                  className: `text-sm italic`,
                  children: `Aucun CV enregistré dans l'espace admin (il a pu être reçu en pièce jointe de l'email).`,
                }),
            t.cv_path && (0, S.jsx)(`p`, { className: `text-xs`, children: `Lien sécurisé valable 60 secondes.` }),
          ],
        }),
      (0, S.jsxs)(`section`, {
        "aria-labelledby": `titre-notes`,
        children: [
          (0, S.jsx)(`h3`, { id: `titre-notes`, className: `text-base`, children: `Notes internes` }),
          (0, S.jsx)(`label`, { htmlFor: `req-notes`, className: `sr-only`, children: `Notes internes` }),
          (0, S.jsx)(`textarea`, {
            id: `req-notes`,
            rows: 4,
            value: b,
            onChange: (e) => C(e.target.value),
            className: `mt-2 ${p}`,
            placeholder: `Visibles uniquement dans l'espace admin`,
          }),
          (0, S.jsx)(`button`, {
            type: `button`,
            className: `btn-secondary mt-2 min-h-10 px-4 py-2 text-sm`,
            disabled: A === `notes` || b === (t.notes ?? ``),
            onClick: I,
            children: A === `notes` ? `Enregistrement…` : `Enregistrer les notes`,
          }),
        ],
      }),
      (0, S.jsxs)(`form`, {
        onSubmit: L,
        noValidate: !0,
        "aria-labelledby": `titre-reponse`,
        className: `space-y-3 rounded-xl border border-line p-4`,
        children: [
          (0, S.jsxs)(`h3`, { id: `titre-reponse`, className: `text-base`, children: [`Répondre à `, t.email] }),
          M && (0, S.jsx)(m, { text: M }),
          (0, S.jsxs)(`div`, {
            children: [
              (0, S.jsx)(`label`, {
                htmlFor: `rep-objet`,
                className: `block text-sm font-semibold text-navy-900`,
                children: `Objet`,
              }),
              (0, S.jsx)(`input`, {
                id: `rep-objet`,
                value: E,
                onChange: (e) => D(e.target.value),
                maxLength: 200,
                className: `mt-1 ${p}`,
              }),
            ],
          }),
          (0, S.jsxs)(`div`, {
            children: [
              (0, S.jsx)(`label`, {
                htmlFor: `rep-message`,
                className: `block text-sm font-semibold text-navy-900`,
                children: `Message`,
              }),
              (0, S.jsx)(`textarea`, {
                id: `rep-message`,
                rows: 7,
                value: O,
                onChange: (e) => k(e.target.value),
                maxLength: 5e3,
                className: `mt-1 ${p}`,
              }),
            ],
          }),
          (0, S.jsxs)(`div`, {
            className: `flex flex-wrap items-center gap-3`,
            children: [
              (0, S.jsxs)(`button`, {
                type: `submit`,
                className: `btn-primary min-h-10 px-4 py-2 text-sm`,
                disabled: A === `reply`,
                children: [
                  (0, S.jsx)(f, { name: `mail`, className: `h-4 w-4` }),
                  ` `,
                  A === `reply` ? `Envoi…` : `Envoyer la réponse`,
                ],
              }),
              (0, S.jsx)(`a`, {
                href: P,
                className: `inline-flex items-center gap-1.5 text-sm font-medium text-navy-700 underline`,
                children: `Ouvrir dans ma messagerie`,
              }),
            ],
          }),
          (0, S.jsxs)(`div`, {
            className: `rounded-md bg-mist p-3 text-xs`,
            children: [
              (0, S.jsx)(`p`, { className: `font-semibold text-navy-900`, children: `Ajouté automatiquement sous votre message :` }),
              (0, S.jsx)(`p`, { style: { whiteSpace: `pre-line`, marginTop: 4 }, children: signature(reglages) }),
            ],
          }),
          (0, S.jsx)(`p`, { className: `text-xs`, children: `La réponse envoyée est ajoutée aux notes internes avec sa date.` }),
        ],
      }),
      (0, S.jsx)(`div`, {
        className: `flex justify-end border-t border-line pt-4`,
        children: (0, S.jsx)(g, {
          icon: `trash`,
          danger: !0,
          label: `Supprimer cette ${v.singular}`,
          confirmLabel: e === `candidatures` ? `Supprimer la candidature et son CV ?` : `Suppression définitive ?`,
          onConfirm: async () => {
            try {
              (await _.requests.remove(e, t.id), d());
            } catch (e) {
              h(e instanceof Error ? e.message : `Suppression impossible.`, `error`);
            }
          },
        }),
      }),
    ],
  });
}
export { E as default };
