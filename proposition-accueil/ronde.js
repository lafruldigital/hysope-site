/* La lampe de la ronde : elle balaie la scène quand on défile et suit la souris ou le doigt.
   L'avancée (--p, de 0 à 1) vient de defilement.js. */
(() => {
  demarrerDefilement();
  const ronde = document.querySelector('.ronde');
  const AUBE = .8;                       // moment où le jour se lève
  let cx = 0, cy = 0, main = 0, tient = 0, x = null, y = null, image = 0;
  const borne = v => Math.max(0, Math.min(1, v));

  function pas() {
    image = 0;
    if (!ronde.classList.contains('df-actif')) return;
    const p = parseFloat(ronde.style.getPropertyValue('--p')) || 0;
    const l = innerWidth, h = innerHeight, etroit = l <= 700;
    const face = etroit ? 0 : borne((p - .58) / .05) * borne((AUBE - p) / .03); // le chien : on éclaire tout le visage
    // Trajet de la ronde : un va-et-vient lent, plutôt à droite sur grand écran
    const rx = etroit ? l * (.5 + .22 * Math.sin(p * 22)) : l * (.66 + .15 * Math.sin(p * 22)) * (1 - face) + l * .72 * face;
    const ry = h * ((etroit ? .3 : .42) + .07 * Math.cos(p * 16));
    main += (tient - main) * .1;
    const bx = rx + (cx - rx) * main, by = ry + (cy - ry) * main;
    x = x === null ? bx : x + (bx - x) * .16;
    y = y === null ? by : y + (by - y) * .16;
    const jour = borne((p - AUBE) / .1);
    const rayon = (etroit ? l * .62 : Math.min(l * .3, h * .56)) * (1 + face * .3) * (1 + jour * 4);
    const s = ronde.style;
    s.setProperty('--x', x.toFixed(1) + 'px');
    s.setProperty('--y', y.toFixed(1) + 'px');
    s.setProperty('--r', rayon.toFixed(1) + 'px');
    s.setProperty('--n', (1 - jour).toFixed(3));
    s.setProperty('--v', (1 - borne((p - AUBE + .03) / .05)).toFixed(3));
    if (Math.abs(bx - x) + Math.abs(by - y) > .3 || Math.abs(tient - main) > .005) demander();
  }
  const demander = () => { image ||= requestAnimationFrame(pas); };
  // defilement.js modifie --p : on redessine la lampe à chaque changement
  let vu = '';
  new MutationObserver(() => {
    const p = ronde.style.getPropertyValue('--p') + ronde.className;
    if (p !== vu) { vu = p; demander(); }
  }).observe(ronde, { attributes: true, attributeFilter: ['style', 'class'] });
  const viser = e => {
    const r = ronde.querySelector('.df-scene').getBoundingClientRect();
    cx = e.clientX - r.left; cy = e.clientY - r.top; tient = 1; demander();
  };
  const lacher = () => { tient = 0; demander(); };
  ronde.addEventListener('pointermove', viser, { passive: true });
  ronde.addEventListener('pointerdown', viser, { passive: true });
  ['pointerleave', 'pointercancel'].forEach(n => ronde.addEventListener(n, lacher));
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') lacher(); });
  addEventListener('resize', demander);
  // Photos décodées à l'avance : aucune scène ne s'affiche en retard
  ronde.querySelectorAll('img').forEach(i => i.decode?.().then(demander, () => {}));
  demander();
})();
