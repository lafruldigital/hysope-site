import { t as e } from "./react.B54jxNxs.js";
import { t } from "./repo.TMXbvL1R.js";
import { i as n, r } from "./Screens.O-YkHqly.js";
import { a as i, i as a, l as o, n as s, o as c, r as l, s as u, t as d, u as f } from "./ui.BA7nGZwY.js";
import { _ as p, b as m, g as h, h as g, m as _, v, x as y } from "./legal.CllpQ-y3.js";
var b = e(),
  x = n();
function S(e) {
  if (!v(e.start) || !v(e.end) || e.start === e.end) return ``;
  let t = g(e.start, e.end),
    n = p(y(e.start, e.end)),
    r = p(m(e.start, e.end, t)),
    i = h(e.start, e.end) ? ` (fin le lendemain)` : ``;
  return t ? `${n} h − pause ${t / 60} h = ${r} h de travail${i}` : `${r} h de travail${i}`;
}
function C(e) {
  let t = (t) => (e[String(t)] ?? []).map((e) => `${e.start}–${e.end}`).join(` + `),
    n = [`Lun`, `Mar`, `Mer`, `Jeu`, `Ven`, `Sam`, `Dim`],
    r = [],
    i = 1;
  for (; i <= 7;) {
    let e = t(i),
      a = i;
    for (; a < 7 && e && t(a + 1) === e;) a++;
    (e && r.push(`${a > i ? `${n[i - 1]}–${n[a - 1]}` : n[i - 1]} ${e}`), (i = a + 1));
  }
  return r.join(` · `) || `Aucun horaire type`;
}
function w(e) {
  for (let t of _)
    for (let n of e[String(t.iso)] ?? []) {
      if (!v(n.start) || !v(n.end)) return `${t.label} : saisissez une heure de début et de fin.`;
      if (n.start === n.end) return `${t.label} : le début et la fin ne peuvent pas être identiques.`;
    }
  return null;
}
function T({ value: e, onChange: t }) {
  let n = (n, r) => {
    let i = { ...e };
    (r.length ? (i[String(n)] = r) : delete i[String(n)], t(i));
  };
  return (0, x.jsxs)(`fieldset`, {
    className: `space-y-2`,
    children: [
      (0, x.jsxs)(`legend`, {
        className: `mb-1 flex w-full items-center justify-between text-sm font-semibold text-navy-900`,
        children: [
          `Horaires types`,
          (0, x.jsx)(`button`, {
            type: `button`,
            onClick: () => {
              let n = e[1];
              if (!n?.length) return;
              let r = { ...e };
              for (let e of [`2`, `3`, `4`, `5`, `6`]) r[e] = n.map((e) => ({ ...e }));
              t(r);
            },
            className: `text-xs font-medium text-navy-700 underline underline-offset-2`,
            children: `Copier le lundi du mardi au samedi`,
          }),
        ],
      }),
      (0, x.jsx)(`p`, {
        className: `text-xs`,
        children: `Utilisés pour générer les plannings. Laissez un jour vide s'il n'y a pas de service.`,
      }),
      (0, x.jsx)(`div`, {
        className: `divide-y divide-line rounded-lg border border-line`,
        children: _.map((t) => {
          let i = e[String(t.iso)] ?? [];
          return (0, x.jsxs)(
            `div`,
            {
              className: `grid gap-2 p-3 sm:grid-cols-[6.5rem_1fr]`,
              children: [
                (0, x.jsx)(`span`, { className: `pt-2 text-sm font-semibold text-navy-900`, children: t.label }),
                (0, x.jsxs)(`div`, {
                  className: `space-y-2`,
                  children: [
                    i.map((e, a) =>
                      (0, x.jsxs)(
                        `div`,
                        {
                          className: `flex flex-wrap items-center gap-2`,
                          children: [
                            (0, x.jsx)(`input`, {
                              type: `time`,
                              "aria-label": `${t.label}, début du créneau ${a + 1}`,
                              value: e.start,
                              onChange: (e) =>
                                n(
                                  t.iso,
                                  i.map((t, n) => (n === a ? { ...t, start: e.target.value } : t)),
                                ),
                              className: `${u} w-28`,
                            }),
                            (0, x.jsx)(`span`, { "aria-hidden": `true`, children: `à` }),
                            (0, x.jsx)(`input`, {
                              type: `time`,
                              "aria-label": `${t.label}, fin du créneau ${a + 1}`,
                              value: e.end,
                              onChange: (e) =>
                                n(
                                  t.iso,
                                  i.map((t, n) => (n === a ? { ...t, end: e.target.value } : t)),
                                ),
                              className: `${u} w-28`,
                            }),
                            (0, x.jsx)(`button`, {
                              type: `button`,
                              onClick: () =>
                                n(
                                  t.iso,
                                  i.filter((e, t) => t !== a),
                                ),
                              className: `rounded-md p-2 text-danger hover:bg-red-50`,
                              "aria-label": `Supprimer le créneau ${a + 1} du ${t.label.toLowerCase()}`,
                              children: (0, x.jsx)(r, { name: `trash`, className: `h-4 w-4` }),
                            }),
                            (0, x.jsx)(`span`, { className: `text-xs text-body`, children: S(e) }),
                          ],
                        },
                        a,
                      ),
                    ),
                    (0, x.jsxs)(`button`, {
                      type: `button`,
                      onClick: () => n(t.iso, [...i, { start: i.length ? `13:00` : `08:30`, end: i.length ? `19:00` : `20:00` }]),
                      className: `inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold text-navy-700 hover:bg-mist`,
                      children: [(0, x.jsx)(r, { name: `plus`, className: `h-4 w-4` }), ` Ajouter un créneau`],
                    }),
                  ],
                }),
              ],
            },
            t.iso,
          );
        }),
      }),
    ],
  });
}
import { ColorPicker, lineColor } from "./jour.js";
var puce = (c) => (0, x.jsx)(`span`, { "aria-hidden": !0, style: { display: `inline-block`, width: 14, height: 14, borderRadius: 4, background: c } });
function E() {
  let e = t(),
    {
      data: n,
      error: u,
      loading: p,
      reload: m,
    } = o(async () => {
      let [t, n] = await Promise.all([e.sites.list(), e.lines.list()]);
      return { sites: t, lines: n };
    }),
    [h, g] = (0, b.useState)(!1),
    [_, v] = (0, b.useState)(null),
    [y, S] = (0, b.useState)(null),
    [E, D] = (0, b.useState)(``),
    [O, k] = (0, b.useState)(!1),
    A = f(),
    j = (n?.sites ?? []).filter((e) => h || !e.archived_at),
    M = (e) => (n?.lines ?? []).filter((t) => t.site_id === e && (h || !t.archived_at)).sort((e, t) => e.position - t.position);
  async function N(t) {
    if ((t.preventDefault(), _)) {
      if (!_.name.trim()) return D(`Le nom du magasin est obligatoire.`);
      k(!0);
      try {
        let t = await e.sites.save({
          id: _.id,
          name: _.name.trim(),
          client: _.client.trim() || null,
          address: _.address.trim() || null,
          color: _.color || null,
          archived_at: null,
        });
        (_.id ||
          (await e.lines.save({
            site_id: t.id,
            label: t.name,
            address: t.address,
            position: 0,
            weekly_hours: {},
            archived_at: null,
          })),
          v(null),
          A.show(_.id ? `Magasin modifié` : `Magasin créé`),
          m());
      } catch (e) {
        D(e instanceof Error ? e.message : `Erreur.`);
      } finally {
        k(!1);
      }
    }
  }
  async function P(t) {
    if ((t.preventDefault(), !y)) return;
    if (!y.label.trim()) return D(`Le libellé de la ligne est obligatoire.`);
    let n = w(y.weekly_hours);
    if (n) return D(n);
    k(!0);
    try {
      (await e.lines.save({ ...y, label: y.label.trim(), address: y.address.trim() || null, archived_at: null }),
        S(null),
        A.show(y.id ? `Ligne modifiée` : `Ligne ajoutée`),
        m());
    } catch (e) {
      D(e instanceof Error ? e.message : `Erreur.`);
    } finally {
      k(!1);
    }
  }
  let F = (e) => {
      (D(``),
        v(
          e
            ? { id: e.id, name: e.name, client: e.client ?? ``, address: e.address ?? ``, color: e.color ?? `` }
            : { color: `#2e3092`, name: ``, client: ``, address: `` },
        ));
    },
    I = (e, t) => {
      (D(``),
        S(
          t
            ? {
                id: t.id,
                site_id: t.site_id,
                label: t.label,
                address: t.address ?? ``,
                position: t.position,
                weekly_hours: t.weekly_hours,
                color: t.color ?? null,
              }
            : { site_id: e.id, label: e.name, address: e.address ?? ``, position: M(e.id).length, weekly_hours: {} },
        ));
    };
  return (0, x.jsxs)(`div`, {
    className: `space-y-6`,
    children: [
      (0, x.jsxs)(`div`, {
        className: `flex flex-wrap items-center justify-between gap-3`,
        children: [
          (0, x.jsx)(`p`, {
            className: `max-w-2xl text-sm`,
            children: `Un magasin peut avoir plusieurs lignes de planning (par exemple l'hypermarché et le magasin de bricolage), chacune avec son adresse et ses horaires types.`,
          }),
          (0, x.jsxs)(`div`, {
            className: `flex items-center gap-4`,
            children: [
              (0, x.jsxs)(`label`, {
                className: `flex items-center gap-2 text-sm`,
                children: [
                  (0, x.jsx)(`input`, {
                    type: `checkbox`,
                    checked: h,
                    onChange: (e) => g(e.target.checked),
                    className: `h-4 w-4`,
                  }),
                  `Afficher les archivés`,
                ],
              }),
              (0, x.jsxs)(`button`, {
                type: `button`,
                className: `btn-primary`,
                onClick: () => F(),
                children: [(0, x.jsx)(r, { name: `plus` }), ` Créer un magasin`],
              }),
            ],
          }),
        ],
      }),
      u && (0, x.jsx)(a, { text: u }),
      p && !n && (0, x.jsx)(`p`, { role: `status`, children: `Chargement…` }),
      n &&
        j.length === 0 &&
        (0, x.jsx)(l, {
          icon: `store`,
          title: `Aucun magasin pour l'instant`,
          text: `Créez votre premier magasin : il servira de base aux plannings de vos agents.`,
          action: (0, x.jsxs)(`button`, {
            type: `button`,
            className: `btn-primary`,
            onClick: () => F(),
            children: [(0, x.jsx)(r, { name: `plus` }), ` Créer un magasin`],
          }),
        }),
      (0, x.jsx)(`ul`, {
        className: `space-y-4`,
        children: j.map((t) =>
          (0, x.jsxs)(
            `li`,
            {
              className: `rounded-xl bg-white p-5 shadow-sm ${t.archived_at ? `opacity-60` : ``}`,
              children: [
                (0, x.jsxs)(`div`, {
                  className: `flex flex-wrap items-start justify-between gap-3`,
                  children: [
                    (0, x.jsxs)(`div`, {
                      children: [
                        (0, x.jsxs)(`h2`, {
                          className: `flex flex-wrap items-center gap-2 text-lg`,
                          children: [puce(t.color || `#2e3092`), t.name, t.archived_at && (0, x.jsx)(d, { tone: `neutral`, children: `Archivé` })],
                        }),
                        (0, x.jsx)(`p`, {
                          className: `text-sm`,
                          children:
                            [t.client, t.address].filter(Boolean).join(` · `) ||
                            (0, x.jsx)(`span`, { className: `italic`, children: `Adresse non renseignée` }),
                        }),
                      ],
                    }),
                    (0, x.jsxs)(`div`, {
                      className: `flex flex-wrap items-center gap-1`,
                      children: [
                        (0, x.jsxs)(`button`, {
                          type: `button`,
                          onClick: () => F(t),
                          className: `inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-navy-700 hover:bg-mist`,
                          children: [(0, x.jsx)(r, { name: `edit`, className: `h-4 w-4` }), ` Modifier`],
                        }),
                        !t.archived_at &&
                          (0, x.jsxs)(`button`, {
                            type: `button`,
                            onClick: () => I(t),
                            className: `inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-navy-700 hover:bg-mist`,
                            children: [(0, x.jsx)(r, { name: `plus`, className: `h-4 w-4` }), ` Ajouter une ligne`],
                          }),
                        (0, x.jsx)(s, {
                          icon: `archive`,
                          label: t.archived_at ? `Réactiver` : `Archiver`,
                          confirmLabel: t.archived_at ? `Réactiver ce magasin ?` : `Archiver ce magasin ?`,
                          onConfirm: async () => {
                            (await e.sites.setArchived(t.id, !t.archived_at),
                              A.show(t.archived_at ? `Magasin réactivé` : `Magasin archivé`),
                              m());
                          },
                        }),
                      ],
                    }),
                  ],
                }),
                (0, x.jsxs)(`ul`, {
                  className: `mt-4 divide-y divide-line rounded-lg border border-line`,
                  children: [
                    M(t.id).map((n) =>
                      (0, x.jsxs)(
                        `li`,
                        {
                          className: `flex flex-wrap items-center justify-between gap-3 p-3 ${n.archived_at ? `opacity-60` : ``}`,
                          children: [
                            (0, x.jsxs)(`div`, {
                              className: `min-w-0`,
                              children: [
                                (0, x.jsxs)(`p`, {
                                  className: `flex items-center gap-2 font-semibold text-navy-900`,
                                  children: [
                                    puce(lineColor(n, [t])),
                                    n.label,
                                    ` `,
                                    n.archived_at && (0, x.jsx)(d, { tone: `neutral`, children: `Archivée` }),
                                  ],
                                }),
                                (0, x.jsx)(`p`, { className: `text-xs`, children: n.address || `Adresse non renseignée` }),
                                (0, x.jsxs)(`p`, {
                                  className: `mt-1 flex items-center gap-1.5 text-xs text-navy-700`,
                                  children: [(0, x.jsx)(r, { name: `clock`, className: `h-3.5 w-3.5` }), ` `, C(n.weekly_hours)],
                                }),
                              ],
                            }),
                            (0, x.jsxs)(`div`, {
                              className: `flex items-center gap-1`,
                              children: [
                                (0, x.jsxs)(`button`, {
                                  type: `button`,
                                  onClick: () => I(t, n),
                                  className: `inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-navy-700 hover:bg-mist`,
                                  children: [(0, x.jsx)(r, { name: `edit`, className: `h-4 w-4` }), ` Modifier`],
                                }),
                                (0, x.jsx)(s, {
                                  icon: `archive`,
                                  label: n.archived_at ? `Réactiver` : `Archiver`,
                                  confirmLabel: n.archived_at ? `Réactiver ?` : `Archiver cette ligne ?`,
                                  onConfirm: async () => {
                                    (await e.lines.setArchived(n.id, !n.archived_at), m());
                                  },
                                }),
                              ],
                            }),
                          ],
                        },
                        n.id,
                      ),
                    ),
                    M(t.id).length === 0 &&
                      (0, x.jsx)(`li`, { className: `p-3 text-sm italic`, children: `Aucune ligne de planning.` }),
                  ],
                }),
              ],
            },
            t.id,
          ),
        ),
      }),
      (0, x.jsx)(c, {
        open: !!_,
        title: _?.id ? `Modifier le magasin` : `Créer un magasin`,
        onClose: () => v(null),
        children:
          _ &&
          (0, x.jsxs)(`form`, {
            onSubmit: N,
            noValidate: !0,
            className: `space-y-4`,
            children: [
              E && (0, x.jsx)(a, { text: E }),
              (0, x.jsx)(i, {
                id: `site-name`,
                label: `Nom du magasin`,
                required: !0,
                value: _.name,
                placeholder: `HYPERMARCHÉ EXEMPLE`,
                onChange: (e) => v({ ..._, name: e.target.value }),
              }),
              (0, x.jsx)(i, {
                id: `site-client`,
                label: `Enseigne / client`,
                value: _.client,
                onChange: (e) => v({ ..._, client: e.target.value }),
              }),
              (0, x.jsx)(i, {
                id: `site-address`,
                label: `Adresse complète`,
                value: _.address,
                placeholder: `1 RUE EXEMPLE - 10000 - VILLE`,
                help: `Telle qu'elle apparaîtra en bas du planning.`,
                onChange: (e) => v({ ..._, address: e.target.value }),
              }),
              (0, x.jsx)(ColorPicker, { value: _.color, label: `Couleur sur les plannings`, onChange: (e) => v({ ..._, color: e }) }),
              !_.id &&
                (0, x.jsx)(`p`, {
                  className: `text-xs`,
                  children: `Une première ligne de planning à ce nom sera créée ; vous pourrez y saisir les horaires types.`,
                }),
              (0, x.jsxs)(`div`, {
                className: `flex justify-end gap-3 pt-2`,
                children: [
                  (0, x.jsx)(`button`, {
                    type: `button`,
                    className: `btn-secondary`,
                    onClick: () => v(null),
                    children: `Annuler`,
                  }),
                  (0, x.jsx)(`button`, {
                    type: `submit`,
                    className: `btn-primary`,
                    disabled: O,
                    children: O ? `Enregistrement…` : `Enregistrer`,
                  }),
                ],
              }),
            ],
          }),
      }),
      (0, x.jsx)(c, {
        open: !!y,
        wide: !0,
        title: y?.id ? `Modifier la ligne de planning` : `Ajouter une ligne de planning`,
        onClose: () => S(null),
        children:
          y &&
          (0, x.jsxs)(`form`, {
            onSubmit: P,
            noValidate: !0,
            className: `space-y-4`,
            children: [
              E && (0, x.jsx)(a, { text: E }),
              (0, x.jsxs)(`div`, {
                className: `grid gap-4 sm:grid-cols-2`,
                children: [
                  (0, x.jsx)(i, {
                    id: `line-label`,
                    label: `Libellé sur le planning`,
                    required: !0,
                    value: y.label,
                    placeholder: `BRICO EXEMPLE`,
                    onChange: (e) => S({ ...y, label: e.target.value }),
                  }),
                  (0, x.jsx)(i, {
                    id: `line-address`,
                    label: `Adresse`,
                    value: y.address,
                    onChange: (e) => S({ ...y, address: e.target.value }),
                  }),
                ],
              }),
              (0, x.jsx)(ColorPicker, { value: y.color, inherit: !0, label: `Couleur de la ligne`, onChange: (e) => S({ ...y, color: e }) }),
              (0, x.jsx)(T, { value: y.weekly_hours, onChange: (e) => S({ ...y, weekly_hours: e }) }),
              (0, x.jsxs)(`div`, {
                className: `flex justify-end gap-3 pt-2`,
                children: [
                  (0, x.jsx)(`button`, {
                    type: `button`,
                    className: `btn-secondary`,
                    onClick: () => S(null),
                    children: `Annuler`,
                  }),
                  (0, x.jsx)(`button`, {
                    type: `submit`,
                    className: `btn-primary`,
                    disabled: O,
                    children: O ? `Enregistrement…` : `Enregistrer`,
                  }),
                ],
              }),
            ],
          }),
      }),
      A.node,
    ],
  });
}
export { E as default };
