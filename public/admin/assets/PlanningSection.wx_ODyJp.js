import { t as e } from "./react.B54jxNxs.js";
import { t } from "./repo.TMXbvL1R.js";
import {
  C as n,
  _ as r,
  a as i,
  b as a,
  c as o,
  d as s,
  f as c,
  h as l,
  l as u,
  m as d,
  o as f,
  p,
  s as m,
  u as h,
  v as g,
  x as _,
  y as v,
} from "./legal.CllpQ-y3.js";
import { n as y, t as b } from "./cards.D97eXkH3.js";
import { i as x, r as S } from "./Screens.O-YkHqly.js";
import { c as C, i as w, l as T, n as E, r as D, s as O, t as k, u as A } from "./ui.BA7nGZwY.js";
import { a as j, i as M, n as N, o as P, r as F, t as I } from "./model.BLPL9e90.js";
import { t as L } from "./export.DOu3_fmE.js";
import { DayEditor, lineColor, tint, shiftTag, holiday } from "./jour.js";
// Jours travaillés après la fin de validité de la carte professionnelle : la validation est refusée.
function joursSansCarte(shifts, valable) {
  return valable ? [...new Set(shifts.filter((e) => e.day > valable).map((e) => e.day))].sort() : [];
}
// Rappel de remise du planning à l'agent, 7 jours avant le début du mois.
function rappelRemise(annee, mois, statut) {
  let debut = p(annee, mois, 1),
    limite = m(debut, -7),
    auj = c();
  if (auj <= limite) return { id: `remise`, level: `warning`, text: `À remettre à l'agent au plus tard le ${u(limite)} (7 jours avant le début du mois).` };
  if (auj < debut || statut === `brouillon`) return { id: `remise`, level: `warning`, text: `Délai de remise dépassé : ce planning devait être remis à l'agent avant le ${u(limite)}.` };
  return null;
}
var R = e(),
  z = n.minDailyRestHours * 60,
  B = n.maxDailyHours * 60,
  V = n.maxWeeklyHours * 60;
function H(e) {
  let t = new Set([...e.unavailableDates, ...(e.busyDays ?? [])]),
    n = [];
  for (let r of h(e.year, e.month))
    e.restWeekdays.includes(r.weekday) ||
      t.has(r.date) ||
      e.lines.forEach((e, t) => {
        let i = [...(e.weekly_hours[String(r.weekday)] ?? [])].sort((e, t) => e.start.localeCompare(t.start));
        if (!i.length) return;
        let o = 0,
          s = 1 / 0,
          c = -1 / 0,
          u = !1;
        for (let e of i) {
          o += a(e.start, e.end, l(e.start, e.end));
          let t = f(r.date, e.start),
            n = t + _(e.start, e.end);
          (t < c && (u = !0), (s = Math.min(s, t)), (c = Math.max(c, n)));
        }
        u ||
          o <= 0 ||
          o > B ||
          n.push({ day: r.date, weekKey: r.weekKey, lineIdx: t, lineId: e.id, slots: i, net: o, start: s, end: c });
      });
  return n;
}
function U(e, t, n) {
  if (t.has(e.day) || (n.get(e.weekKey) ?? 0) + e.net > V) return !1;
  for (let n of t.values())
    if (n.end <= e.start) {
      if (e.start - n.end < z) return !1;
    } else if (e.end <= n.start) {
      if (n.start - e.end < z) return !1;
    } else return !1;
  return !0;
}
function W(e) {
  return Number(e.slice(8, 10));
}
function G(e, t, n, r) {
  if (e <= 0) return e === 0 ? [] : null;
  if (e % 15 != 0) return null;
  let i = e / 15,
    a = t.filter((e) => e.net % 15 == 0 && e.net / 15 <= i && U(e, n, r)),
    o = new Map();
  for (let e of a) o.set(e.day, [...(o.get(e.day) ?? []), e]);
  let s = Array(i + 1).fill(null);
  s[0] = [];
  for (let e of [...o.keys()].sort()) {
    let t = s.slice();
    for (let n = 0; n <= i; n++) {
      let r = s[n];
      if (r)
        for (let a of o.get(e)) {
          let e = n + a.net / 15;
          if (e > i) continue;
          let o = [...r, a];
          (!t[e] || o.length < t[e].length) && (t[e] = o);
        }
    }
    s = t;
  }
  let c = s[i];
  if (!c) return null;
  let l = new Map(n),
    u = new Map(r);
  for (let e of c) {
    if (!U(e, l, u)) return null;
    (l.set(e.day, e), u.set(e.weekKey, (u.get(e.weekKey) ?? 0) + e.net));
  }
  return c;
}
function K(e) {
  let t = H(e),
    n = new Map(),
    r = [],
    i = new Map(),
    a = Math.round(e.targetMinutes),
    o = new Map();
  for (let e of t) o.set(e.weekKey, (o.get(e.weekKey) ?? new Set()).add(e.day));
  let s = [...o.values()].reduce((e, t) => e + t.size, 0) || 1,
    c = (t) => (e.targetMinutes * (o.get(t)?.size ?? 0)) / s,
    u = (e) => {
      (n.set(e.day, e), r.push(e), i.set(e.weekKey, (i.get(e.weekKey) ?? 0) + e.net), (a -= e.net));
    },
    d = (e) => {
      (n.delete(e.day), r.splice(r.indexOf(e), 1), i.set(e.weekKey, (i.get(e.weekKey) ?? 0) - e.net), (a += e.net));
    },
    f = (e) => {
      let t = 99;
      for (let r of n.keys()) t = Math.min(t, Math.abs(W(r) - W(e.day)));
      return t;
    };
  for (; a > 0;) {
    let e = t.filter((e) => e.net <= a && U(e, n, i));
    if (!e.length) break;
    let r = e.sort(
        (e, t) =>
          c(t.weekKey) - (i.get(t.weekKey) ?? 0) - (c(e.weekKey) - (i.get(e.weekKey) ?? 0)) ||
          t.net - e.net ||
          f(t) - f(e) ||
          e.day.localeCompare(t.day) ||
          e.lineIdx - t.lineIdx,
      )[0],
      o = Math.max(...t.map((e) => e.net));
    if (a < o && G(a, t, n, i)) break;
    u(r);
  }
  if (a !== 0) {
    let e = G(a, t, n, i);
    if (e) e.forEach(u);
    else
      for (let e of [...r].reverse().slice(0, 12)) {
        d(e);
        let r = G(
          a,
          t.filter((t) => t !== e),
          n,
          i,
        );
        if (r && r.length) {
          r.forEach(u);
          break;
        }
        u(e);
      }
  }
  if (a > 0) {
    let e = t
      .filter((e) => U(e, n, i))
      .sort((e, t) => e.net - t.net || e.day.localeCompare(t.day) || e.lineIdx - t.lineIdx)
      .find((e) => e.net - a < a);
    e && u(e);
  }
  let p = [];
  for (let e of [...n.values()].sort((e, t) => e.day.localeCompare(t.day)))
    for (let t of e.slots)
      p.push({ site_line_id: e.lineId, day: e.day, start_time: t.start, end_time: t.end, pause_minutes: l(t.start, t.end) });
  return p;
}
var q = (e) => `${r(e)} h`,
  J = (e) => u(e).replace(/ \d{4}$/, ``);
