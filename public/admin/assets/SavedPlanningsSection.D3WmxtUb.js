import { t as e } from "./react.B54jxNxs.js";
import { t } from "./repo.TMXbvL1R.js";
import { C as n, _ as r, a as i, d as a, l as o } from "./legal.CllpQ-y3.js";
import { i as s, r as c } from "./Screens.O-YkHqly.js";
import { c as l, i as u, l as d, n as f, r as p, t as m, u as h } from "./ui.BA7nGZwY.js";
import { t as g } from "./export.DOu3_fmE.js";
var _ = e(),
  v = s();
function y() {
  let e = t(),
    {
      data: s,
      error: y,
      loading: b,
      reload: x,
    } = d(async () => {
      let [t, n, r] = await Promise.all([e.plannings.list(), e.agents.list(), e.lines.list()]);
      return { plannings: t, agents: n, lines: r };
    }),
    [S, C] = (0, _.useState)(``),
    [w, T] = (0, _.useState)(``),
    E = h(),
    D = (e) => {
      let t = s?.agents.find((t) => t.id === e);
      return t ? `${t.last_name} ${t.first_name}` : `Agent supprimé`;
    },
    O = (0, _.useMemo)(
      () => [...new Set((s?.plannings ?? []).map((e) => `${e.year}-${String(e.month).padStart(2, `0`)}`))].sort().reverse(),
      [s],
    ),
    k = (s?.plannings ?? []).filter(
      (e) => (!S || e.agent_id === S) && (!w || `${e.year}-${String(e.month).padStart(2, `0`)}` === w),
    );
  return y
    ? (0, v.jsx)(u, { text: y })
    : b || !s
      ? (0, v.jsx)(`p`, { role: `status`, children: `Chargement…` })
      : s.plannings.length
        ? (0, v.jsxs)(`div`, {
            className: `space-y-5`,
            children: [
              (0, v.jsxs)(`div`, {
                className: `flex flex-wrap items-end gap-3`,
                children: [
                  (0, v.jsxs)(`div`, {
                    children: [
                      (0, v.jsx)(`label`, {
                        htmlFor: `f-agent`,
                        className: `block text-sm font-semibold text-navy-900`,
                        children: `Agent`,
                      }),
                      (0, v.jsxs)(`select`, {
                        id: `f-agent`,
                        value: S,
                        onChange: (e) => C(e.target.value),
                        className: `mt-1 ${l} w-56`,
                        children: [
                          (0, v.jsx)(`option`, { value: ``, children: `Tous les agents` }),
                          s.agents.map((e) =>
                            (0, v.jsxs)(`option`, { value: e.id, children: [e.last_name, ` `, e.first_name] }, e.id),
                          ),
                        ],
                      }),
                    ],
                  }),
                  (0, v.jsxs)(`div`, {
                    children: [
                      (0, v.jsx)(`label`, {
                        htmlFor: `f-mois`,
                        className: `block text-sm font-semibold text-navy-900`,
                        children: `Mois`,
                      }),
                      (0, v.jsxs)(`select`, {
                        id: `f-mois`,
                        value: w,
                        onChange: (e) => T(e.target.value),
                        className: `mt-1 ${l} w-48`,
                        children: [
                          (0, v.jsx)(`option`, { value: ``, children: `Tous les mois` }),
                          O.map((e) =>
                            (0, v.jsx)(`option`, { value: e, children: a(Number(e.slice(0, 4)), Number(e.slice(5))) }, e),
                          ),
                        ],
                      }),
                    ],
                  }),
                  (0, v.jsxs)(`a`, {
                    href: `/admin/planning/`,
                    className: `btn-primary ml-auto`,
                    children: [(0, v.jsx)(c, { name: `plus` }), ` Créer un planning`],
                  }),
                ],
              }),
              (0, v.jsxs)(`div`, {
                className: `overflow-x-auto rounded-xl bg-white shadow-sm`,
                children: [
                  (0, v.jsxs)(`table`, {
                    className: `w-full min-w-[40rem] text-left text-sm`,
                    children: [
                      (0, v.jsx)(`thead`, {
                        className: `border-b border-line bg-mist text-xs tracking-wide text-body uppercase`,
                        children: (0, v.jsxs)(`tr`, {
                          children: [
                            (0, v.jsx)(`th`, { scope: `col`, className: `px-4 py-3`, children: `Agent` }),
                            (0, v.jsx)(`th`, { scope: `col`, className: `px-4 py-3`, children: `Mois` }),
                            (0, v.jsx)(`th`, { scope: `col`, className: `px-4 py-3`, children: `Version` }),
(0, v.jsx)(`th`, { scope: `col`, className: `px-4 py-3`, children: `Statut` }),
                            (0, v.jsx)(`th`, { scope: `col`, className: `px-4 py-3 text-right`, children: `Heures` }),
                            (0, v.jsx)(`th`, { scope: `col`, className: `px-4 py-3`, children: `Édition` }),
                            (0, v.jsx)(`th`, {
                              scope: `col`,
                              className: `px-4 py-3`,
                              children: (0, v.jsx)(`span`, { className: `sr-only`, children: `Actions` }),
                            }),
                          ],
                        }),
                      }),
                      (0, v.jsx)(`tbody`, {
                        className: `divide-y divide-line`,
                        children: k.map((t) =>
                          (0, v.jsxs)(
                            `tr`,
                            {
                              className: `hover:bg-mist/50`,
                              children: [
                                (0, v.jsx)(`td`, { className: `px-4 py-3 font-semibold text-navy-900`, children: D(t.agent_id) }),
                                (0, v.jsx)(`td`, {
                                  className: `px-4 py-3`,
                                  children: `${i[t.month - 1].charAt(0).toUpperCase()}${i[t.month - 1].slice(1)} ${t.year}`,
                                }),
                                (0, v.jsxs)(`td`, {
                              className: `px-4 py-3 whitespace-nowrap`,
                              children: [
                                `V`,
                                t.version ?? 1,
                                t.versions > 1 && (0, v.jsx)(`span`, { style: { marginLeft: 8 }, className: `text-xs ${t.current ? `font-semibold text-success` : `text-body`}`, children: t.current ? `En vigueur` : t.status === `valide` ? `Ancienne version` : `En préparation` }),
                              ],
                            }),
                            (0, v.jsx)(`td`, {
                                  className: `px-4 py-3`,
                                  children: (0, v.jsx)(m, {
                                    tone: t.status === `valide` ? `ok` : `warn`,
                                    children: t.status === `valide` ? `Validé` : `Brouillon`,
                                  }),
                                }),
                                (0, v.jsxs)(`td`, {
                                  className: `px-4 py-3 text-right tabular-nums`,
                                  children: [
                                    r(t.total_minutes),
                                    ` h`,
                                    t.total_minutes > n.monthlyLegalHours * 60 &&
                                      (0, v.jsx)(`span`, {
                                        className: `ml-1 text-xs text-amber-800`,
                                        title: `Au-dessus de la durée légale mensuelle`,
                                        children: `(heures sup.)`,
                                      }),
                                  ],
                                }),
                                (0, v.jsx)(`td`, { className: `px-4 py-3`, children: t.edition_date ? o(t.edition_date) : `—` }),
                                (0, v.jsxs)(`td`, {
                                  className: `px-4 py-3 text-right whitespace-nowrap`,
                                  children: [
                                    (0, v.jsxs)(`a`, {
                                      href: `/admin/planning/?id=${t.id}`,
                                      className: `inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium text-navy-700 hover:bg-mist`,
                                      children: [(0, v.jsx)(c, { name: `edit`, className: `h-4 w-4` }), ` Ouvrir`],
                                    }),
                                    (0, v.jsxs)(`button`, {
                                      type: `button`,
                                      className: `inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium text-navy-700 hover:bg-mist`,
                                      onClick: async () => {
                                        let n = s.agents.find((e) => e.id === t.agent_id);
                                        if (!n) return E.show(`Agent introuvable : export impossible.`, `error`);
                                        try {
                                          let r = await e.plannings.get(t.id);
                                          E.show(`PDF téléchargé : ${await g(r, n, s.lines)}`);
                                        } catch {
                                          E.show(`Le PDF n’a pas pu être généré.`, `error`);
                                        }
                                      },
                                      children: [(0, v.jsx)(c, { name: `download`, className: `h-4 w-4` }), ` PDF`],
                                    }),
                                    (0, v.jsx)(f, {
                                      icon: `trash`,
                                      danger: !0,
                                      label: `Supprimer`,
                                      confirmLabel: `Supprimer définitivement ?`,
                                      onConfirm: async () => {
                                        (await e.plannings.remove(t.id), E.show(`Planning supprimé`), x());
                                      },
                                    }),
                                  ],
                                }),
                              ],
                            },
                            t.id,
                          ),
                        ),
                      }),
                    ],
                  }),
                  k.length === 0 &&
                    (0, v.jsx)(`p`, { className: `p-4 text-sm`, children: `Aucun planning ne correspond à ces filtres.` }),
                ],
              }),
              E.node,
            ],
          })
        : (0, v.jsx)(p, {
            icon: `folder`,
            title: `Aucun planning enregistré`,
            text: `Les plannings que vous créez apparaîtront ici, en brouillon ou validés.`,
            action: (0, v.jsxs)(`a`, {
              href: `/admin/planning/`,
              className: `btn-primary`,
              children: [(0, v.jsx)(c, { name: `plus` }), ` Créer un planning`],
            }),
          });
}
export { y as default };
