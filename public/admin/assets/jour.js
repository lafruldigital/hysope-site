// Éditeur d'une journée du planning : choix du site, jour férié ou autre, horaires libres.
// Chaque créneau porte en plus : kind ('normal' | 'ferie' | 'autre') et label (ex. « Horaires de nuit »).
import { t as react } from './react.B54jxNxs.js';
import { i as jsxRuntime, r as Icon } from './Screens.O-YkHqly.js';
import { C as rules, _ as hours, b as net, h as autoPause, l as longDate, v as validTime, y as weekday, m as WEEKDAYS } from './legal.CllpQ-y3.js';
react();
const { jsx } = jsxRuntime();
const h = (type, props, ...children) => jsx(type, { ...props, children: children.length > 1 ? children.map((c, i) => (c && c.type && c.key == null ? { ...c, key: 'k' + i } : c)) : children[0] });

export const COLORS = ['#2e3092', '#0f7c8c', '#1b7a43', '#b77f00', '#c2541b', '#b42318', '#a3307e', '#5b5f73'];
export const lineColor = (line, sites) => line?.color || sites?.find((s) => s.id === line?.site_id)?.color || COLORS[0];
export const tint = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgb(${n >> 16} ${(n >> 8) & 255} ${n & 255} / ${a})`; };
export const EXTRAS = ['Horaires de nuit', 'Renfort', 'Formation', 'Remplacement'];

/** Jours fériés de France métropolitaine. */
export function holiday(day) {
  const [y, m, d] = day.split('-').map(Number);
  const fixed = { '1-1': 'Jour de l’An', '5-1': 'Fête du Travail', '5-8': 'Victoire 1945', '7-14': 'Fête nationale', '8-15': 'Assomption', '11-1': 'Toussaint', '11-11': 'Armistice', '12-25': 'Noël' }[`${m}-${d}`];
  if (fixed) return fixed;
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, e = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const f = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - e - (c % 4)) % 7, g = Math.floor((a + 11 * e + 22 * f) / 451), n = e + f - 7 * g + 114;
  const easter = Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1), gap = Math.round((Date.UTC(y, m - 1, d) - easter) / 864e5);
  return { 1: 'Lundi de Pâques', 39: 'Ascension', 50: 'Lundi de Pentecôte' }[gap] ?? null;
}
export const shiftTag = (s) => (s.kind === 'ferie' ? 'Férié' : s.kind === 'autre' ? (/nuit/i.test(s.label ?? '') ? 'Nuit' : 'Autre') : '');

export function ColorPicker({ value, onChange, inherit, label = 'Couleur' }) {
  const current = value || '';
  return h('fieldset', {},
    h('legend', { className: 'text-sm font-semibold text-navy-900' }, label),
    h('div', { className: 'mt-2 flex flex-wrap items-center gap-2' },
      inherit && h('button', { type: 'button', 'aria-pressed': !current, onClick: () => onChange(null), className: `min-h-9 rounded-md px-3 text-sm font-medium ring-1 ${current ? 'text-navy-700 ring-line' : 'bg-navy-700 text-white ring-navy-700'}` }, 'Comme le magasin'),
      ...COLORS.map((c) => h('button', { key: c, type: 'button', 'aria-label': `Couleur ${c}`, 'aria-pressed': current === c, onClick: () => onChange(c), style: { background: c, width: 34, height: 34, borderRadius: 8, outline: current === c ? '3px solid #f2a900' : 'none', outlineOffset: 2 } })),
      h('label', { className: 'flex items-center gap-2 text-sm' }, h('input', { type: 'color', value: current || COLORS[0], onChange: (e) => onChange(e.target.value), style: { width: 40, height: 34 } }), 'Autre teinte')));
}

const input = 'rounded-md border border-line bg-white px-2 py-2 text-sm text-ink focus:border-navy-700 focus:outline-none';

export function DayEditor({ day, lineId, shifts, lines, sites, onChange }) {
  if (!day) return h('section', { className: 'rounded-xl border border-dashed border-navy-100 bg-white p-5 text-sm' }, 'Cliquez sur un jour de la grille pour choisir le site et les horaires.');
  const wd = weekday(day), fete = holiday(day);
  const template = (id) => lines.find((l) => l.id === id)?.weekly_hours?.[String(wd)] ?? [];
  const slot = (id, start, end, extra) => ({ site_line_id: id, day, start_time: start, end_time: end, pause_minutes: autoPause(start, end), kind: 'normal', label: null, ...extra });
  const mainLine = lines.some((l) => l.id === lineId) ? lineId : lines[0]?.id;
  const edit = (i, patch) => onChange(shifts.map((s, k) => {
    if (k !== i) return s;
    const n = { ...s, ...patch };
    if ((patch.start_time || patch.end_time) && validTime(n.start_time) && validTime(n.end_time) && n.start_time !== n.end_time) n.pause_minutes = autoPause(n.start_time, n.end_time);
    return n;
  }));
  const forSite = (id) => { const t = template(id); return (t.length ? t : [{ start: '08:30', end: '20:00' }]).map((x) => slot(id, x.start, x.end)); };
  const make = (choice) => choice.kind === 'normal' ? forSite(choice.id)
    : choice.kind === 'ferie' ? forSite(mainLine).map((s) => ({ ...s, kind: 'ferie' }))
    : [slot(mainLine, '21:00', '06:00', { kind: 'autre', label: EXTRAS[0] })];
  const choices = [...lines.map((l) => ({ kind: 'normal', id: l.id, text: l.label, color: lineColor(l, sites) })), { kind: 'ferie', text: 'Jour férié', color: '#b42318' }, { kind: 'autre', text: 'Autre (nuit…)', color: '#231f20' }];
  const isOn = (s, c) => ((s.kind ?? 'normal') === c.kind) && (c.kind !== 'normal' || s.site_line_id === c.id);
  const chip = (c, on, click) => h('button', { key: c.kind + (c.id ?? ''), type: 'button', 'aria-pressed': on, onClick: click, className: 'inline-flex min-h-10 items-center gap-2 rounded-md px-3 text-sm font-semibold', style: { background: on ? c.color : '#fff', color: on ? '#fff' : '#1c1649', boxShadow: `inset 0 0 0 1.5px ${c.color}` } },
    h('span', { 'aria-hidden': true, style: { width: 10, height: 10, borderRadius: 3, background: on ? '#fff' : c.color } }), c.text);
  const change = (i, s, c) => {
    if (c.kind === 'normal') { const t = template(c.id)[0]; edit(i, { site_line_id: c.id, kind: 'normal', label: null, ...(t ? { start_time: t.start, end_time: t.end } : {}) }); }
    else if (c.kind === 'ferie') edit(i, { kind: 'ferie', label: null });
    else edit(i, { kind: 'autre', label: EXTRAS[0], start_time: '21:00', end_time: '06:00' });
  };
  return h('section', { 'aria-labelledby': 'titre-case', className: 'rounded-xl bg-white p-5 shadow-sm' },
    h('h2', { id: 'titre-case', className: 'text-base' }, `${WEEKDAYS[wd - 1].label} ${longDate(day)}`),
    fete && h('p', { className: 'mt-2 rounded-md bg-red-50 px-3 py-2 text-sm text-danger' }, `Ce jour est férié : ${fete}.`),
    shifts.length === 0 && h('div', { className: 'mt-3' }, h('p', { className: 'mb-3 text-sm' }, 'Que fait l’agent ce jour-là ?'), h('div', { className: 'flex flex-wrap gap-2' }, ...choices.map((c) => chip(c, false, () => onChange(make(c)))))),
    h('ul', { className: 'mt-3 space-y-3' }, ...shifts.map((s, i) => {
      const ok = validTime(s.start_time) && validTime(s.end_time) && s.start_time !== s.end_time;
      const kind = s.kind ?? 'normal';
      return h('li', { key: i, className: 'space-y-3 rounded-lg bg-mist p-3 text-sm' },
        h('div', { className: 'flex flex-wrap gap-2', role: 'group', 'aria-label': `Type du créneau ${i + 1}` }, ...choices.map((c) => chip(c, isOn(s, c), () => change(i, s, c)))),
        kind !== 'normal' && h('div', { className: 'flex flex-wrap items-center gap-3' },
          h('label', { className: 'flex items-center gap-2' }, 'Sur le site', h('select', { value: s.site_line_id, onChange: (e) => edit(i, { site_line_id: e.target.value }), className: input }, ...lines.map((l) => h('option', { key: l.id, value: l.id }, l.label)))),
          kind === 'autre' && h('label', { className: 'flex items-center gap-2' }, 'Motif', h('input', { value: s.label ?? '', list: 'motifs', maxLength: 40, onChange: (e) => edit(i, { label: e.target.value }), className: `${input} w-44` })),
          kind === 'autre' && h('datalist', { id: 'motifs' }, ...EXTRAS.map((x) => h('option', { key: x, value: x })))),
        h('div', { className: 'flex flex-wrap items-center gap-2' },
          h('input', { type: 'time', 'aria-label': `Début du créneau ${i + 1}`, value: s.start_time, onChange: (e) => edit(i, { start_time: e.target.value }), className: `${input} w-28` }),
          h('span', { 'aria-hidden': true }, 'à'),
          h('input', { type: 'time', 'aria-label': `Fin du créneau ${i + 1}`, value: s.end_time, onChange: (e) => edit(i, { end_time: e.target.value }), className: `${input} w-28` }),
          h('label', { className: 'flex items-center gap-1.5' }, h('input', { type: 'checkbox', checked: s.pause_minutes > 0, onChange: (e) => edit(i, { pause_minutes: e.target.checked ? rules.pauseMinutes : 0 }), className: 'h-4 w-4' }), `Pause ${rules.pauseMinutes / 60} h`),
          h('span', { className: 'text-xs text-body' }, ok ? `${hours(net(s.start_time, s.end_time, s.pause_minutes))} h de travail${s.end_time < s.start_time ? ' (fin le lendemain)' : ''}` : 'Heures incomplètes'),
          h('button', { type: 'button', onClick: () => onChange(shifts.filter((_, k) => k !== i)), className: 'ml-auto rounded-md p-2 text-danger hover:bg-red-50', 'aria-label': `Supprimer le créneau ${i + 1}` }, h(Icon, { name: 'trash', className: 'h-4 w-4' }))));
    })),
    shifts.length > 0 && h('div', { className: 'mt-4 flex flex-wrap gap-2' },
      h('button', { type: 'button', className: 'btn-secondary min-h-10 px-3 py-2 text-sm', onClick: () => onChange([...shifts, slot(mainLine, '08:30', '20:00')]) }, h(Icon, { name: 'plus', className: 'h-4 w-4' }), ' Ajouter un créneau'),
      h('button', { type: 'button', className: 'inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-danger hover:bg-red-50', onClick: () => onChange([]) }, h(Icon, { name: 'trash', className: 'h-4 w-4' }), ' Vider la journée')));
}