function ee(e) {
  let t = [],
    i = j(e.shifts),
    a = P(i),
    o = Math.round(n.monthlyLegalHours * 60);
  a > o &&
    t.push({
      id: `heures-sup`,
      level: `warning`,
      text: `Heures supplémentaires : ${q(a)} prévues, soit ${q(a - o)} au-dessus de ${r(o)} h.`,
    });
  let s = Math.round(e.targetHours * 60);
  if (a !== s) {
    let e = a - s;
    t.push({
      id: `ecart`,
      level: `warning`,
      text: `Écart avec l'objectif : ${q(a)} prévues pour ${q(s)} demandées (${e > 0 ? `+` : `−`}${q(Math.abs(e))}).`,
    });
  }
  for (let e = 1; e < i.length; e++) {
    let n = F(i[e - 1]);
    F(i[e]).start < n.end &&
      t.push({ id: `chevauchement-${e}`, level: `danger`, text: `Créneaux qui se chevauchent le ${J(i[e].day)}.` });
  }
  let c = new Map();
  for (let e of i) {
    let t = F(e),
      n = c.get(e.day);
    c.set(e.day, n ? { start: Math.min(n.start, t.start), end: Math.max(n.end, t.end) } : t);
  }
  let l = [...c.keys()].sort();
  for (let e = 1; e < l.length; e++) {
    let i = c.get(l[e - 1]),
      a = c.get(l[e]).start - i.end;
    a >= 0 &&
      a < n.minDailyRestHours * 60 &&
      t.push({
        id: `repos-${l[e]}`,
        level: `danger`,
        text: `Repos de ${r(n.minDailyRestHours * 60)} h non respecté entre le ${J(l[e - 1])} et le ${J(l[e])} (${q(a)} de repos).`,
      });
  }
  for (let [e, r] of Object.entries(I(i)))
    r > n.maxDailyHours * 60 &&
      t.push({
        id: `jour-${e}`,
        level: `danger`,
        text: `Durée quotidienne excessive le ${J(e)} : ${q(r)} (maximum ${n.maxDailyHours} h).`,
      });
  let f = new Map();
  for (let e of i) {
    let t = m(e.day, 1 - v(e.day));
    f.set(t, (f.get(t) ?? 0) + M(e));
  }
  for (let [e, r] of [...f].sort())
    r > n.maxWeeklyHours * 60 &&
      t.push({
        id: `semaine-${e}`,
        level: `danger`,
        text: `Durée hebdomadaire excessive la semaine du ${J(e)} : ${q(r)} (maximum ${n.maxWeeklyHours} h).`,
      });
  let p = new Set(e.otherShifts.map((e) => e.day));
  for (let e of l.filter((e) => p.has(e)))
    t.push({ id: `conflit-${e}`, level: `danger`, text: `L'agent est déjà placé sur un autre planning le ${J(e)}.` });
  for (let n of l) {
    let r = v(n);
    (e.restWeekdays.includes(r) &&
      t.push({
        id: `repos-fixe-${n}`,
        level: `warning`,
        text: `Jour de repos non respecté : ${d[r - 1].label.toLowerCase()} ${J(n)}.`,
      }),
      e.unavailableDates.includes(n) &&
        t.push({ id: `indispo-${n}`, level: `warning`, text: `L'agent est indisponible le ${J(n)}.` }));
  }
  if (e.allowedLineIds.length) {
    let n = new Set(i.filter((t) => !e.allowedLineIds.includes(t.site_line_id)).map((e) => e.site_line_id));
    for (let r of n)
      t.push({
        id: `site-${r}`,
        level: `warning`,
        text: `Site non autorisé pour cet agent : ${e.lineLabels[r] ?? `site inconnu`}.`,
      });
  }
  let h = b(e.cardValidUntil, e.today),
    g = `${e.year}-${String(e.month).padStart(2, `0`)}-31`;
  return (
    h.kind === `unknown`
      ? t.push({
          id: `carte-inconnue`,
          level: `warning`,
          text: `Date de validité de la carte professionnelle non renseignée sur la fiche de l'agent.`,
        })
      : h.kind === `expired` || (e.cardValidUntil && e.cardValidUntil < g && i.some((t) => t.day > e.cardValidUntil))
        ? t.push({
            id: `carte-expiree`,
            level: `danger`,
            text: `Carte professionnelle expirée ou expirant avant certains créneaux (valable jusqu'au ${u(e.cardValidUntil)}).`,
          })
        : h.kind === `soon` &&
          t.push({
            id: `carte-bientot`,
            level: `warning`,
            text: `Carte professionnelle à renouveler : elle expire le ${u(e.cardValidUntil)}.`,
          }),
    t
  );
}
var Y = x();
function X({ initial: e, agent: i, allLines: a, sites: allSites }) {
  let o = t(),
    [l, f] = (0, R.useState)(e),
    [p, m] = (0, R.useState)(null),
    [_, v] = (0, R.useState)(!e.id),
    [y, b] = (0, R.useState)(!1),
    [x, C] = (0, R.useState)(!1),
    [T, D] = (0, R.useState)(``),
    [O, M] = (0, R.useState)([]),
    [F, z] = (0, R.useState)([]),
    B = A(),
    V = l.line_ids.map((e) => a.find((t) => t.id === e)).filter(Boolean),
    H = Object.fromEntries(a.map((e) => [e.id, e.label])),
    U = (0, R.useMemo)(() => h(l.year, l.month), [l.year, l.month]),
    W = I(l.shifts),
    G = P(l.shifts);
  ((0, R.useEffect)(() => {
    (o.plannings
      .otherShifts(l.agent_id, l.year, l.month, l.id)
      .then(M)
      .catch(() => M([])),
      o.restrictions.get(l.agent_id).then((e) => z(e?.allowed_line_ids ?? [])));
  }, [l.id]),
    (0, R.useEffect)(() => {
      if (!_) return;
      let e = (e) => e.preventDefault();
      return (window.addEventListener(`beforeunload`, e), () => window.removeEventListener(`beforeunload`, e));
    }, [_]));
  let q = ee({
      year: l.year,
      month: l.month,
      targetHours: l.target_hours,
      shifts: l.shifts,
      restWeekdays: l.rest_weekdays,
      unavailableDates: l.unavailable_dates,
      allowedLineIds: F,
      lineLabels: H,
      otherShifts: O,
      cardValidUntil: i.card_valid_until,
    }).concat(rappelRemise(l.year, l.month, l.status) ?? []),
    J = (e) => {
      (f((t) => ({ ...t, shifts: j(e) })), v(!0));
    },
    X = (e, t) => l.shifts.filter((n) => n.site_line_id === e && n.day === t),
    Z = (e, t) => {
      let n = a.find((t) => t.id === e),
        r = U.find((e) => e.date === t)?.weekday ?? 1;
      return n?.weekly_hours[String(r)] ?? [];
    };
  // Remplace toute la journée ; un site choisi hors du planning y ajoute sa ligne.
  function Q(day, list) {
    J([...l.shifts.filter((t) => t.day !== day), ...list]);
    f((t) => ({ ...t, line_ids: [...new Set([...t.line_ids, ...list.map((s) => s.site_line_id)])] }));
  }
  // Garde la version enregistrée et place les modifications dans une nouvelle version.
  async function nouvelleVersion() {
    D(``);
    let bad = l.shifts.find((e) => !g(e.start_time) || !g(e.end_time) || e.start_time === e.end_time);
    if (bad) return D(`Créneau incomplet le ${u(bad.day)} : vérifiez les heures de début et de fin.`);
    b(!0);
    try {
      let copie = { ...l, id: void 0, root_id: l.root_id ?? l.id, version: void 0, status: `brouillon`, edition_date: null, validated_at: null },
        id = await o.plannings.save(copie, P(copie.shifts));
      f(await o.plannings.get(id));
      v(!1);
      window.history.replaceState(null, ``, `/admin/planning/?id=${id}`);
      B.show(`Nouvelle version enregistrée, l’ancienne est conservée`);
    } catch (e) {
      D(e instanceof Error ? e.message : `Erreur.`);
    } finally {
      b(!1);
    }
  }
  async function $(e) {
    D(``);
    let t = l.shifts.find((e) => !g(e.start_time) || !g(e.end_time) || e.start_time === e.end_time);
    if (t) return D(`Créneau incomplet le ${u(t.day)} : vérifiez les heures de début et de fin.`);
    if (e === `validate` || l.status === `valide`) {
      let sans = joursSansCarte(l.shifts, i.card_valid_until);
      if (sans.length)
        return D(`Validation impossible : la carte professionnelle de ${i.last_name} ${i.first_name} n'est plus valable après le ${u(i.card_valid_until)}, et ${sans.length} jour${sans.length > 1 ? `s sont prévus` : ` est prévu`} ensuite. Mettez à jour la carte sur sa fiche ou retirez ces jours.`);
    }
    b(!0);
    try {
      let t = e === `validate` || l.status === `valide`,
        n = {
          ...l,
          status: t ? `valide` : `brouillon`,
          edition_date: t ? c() : l.edition_date,
          validated_at: t ? new Date().toISOString() : l.validated_at,
        },
        r = await o.plannings.save(n, P(n.shifts));
      (f({ ...n, id: r, version: l.version ?? 1 }),
        v(!1),
        l.id || window.history.replaceState(null, ``, `/admin/planning/?id=${r}`),
        B.show(
          e === `validate`
            ? `Planning validé`
            : t
              ? `Modifications enregistrées, date d’édition mise à jour`
              : `Brouillon enregistré`,
        ));
    } catch (e) {
      D(e instanceof Error ? e.message : `Erreur.`);
    } finally {
      b(!1);
    }
  }
  async function ne() {
    (D(``), C(!0));
    try {
      let e = await L(l, i, a);
      B.show(`PDF téléchargé : ${e}`);
    } catch (e) {
      (console.error(`[admin] export PDF`, e), D(`Le PDF n’a pas pu être généré. Réessayez.`));
    } finally {
      C(!1);
    }
  }
  function re() {
    let e = K({
      year: l.year,
      month: l.month,
      targetMinutes: Math.round(l.target_hours * 60),
      lines: V.map((e) => ({ id: e.id, weekly_hours: e.weekly_hours })),
      restWeekdays: l.rest_weekdays,
      unavailableDates: l.unavailable_dates,
      busyDays: O.map((e) => e.day),
    });
    (J(e), m(null), B.show(`Planning regénéré`));
  }
  let ie = new Set(
      U.filter((e) => l.rest_weekdays.includes(e.weekday) || l.unavailable_dates.includes(e.date)).map((e) => e.date),
    ),
    ae = q.filter((e) => e.level === `danger`);
  return (0, Y.jsxs)(`div`, {
    className: `space-y-5`,
    children: [
      (0, Y.jsxs)(`div`, {
        className: `flex flex-wrap items-start justify-between gap-4 rounded-xl bg-white p-5 shadow-sm`,
        children: [
          (0, Y.jsxs)(`div`, {
            children: [
              (0, Y.jsx)(`p`, { className: `eyebrow text-navy-600`, children: s(l.year, l.month) }),
              (0, Y.jsxs)(`h2`, { className: `mt-1 text-xl`, children: [i.last_name, ` `, i.first_name] }),
              (0, Y.jsxs)(`p`, {
                className: `mt-1 flex flex-wrap items-center gap-2 text-sm`,
                children: [
                  (0, Y.jsx)(k, {
                    tone: l.status === `valide` ? `ok` : `warn`,
                    children: l.status === `valide` ? `Validé` : `Brouillon`,
                  }),
                  l.id && (0, Y.jsxs)(`span`, { className: `font-semibold text-navy-900`, children: [`Version `, l.version ?? 1] }),
                  l.edition_date && (0, Y.jsxs)(`span`, { children: [`Édition du `, u(l.edition_date)] }),
                  _ &&
                    (0, Y.jsx)(`span`, {
                      className: `font-semibold text-accent-ink`,
                      children: `Modifications non enregistrées`,
                    }),
                ],
              }),
            ],
          }),
          (0, Y.jsxs)(`div`, {
            className: `flex flex-wrap items-center gap-2`,
            children: [
              (0, Y.jsx)(E, {
                icon: `refresh`,
                label: `Regénérer`,
                confirmLabel: `Remplacer tous les créneaux ?`,
                onConfirm: re,
              }),
              (0, Y.jsxs)(`button`, {
                type: `button`,
                className: `inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-navy-700 hover:bg-mist disabled:opacity-60`,
                disabled: x,
                onClick: ne,
                title: _ ? `Le PDF reprend la grille affichée, y compris les modifications non enregistrées` : void 0,
                children: [(0, Y.jsx)(S, { name: `download`, className: `h-4 w-4` }), ` `, x ? `Génération…` : `Exporter en PDF`],
              }),
              l.id &&
                (0, Y.jsx)(`button`, {
                  type: `button`,
                  className: `btn-secondary min-h-10 px-4 py-2 text-sm`,
                  disabled: y || !_,
                  title: `Garde la version actuelle et enregistre vos changements à part`,
                  onClick: nouvelleVersion,
                  children: `Enregistrer en nouvelle version`,
                }),
              l.status === `brouillon`
                ? (0, Y.jsxs)(Y.Fragment, {
                    children: [
                      (0, Y.jsx)(`button`, {
                        type: `button`,
                        className: `btn-secondary min-h-10 px-4 py-2 text-sm`,
                        disabled: y,
                        onClick: () => $(`draft`),
                        children: `Enregistrer le brouillon`,
                      }),
                      (0, Y.jsxs)(`button`, {
                        type: `button`,
                        className: `btn-primary min-h-10 px-4 py-2 text-sm`,
                        disabled: y,
                        onClick: () => $(`validate`),
                        children: [(0, Y.jsx)(S, { name: `check`, className: `h-4 w-4` }), ` Valider le planning`],
                      }),
                    ],
                  })
                : (0, Y.jsx)(`button`, {
                    type: `button`,
                    className: `btn-primary min-h-10 px-4 py-2 text-sm`,
                    disabled: y || !_,
                    onClick: () => $(`draft`),
                    children: `Enregistrer les modifications`,
                  }),
            ],
          }),
        ],
      }),
      T && (0, Y.jsx)(w, { text: T }),
      (0, Y.jsxs)(`section`, {
        "aria-labelledby": `titre-alertes`,
        className: `rounded-xl bg-white p-5 shadow-sm`,
        children: [
          (0, Y.jsxs)(`h2`, {
            id: `titre-alertes`,
            className: `flex items-center gap-2 text-base`,
            children: [
              (0, Y.jsx)(S, { name: `alert`, className: `h-5 w-5 text-navy-700` }),
              ` Contrôles (`,
              q.length === 0 ? `aucune alerte` : `${q.length} alerte${q.length > 1 ? `s` : ``}`,
              `)`,
            ],
          }),
          q.length === 0
            ? (0, Y.jsx)(`p`, {
                className: `mt-2 text-sm text-success`,
                children: `Aucune alerte : heures, repos et restrictions respectés.`,
              })
            : (0, Y.jsx)(`ul`, {
                className: `mt-3 space-y-1.5 text-sm`,
                "aria-live": `polite`,
                children: q.map((e) =>
                  (0, Y.jsx)(
                    `li`,
                    {
                      className: `rounded-md px-3 py-2 ${e.level === `danger` ? `bg-red-50 text-danger` : `bg-amber-50 text-amber-900`}`,
                      children: e.text,
                    },
                    e.id,
                  ),
                ),
              }),
          (0, Y.jsxs)(`p`, {
            className: `mt-3 text-xs`,
            children: [
              `Seule une carte professionnelle expirée bloque la validation`,
              ae.length ? ` : vérifiez les points en rouge avant de diffuser le planning` : ``,
              `.`,
            ],
          }),
        ],
      }),
      (0, Y.jsxs)(`section`, {
        "aria-labelledby": `titre-grille`,
        className: `rounded-xl bg-white p-3 shadow-sm sm:p-5`,
        children: [
          (0, Y.jsx)(`h2`, { id: `titre-grille`, className: `sr-only`, children: `Grille du planning` }),
          (0, Y.jsx)(`div`, {
            className: `overflow-x-auto`,
            children: (0, Y.jsxs)(`table`, {
              className: `w-full min-w-[68rem] table-fixed border-collapse text-center text-[11px] tabular-nums`,
              children: [
                (0, Y.jsxs)(`colgroup`, {
                  children: [(0, Y.jsx)(`col`, { className: `w-32` }), U.map((e) => (0, Y.jsx)(`col`, {}, e.date))],
                }),
                (0, Y.jsxs)(`thead`, {
                  children: [
                    (0, Y.jsxs)(`tr`, {
                      children: [
                        (0, Y.jsx)(`th`, {
                          rowSpan: 3,
                          className: `sticky left-0 z-10 w-32 border border-navy-900/40 bg-[#d9d9d9] p-2 text-xs font-bold text-ink`,
                          children: `Sites`,
                        }),
                        (0, Y.jsx)(`th`, {
                          colSpan: U.length,
                          className: `border border-navy-900/40 bg-[#d9d9d9] py-1 text-sm font-bold text-ink`,
                          children: s(l.year, l.month),
                        }),
                      ],
                    }),
                    (0, Y.jsx)(`tr`, {
                      children: U.map((e) =>
                        (0, Y.jsx)(
                          `th`,
                          {
                            scope: `col`,
                            className: `border border-navy-900/40 px-0.5 py-0.5 font-bold ${e.weekday >= 6 ? `bg-[#bfbfbf]` : `bg-[#d9d9d9]`}`,
                            children: (0, Y.jsx)(`abbr`, {
                              title: d[e.weekday - 1].label,
                              className: `no-underline`,
                              children: e.letter,
                            }),
                          },
                          e.date,
                        ),
                      ),
                    }),
                    (0, Y.jsx)(`tr`, {
                      children: U.map((e) =>
                        (0, Y.jsx)(
                          `th`,
                          {
                            scope: `col`,
                            className: `border border-navy-900/40 px-0.5 py-0.5 font-bold ${e.weekday >= 6 ? `bg-[#bfbfbf]` : `bg-[#d9d9d9]`}`,
                            children: String(e.day).padStart(2, `0`),
                          },
                          e.date,
                        ),
                      ),
                    }),
                  ],
                }),
                (0, Y.jsxs)(`tbody`, {
                  children: [
                    V.map((e, t) =>
                      (0, Y.jsxs)(
                        `tr`,
                        {
                          className: t % 2 == 1 ? `bg-[#e7e6e6]` : `bg-white`,
                          children: [
                            (0, Y.jsx)(`th`, {
                              scope: `row`,
                              className: `sticky left-0 z-10 border border-navy-900/40 p-1.5 text-xs font-bold text-ink ${t % 2 == 1 ? `bg-[#e7e6e6]` : `bg-white`}`,
                              children: e.label,
                            }),
                            U.map((t) => {
                              let n = X(e.id, t.date),
                                r = p?.lineId === e.id && p.day === t.date;
                              return (0, Y.jsx)(
                                `td`,
                                {
                                  style: n.length ? { background: tint(lineColor(e, allSites), 0.2), boxShadow: `inset 0 3px 0 ${lineColor(e, allSites)}` } : void 0,
                                  className: `h-14 border border-navy-900/40 p-0 align-middle ${ie.has(t.date) ? `bg-[repeating-linear-gradient(45deg,transparent,transparent_4px,rgba(46,48,146,0.08)_4px,rgba(46,48,146,0.08)_8px)]` : ``}`,
                                  children: (0, Y.jsx)(`button`, {
                                    type: `button`,
                                    onClick: () => m({ lineId: e.id, day: t.date }),
                                    "aria-label": `${e.label}, ${d[t.weekday - 1].label} ${t.day} : ${n.length ? n.map((e) => `${e.start_time} à ${e.end_time}${e.pause_minutes ? `, avec pause` : ``}`).join(`, `) : `aucun créneau`}`,
                                    "aria-pressed": r,
                                    className: `flex h-full min-h-14 w-full flex-col items-center justify-center gap-0.5 px-0.5 leading-tight hover:bg-navy-50 ${r ? `outline-2 -outline-offset-2 outline-accent-ink` : ``}`,
                                    children: n.map((e, t) =>
                                      (0, Y.jsxs)(
                                        `span`,
                                        {
                                          className: `block`,
                                          children: [
                                            shiftTag(e) && (0, Y.jsx)(`span`, { className: `block text-[9px] leading-tight font-bold text-danger`, children: shiftTag(e) }),
                                            e.pause_minutes > 0 &&
                                              (0, Y.jsx)(`span`, { className: `block text-[10px] leading-none`, children: `*` }),
                                            (0, Y.jsx)(`span`, { className: `block`, children: e.start_time }),
                                            (0, Y.jsx)(`span`, { className: `block`, children: e.end_time }),
                                          ],
                                        },
                                        t,
                                      ),
                                    ),
                                  }),
                                },
                                t.date,
                              );
                            }),
                          ],
                        },
                        e.id,
                      ),
                    ),
                    (0, Y.jsxs)(`tr`, {
                      className: `bg-white`,
                      children: [
                        (0, Y.jsx)(`th`, {
                          scope: `row`,
                          className: `sticky left-0 z-10 border border-navy-900/40 bg-white p-1.5 text-xs font-bold text-ink`,
                          children: `Total quotidien attribué :`,
                        }),
                        U.map((e) =>
                          (0, Y.jsx)(
                            `td`,
                            {
                              className: `border border-navy-900/40 py-2 text-xs font-semibold`,
                              children: W[e.date] ? r(W[e.date]) : ``,
                            },
                            e.date,
                          ),
                        ),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          }),
          (0, Y.jsxs)(`p`, {
            className: `mt-2 text-xs`,
            children: [
              `* Pause de `,
              n.pauseMinutes / 60,
              ` h non comptée. Les colonnes hachurées sont les jours de repos ou d'indisponibilité de l'agent. Cliquez sur une case pour la modifier.`,
            ],
          }),
        ],
      }),
      (0, Y.jsxs)(`div`, {
        className: `grid gap-5 lg:grid-cols-[1fr_20rem]`,
        children: [
          (0, Y.jsx)(DayEditor, {
            day: p?.day,
            lineId: p?.lineId,
            shifts: p ? l.shifts.filter((e) => e.day === p.day) : [],
            lines: a.filter((e) => !e.archived_at || l.line_ids.includes(e.id)),
            sites: allSites,
            onChange: (e) => p && Q(p.day, e),
          }),
          (0, Y.jsxs)(`aside`, {
            className: `space-y-3`,
            children: [
              (0, Y.jsxs)(`div`, {
                className: `rounded-xl bg-white p-5 shadow-sm`,
                children: [
                  (0, Y.jsx)(`p`, { className: `text-sm`, children: `Total d'heures travaillées` }),
                  (0, Y.jsxs)(`p`, { className: `text-3xl font-extrabold text-navy-700 tabular-nums`, children: [r(G), ` h`] }),
                  (0, Y.jsxs)(`p`, {
                    className: `mt-1 text-sm`,
                    children: [
                      `Objectif : `,
                      r(l.target_hours * 60),
                      ` h`,
                      G !== Math.round(l.target_hours * 60) &&
                        (0, Y.jsxs)(`span`, {
                          className: `font-semibold text-accent-ink`,
                          children: [
                            ` `,
                            `(`,
                            G > l.target_hours * 60 ? `+` : `−`,
                            r(Math.abs(G - Math.round(l.target_hours * 60))),
                            ` h)`,
                          ],
                        }),
                    ],
                  }),
                ],
              }),
              (0, Y.jsxs)(`div`, {
                className: `rounded-xl bg-white p-5 shadow-sm`,
                children: [
                  (0, Y.jsx)(`p`, { className: `text-sm`, children: `Pauses déduites` }),
                  (0, Y.jsxs)(`p`, {
                    className: `text-2xl font-bold text-navy-900 tabular-nums`,
                    children: [r(N(l.shifts)), ` h`],
                  }),
                  (0, Y.jsxs)(`p`, {
                    className: `mt-1 text-sm`,
                    children: [new Set(l.shifts.map((e) => e.day)).size, ` jours travaillés`],
                  }),
                ],
              }),
              (0, Y.jsxs)(`a`, {
                href: `/admin/plannings/`,
                className: `inline-flex items-center gap-1.5 text-sm font-medium text-navy-700 underline`,
                children: [(0, Y.jsx)(S, { name: `arrowLeft`, className: `h-4 w-4` }), ` Plannings enregistrés`],
              }),
            ],
          }),
        ],
      }),
      B.node,
    ],
  });
}
function te({ cell: e, lineLabel: t, shifts: i, template: o, onChange: s }) {
  if (!e)
    return (0, Y.jsx)(`section`, {
      className: `rounded-xl border border-dashed border-navy-100 bg-white p-5 text-sm`,
      children: `Cliquez sur une case de la grille pour ajouter, modifier ou supprimer un créneau.`,
    });
  let c = (t, n) => ({ site_line_id: e.lineId, day: e.day, start_time: t, end_time: n, pause_minutes: l(t, n) }),
    d = (e, t) =>
      s(
        i.map((n, r) => {
          if (r !== e) return n;
          let i = { ...n, ...t };
          return (
            (t.start_time || t.end_time) &&
              g(i.start_time) &&
              g(i.end_time) &&
              i.start_time !== i.end_time &&
              (i.pause_minutes = l(i.start_time, i.end_time)),
            i
          );
        }),
      );
  return (0, Y.jsxs)(`section`, {
    "aria-labelledby": `titre-case`,
    className: `rounded-xl bg-white p-5 shadow-sm`,
    children: [
      (0, Y.jsxs)(`h2`, { id: `titre-case`, className: `text-base`, children: [u(e.day), ` · `, t] }),
      i.length === 0 && (0, Y.jsx)(`p`, { className: `mt-2 text-sm`, children: `Aucun créneau ce jour sur ce site.` }),
      (0, Y.jsx)(`ul`, {
        className: `mt-3 space-y-3`,
        children: i.map((e, t) => {
          let o = g(e.start_time) && g(e.end_time) && e.start_time !== e.end_time;
          return (0, Y.jsxs)(
            `li`,
            {
              className: `flex flex-wrap items-center gap-2 rounded-lg bg-mist p-3 text-sm`,
              children: [
                (0, Y.jsx)(`input`, {
                  type: `time`,
                  "aria-label": `Début du créneau ${t + 1}`,
                  value: e.start_time,
                  onChange: (e) => d(t, { start_time: e.target.value }),
                  className: `${O} w-28`,
                }),
                (0, Y.jsx)(`span`, { "aria-hidden": `true`, children: `à` }),
                (0, Y.jsx)(`input`, {
                  type: `time`,
                  "aria-label": `Fin du créneau ${t + 1}`,
                  value: e.end_time,
                  onChange: (e) => d(t, { end_time: e.target.value }),
                  className: `${O} w-28`,
                }),
                (0, Y.jsxs)(`label`, {
                  className: `flex items-center gap-1.5`,
                  children: [
                    (0, Y.jsx)(`input`, {
                      type: `checkbox`,
                      checked: e.pause_minutes > 0,
                      onChange: (e) => d(t, { pause_minutes: e.target.checked ? n.pauseMinutes : 0 }),
                      className: `h-4 w-4`,
                    }),
                    `Pause `,
                    n.pauseMinutes / 60,
                    ` h`,
                  ],
                }),
                (0, Y.jsx)(`span`, {
                  className: `text-xs text-body`,
                  children: o ? `${r(a(e.start_time, e.end_time, e.pause_minutes))} h de travail` : `Heures incomplètes`,
                }),
                (0, Y.jsx)(`button`, {
                  type: `button`,
                  onClick: () => s(i.filter((e, n) => n !== t)),
                  className: `ml-auto rounded-md p-2 text-danger hover:bg-red-50`,
                  "aria-label": `Supprimer le créneau ${t + 1}`,
                  children: (0, Y.jsx)(S, { name: `trash`, className: `h-4 w-4` }),
                }),
              ],
            },
            t,
          );
        }),
      }),
      (0, Y.jsxs)(`div`, {
        className: `mt-4 flex flex-wrap gap-2`,
        children: [
          (0, Y.jsxs)(`button`, {
            type: `button`,
            className: `btn-secondary min-h-10 px-3 py-2 text-sm`,
            onClick: () => s([...i, c(o[i.length]?.start ?? `08:30`, o[i.length]?.end ?? `20:00`)]),
            children: [(0, Y.jsx)(S, { name: `plus`, className: `h-4 w-4` }), ` Ajouter un créneau`],
          }),
          o.length > 0 &&
            (0, Y.jsxs)(`button`, {
              type: `button`,
              className: `btn-secondary min-h-10 px-3 py-2 text-sm`,
              onClick: () => s(o.map((e) => c(e.start, e.end))),
              children: [
                (0, Y.jsx)(S, { name: `clock`, className: `h-4 w-4` }),
                ` Horaire type (`,
                o.map((e) => `${e.start}–${e.end}`).join(` + `),
                `)`,
              ],
            }),
          i.length > 0 &&
            (0, Y.jsxs)(`button`, {
              type: `button`,
              className: `inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-danger hover:bg-red-50`,
              onClick: () => s([]),
              children: [(0, Y.jsx)(S, { name: `trash`, className: `h-4 w-4` }), ` Vider la case`],
            }),
        ],
      }),
    ],
  });
}
function Z() {
  let e = new Date();
  return e.getMonth() === 11 ? { year: e.getFullYear() + 1, month: 1 } : { year: e.getFullYear(), month: e.getMonth() + 2 };
}
function Q() {
  let e = t(),
    n = (0, R.useMemo)(() => new URLSearchParams(window.location.search).get(`id`), []),
    {
      data: r,
      error: i,
      loading: a,
    } = T(async () => {
      let [t, r, i, a] = await Promise.all([e.agents.list(), e.sites.list(), e.lines.list(), e.plannings.list()]);
      return { agents: t, sites: r, lines: i, plannings: a, existing: n ? await e.plannings.get(n) : null };
    }),
    [o, s] = (0, R.useState)(null);
  if (
    ((0, R.useEffect)(() => {
      r?.existing && s(r.existing);
    }, [r]),
    i)
  )
    return (0, Y.jsx)(w, { text: i });
  if (a || !r) return (0, Y.jsx)(`p`, { role: `status`, children: `Chargement…` });
  if (o) {
    let e = r.agents.find((e) => e.id === o.agent_id);
    return e
      ? (0, Y.jsx)(X, { initial: o, agent: e, sites: r.sites, allLines: r.lines })
      : (0, Y.jsx)(w, { text: `L'agent de ce planning est introuvable.` });
  }
  return (0, Y.jsx)($, { agents: r.agents, sites: r.sites, lines: r.lines, plannings: r.plannings, onGenerated: s });
}
function $({ agents: e, sites: n, lines: r, plannings: a, onGenerated: c }) {
  let l = t(),
    f = e.filter((e) => !e.archived_at),
    m = r.filter((e) => !e.archived_at),
    { year: h, month: g } = Z(),
    [_, v] = (0, R.useState)({ agentId: ``, year: h, month: g, hours: ``, restWeekdays: [], unavailable: [], lineIds: [] }),
    [x, T] = (0, R.useState)([]),
    [E, A] = (0, R.useState)(``),
    [j, M] = (0, R.useState)(``),
    [N, P] = (0, R.useState)(!1),
    F = f.find((e) => e.id === _.agentId),
    I = (e) => n.find((t) => t.id === e.site_id)?.name ?? ``,
    L = a.filter((e) => e.agent_id === _.agentId && e.year === _.year && e.month === _.month);
  if (
    ((0, R.useEffect)(() => {
      _.agentId &&
        l.restrictions.get(_.agentId).then((e) => {
          (T(e?.allowed_line_ids ?? []),
            v((t) => ({
              ...t,
              restWeekdays: e?.rest_weekdays ?? [],
              lineIds: e?.allowed_line_ids.length ? e.allowed_line_ids.filter((e) => m.some((t) => t.id === e)) : t.lineIds,
            })));
        });
    }, [_.agentId]),
    !f.length || !m.length)
  )
    return (0, Y.jsx)(D, {
      icon: `calendar`,
      title: `Il manque des informations pour créer un planning`,
      text: `Créez d'abord au moins un agent et un magasin avec ses horaires types.`,
      action: (0, Y.jsxs)(`div`, {
        className: `flex justify-center gap-3`,
        children: [
          (0, Y.jsx)(`a`, { href: `/admin/agents/`, className: `btn-secondary`, children: `Agents` }),
          (0, Y.jsx)(`a`, { href: `/admin/magasins/`, className: `btn-primary`, children: `Magasins` }),
        ],
      }),
    });
  let z = p(_.year, _.month, 1),
    B = p(_.year, _.month, o(_.year, _.month));
  async function V(e) {
    (e.preventDefault(), M(``));
    let t = Number(_.hours.replace(`,`, `.`));
    if (!F) return M(`Choisissez un agent.`);
    if (!Number.isFinite(t) || t <= 0 || t > 300)
      return M(`Saisissez le nombre d’heures à faire dans le mois (heures nettes, pause déduite).`);
    if (!_.lineIds.length) return M(`Choisissez au moins un site.`);
    P(!0);
    try {
      let e = (await l.plannings.otherShifts(F.id, _.year, _.month)).map((e) => e.day),
        n = m.filter((e) => _.lineIds.includes(e.id)),
        r = K({
          year: _.year,
          month: _.month,
          targetMinutes: Math.round(t * 60),
          lines: n.map((e) => ({ id: e.id, weekly_hours: e.weekly_hours })),
          restWeekdays: _.restWeekdays,
          unavailableDates: _.unavailable,
          busyDays: e,
        });
      c({
        agent_id: F.id,
        year: _.year,
        month: _.month,
        target_hours: t,
        status: `brouillon`,
        rest_weekdays: _.restWeekdays,
        unavailable_dates: [..._.unavailable].sort(),
        line_ids: n.map((e) => e.id),
        edition_date: null,
        validated_at: null,
        shifts: r,
      });
    } catch (e) {
      M(e instanceof Error ? e.message : `Erreur.`);
    } finally {
      P(!1);
    }
  }
  let H = (e, t) => (e.includes(t) ? e.filter((e) => e !== t) : [...e, t]),
    U = (e, t) => (e.includes(t) ? e.filter((e) => e !== t) : [...e, t]),
    W = F ? b(F.card_valid_until) : null;
  return (0, Y.jsxs)(`form`, {
    onSubmit: V,
    noValidate: !0,
    className: `max-w-4xl space-y-6`,
    children: [
      j && (0, Y.jsx)(w, { text: j }),
      (0, Y.jsxs)(`section`, {
        className: `rounded-xl bg-white p-6 shadow-sm`,
        children: [
          (0, Y.jsx)(`h2`, { className: `text-lg`, children: `1. Agent, mois et heures` }),
          (0, Y.jsxs)(`div`, {
            className: `mt-4 grid gap-4 sm:grid-cols-4`,
            children: [
              (0, Y.jsxs)(`div`, {
                className: `sm:col-span-2`,
                children: [
                  (0, Y.jsxs)(`label`, {
                    htmlFor: `p-agent`,
                    className: `block text-sm font-semibold text-navy-900`,
                    children: [`Agent `, (0, Y.jsx)(`span`, { className: `text-danger`, children: `*` })],
                  }),
                  (0, Y.jsxs)(`select`, {
                    id: `p-agent`,
                    value: _.agentId,
                    onChange: (e) => v({ ..._, agentId: e.target.value }),
                    className: `mt-1 ${C}`,
                    children: [
                      (0, Y.jsx)(`option`, { value: ``, children: `— Choisir un agent —` }),
                      f.map((e) => (0, Y.jsxs)(`option`, { value: e.id, children: [e.last_name, ` `, e.first_name] }, e.id)),
                    ],
                  }),
                  W &&
                    W.kind !== `valid` &&
                    (0, Y.jsx)(`p`, {
                      className: `mt-1`,
                      children: (0, Y.jsxs)(k, {
                        tone: W.kind === `expired` ? `danger` : W.kind === `soon` ? `warn` : `neutral`,
                        children: [`Carte : `, y(W)],
                      }),
                    }),
                ],
              }),
              (0, Y.jsxs)(`div`, {
                children: [
                  (0, Y.jsx)(`label`, {
                    htmlFor: `p-mois`,
                    className: `block text-sm font-semibold text-navy-900`,
                    children: `Mois`,
                  }),
                  (0, Y.jsx)(`select`, {
                    id: `p-mois`,
                    value: _.month,
                    onChange: (e) => v({ ..._, month: Number(e.target.value), unavailable: [] }),
                    className: `mt-1 ${C}`,
                    children: i.map((e, t) =>
                      (0, Y.jsx)(`option`, { value: t + 1, children: e.charAt(0).toUpperCase() + e.slice(1) }, e),
                    ),
                  }),
                ],
              }),
              (0, Y.jsxs)(`div`, {
                children: [
                  (0, Y.jsx)(`label`, {
                    htmlFor: `p-annee`,
                    className: `block text-sm font-semibold text-navy-900`,
                    children: `Année`,
                  }),
                  (0, Y.jsx)(`input`, {
                    id: `p-annee`,
                    type: `number`,
                    min: 2024,
                    max: 2100,
                    value: _.year,
                    onChange: (e) => v({ ..._, year: Number(e.target.value), unavailable: [] }),
                    className: `mt-1 ${C}`,
                  }),
                ],
              }),
              (0, Y.jsxs)(`div`, {
                className: `sm:col-span-2`,
                children: [
                  (0, Y.jsxs)(`label`, {
                    htmlFor: `p-heures`,
                    className: `block text-sm font-semibold text-navy-900`,
                    children: [`Heures à faire dans le mois `, (0, Y.jsx)(`span`, { className: `text-danger`, children: `*` })],
                  }),
                  (0, Y.jsx)(`input`, {
                    id: `p-heures`,
                    inputMode: `decimal`,
                    placeholder: `151,67`,
                    value: _.hours,
                    onChange: (e) => v({ ..._, hours: e.target.value }),
                    className: `mt-1 ${C}`,
                  }),
                  (0, Y.jsx)(`p`, { className: `mt-1 text-xs`, children: `Heures nettes de travail, pause déduite.` }),
                ],
              }),
            ],
          }),
          L.length > 0 &&
            (0, Y.jsxs)(`p`, {
              className: `mt-4 rounded-md bg-amber-50 p-3 text-sm text-amber-900`,
              children: [
                `Un planning existe déjà pour cet agent en `,
                s(_.year, _.month).toLowerCase(),
                ` :`,
                ` `,
                L.map((e) =>
                  (0, Y.jsxs)(
                    `a`,
                    {
                      href: `/admin/planning/?id=${e.id}`,
                      className: `font-semibold underline`,
                      children: [`l'ouvrir (`, e.status === `valide` ? `validé` : `brouillon`, `)`],
                    },
                    e.id,
                  ),
                ),
                `. Vous pouvez aussi en créer un nouveau.`,
              ],
            }),
        ],
      }),
      (0, Y.jsxs)(`section`, {
        className: `rounded-xl bg-white p-6 shadow-sm`,
        children: [
          (0, Y.jsx)(`h2`, { className: `text-lg`, children: `2. Restrictions` }),
          (0, Y.jsxs)(`fieldset`, {
            className: `mt-4`,
            children: [
              (0, Y.jsx)(`legend`, {
                className: `text-sm font-semibold text-navy-900`,
                children: `Jours où l'agent ne travaille pas`,
              }),
              (0, Y.jsx)(`div`, {
                className: `mt-2 flex flex-wrap gap-2`,
                children: d.map((e) =>
                  (0, Y.jsxs)(
                    `label`,
                    {
                      className: `flex cursor-pointer items-center gap-2 rounded-md border border-line px-3 py-2 text-sm has-[:checked]:border-navy-700 has-[:checked]:bg-navy-50`,
                      children: [
                        (0, Y.jsx)(`input`, {
                          type: `checkbox`,
                          checked: _.restWeekdays.includes(e.iso),
                          onChange: () => v({ ..._, restWeekdays: H(_.restWeekdays, e.iso) }),
                          className: `h-4 w-4`,
                        }),
                        e.label,
                      ],
                    },
                    e.iso,
                  ),
                ),
              }),
            ],
          }),
          (0, Y.jsxs)(`fieldset`, {
            className: `mt-5`,
            children: [
              (0, Y.jsx)(`legend`, {
                className: `text-sm font-semibold text-navy-900`,
                children: `Dates d'indisponibilité ponctuelle`,
              }),
              (0, Y.jsxs)(`div`, {
                className: `mt-2 flex flex-wrap items-center gap-2`,
                children: [
                  (0, Y.jsx)(`label`, { htmlFor: `p-indispo`, className: `sr-only`, children: `Date d'indisponibilité` }),
                  (0, Y.jsx)(`input`, {
                    id: `p-indispo`,
                    type: `date`,
                    min: z,
                    max: B,
                    value: E,
                    onChange: (e) => A(e.target.value),
                    className: `${O} w-44`,
                  }),
                  (0, Y.jsxs)(`button`, {
                    type: `button`,
                    className: `btn-secondary min-h-10 px-3 py-2 text-sm`,
                    onClick: () => {
                      (E >= z && E <= B && !_.unavailable.includes(E) && v({ ..._, unavailable: [..._.unavailable, E].sort() }),
                        A(``));
                    },
                    children: [(0, Y.jsx)(S, { name: `plus`, className: `h-4 w-4` }), ` Ajouter`],
                  }),
                ],
              }),
              _.unavailable.length > 0 &&
                (0, Y.jsx)(`ul`, {
                  className: `mt-3 flex flex-wrap gap-2`,
                  children: _.unavailable.map((e) =>
                    (0, Y.jsxs)(
                      `li`,
                      {
                        className: `inline-flex items-center gap-1 rounded-full bg-amber-50 py-1 pr-1 pl-3 text-sm text-amber-900`,
                        children: [
                          u(e),
                          (0, Y.jsx)(`button`, {
                            type: `button`,
                            onClick: () => v({ ..._, unavailable: _.unavailable.filter((t) => t !== e) }),
                            className: `rounded-full p-1 hover:bg-amber-100`,
                            "aria-label": `Retirer le ${u(e)}`,
                            children: (0, Y.jsx)(S, { name: `close`, className: `h-3.5 w-3.5` }),
                          }),
                        ],
                      },
                      e,
                    ),
                  ),
                }),
            ],
          }),
        ],
      }),
      (0, Y.jsxs)(`section`, {
        className: `rounded-xl bg-white p-6 shadow-sm`,
        children: [
          (0, Y.jsx)(`h2`, { className: `text-lg`, children: `3. Sites du planning` }),
          (0, Y.jsx)(`p`, {
            className: `mt-1 text-sm`,
            children: `Les lignes cochées formeront les rangées du planning, dans cet ordre.`,
          }),
          (0, Y.jsx)(`div`, {
            className: `mt-4 grid gap-2 sm:grid-cols-2`,
            children: m.map((e) => {
              let t = x.length > 0 && !x.includes(e.id);
              return (0, Y.jsxs)(
                `label`,
                {
                  className: `flex items-start gap-2 rounded-md border border-line px-3 py-2 text-sm has-[:checked]:border-navy-700 has-[:checked]:bg-navy-50 ${t ? `opacity-50` : `cursor-pointer`}`,
                  children: [
                    (0, Y.jsx)(`input`, {
                      type: `checkbox`,
                      disabled: t,
                      checked: _.lineIds.includes(e.id),
                      onChange: () => v({ ..._, lineIds: U(_.lineIds, e.id) }),
                      className: `mt-0.5 h-4 w-4`,
                    }),
                    (0, Y.jsxs)(`span`, {
                      children: [
                        (0, Y.jsx)(`span`, { className: `font-semibold text-navy-900`, children: e.label }),
                        I(e) !== e.label && (0, Y.jsx)(`span`, { className: `block text-xs`, children: I(e) }),
                        t &&
                          (0, Y.jsx)(`span`, {
                            className: `block text-xs`,
                            children: `Non autorisé pour cet agent (modifiable sur sa fiche)`,
                          }),
                      ],
                    }),
                  ],
                },
                e.id,
              );
            }),
          }),
        ],
      }),
      (0, Y.jsx)(`div`, {
        className: `flex justify-end`,
        children: (0, Y.jsxs)(`button`, {
          type: `submit`,
          className: `btn-primary`,
          disabled: N,
          children: [(0, Y.jsx)(S, { name: `refresh` }), ` `, N ? `Génération…` : `Générer le planning`],
        }),
      }),
    ],
  });
}
export { Q as default };
