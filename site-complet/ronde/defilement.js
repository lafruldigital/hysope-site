/* Moteur de défilement, sans bibliothèque.
   demarrerDefilement(racine) renvoie une fonction d'arrêt (utile dans un useEffect React).

   <section class="df" style="--df-ecrans:4">            durée de la scène, en écrans
     <div class="df-scene">
       <img class="df-fond" src="affiche.webp" alt="…">   1re image du clip
       <video data-src="clip.mp4" data-src-mobile="clip-m.mp4"></video>
       <div class="df-voile"></div>
       <div class="df-texte" data-de="0" data-a=".3">…</div>
       <img class="df-calque" data-bouge="y:-120 r:4 s:1.1" data-de=".1" data-a=".6">
     </div>
   </section>

   data-de / data-a : début et fin, entre 0 et 1.
   data-bouge : arrivée du calque ; x et y en px, r en degrés, s en échelle.
   La variable CSS --p (0 à 1) est posée sur la section : s'en servir pour le geste signature. */
function demarrerDefilement(racine = document) {
  const reduit = matchMedia('(prefers-reduced-motion:reduce)');
  const mobile = matchMedia('(max-width:700px)');
  const eco = navigator.connection && navigator.connection.saveData;
  const stop = new AbortController(), opt = { signal: stop.signal, passive: true };
  const borne = v => Math.max(0, Math.min(1, v));
  const doux = t => t * t * (3 - 2 * t);
  const urls = [];
  let image = 0;

  const scenes = [...racine.querySelectorAll('.df')].map(el => ({
    el, p: -1, video: el.querySelector('video[data-src]'), charge: false,
    textes: [...el.querySelectorAll('.df-texte')].map(t => ({ t, de: +(t.dataset.de ?? 0), a: +(t.dataset.a ?? 1) })),
    calques: [...el.querySelectorAll('[data-bouge]')].map(c => {
      const v = { x: 0, y: 0, r: 0, s: 1 };
      c.dataset.bouge.trim().split(/\s+/).forEach(m => { const [k, n] = m.split(':'); v[k] = +n; });
      return { c, v, de: +(c.dataset.de ?? 0), a: +(c.dataset.a ?? 1) };
    })
  }));

  /* Un clip n'est chargé qu'à l'approche. Le passer en blob permet d'avancer et de reculer
     même si l'hébergeur ne sait pas envoyer un morceau de fichier. */
  async function charger(s) {
    if (s.charge || !s.video || eco) return;
    s.charge = true;
    const v = s.video;
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
    const src = (mobile.matches && v.dataset.srcMobile) || v.dataset.src;
    v.addEventListener('loadedmetadata', () => { amorcer(s); demander(); }, opt);
    // Le clip ne remplace l'affiche qu'une fois une image réellement disponible
    v.addEventListener('seeked', () => { v.classList.add('df-pret'); s.depuis = 0; demander(); }, opt);
    try {
      const r = await fetch(src, { signal: stop.signal });
      if (!r.ok) throw new Error(r.status);
      const u = URL.createObjectURL(await r.blob()); urls.push(u); v.src = u;
    } catch { if (!stop.signal.aborted) v.src = src; }
  }
  /* iPhone : un clip jamais lancé reste figé. On le lance puis on l'arrête aussitôt,
     et on réessaie à chaque geste tant que cela n'a pas marché. */
  function amorcer(s) {
    if (s.amorce || !s.video || !s.video.src) return;
    const l = s.video.play();
    if (l) l.then(() => { s.video.pause(); s.amorce = true; demander(); }).catch(() => {});
  }
  ['touchend', 'pointerdown', 'click'].forEach(e => addEventListener(e, () => scenes.forEach(amorcer), opt));

  function dessiner(s, p) {
    s.el.style.setProperty('--p', p.toFixed(4));
    for (const { t, de, a } of s.textes) {
      const f = Math.min(.08, (a - de) / 3);
      const entre = de <= 0 ? 1 : borne((p - de) / f), sort = a >= 1 ? 1 : borne((a - p) / f);
      const o = doux(Math.min(entre, sort));
      t.style.opacity = o;
      t.style.transform = `translateY(${(entre < 1 ? 1 - o : o - 1) * 28}px)`;
      t.style.visibility = o ? '' : 'hidden';
    }
    for (const { c, v, de, a } of s.calques) {
      const k = doux(borne((p - de) / (a - de)));
      c.style.transform = `translate3d(${v.x * k}px,${v.y * k}px,0) rotate(${v.r * k}deg) scale(${1 + (v.s - 1) * k})`;
    }
  }

  function boucle(temps) {
    image = 0;
    let encore = false;
    for (const s of scenes) {
      if (!s.actif) continue;
      const r = s.el.getBoundingClientRect(), h = innerHeight;
      if (r.top < h * 2 && r.bottom > -h) charger(s);
      const loin = r.top > h || r.bottom < 0;
      const cible = borne(-r.top / Math.max(1, r.height - h));
      // Léger lissage ; hors de l'écran, on se place directement
      s.p = s.p < 0 || loin ? cible : s.p + (cible - s.p) * .2;
      if (Math.abs(cible - s.p) < .0006) s.p = cible; else encore = true;
      dessiner(s, s.p);
      const v = s.video;
      if (v && v.duration) {
        const but = Math.max(.001, s.p * (v.duration - .05));
        const bloque = s.depuis && temps - s.depuis > 700;
        if (Math.abs(v.currentTime - but) > .02 || !v.classList.contains('df-pret')) {
          if (!v.seeking || bloque) { v.currentTime = but; s.depuis = temps; }
          encore = true;
        }
      }
    }
    if (encore) demander();
  }
  function demander() { if (!image && !stop.signal.aborted) image = requestAnimationFrame(boucle); }

  function regler() {
    // Écran trop bas (téléphone couché) : pas de scène épinglée, le texte ne tiendrait pas
    const actif = !reduit.matches && innerHeight >= 420;
    for (const s of scenes) {
      s.actif = actif; s.p = -1;
      s.el.classList.toggle('df-actif', actif);
      if (!actif) {
        s.el.style.removeProperty('--p');
        s.textes.forEach(({ t }) => { t.style.opacity = t.style.transform = t.style.visibility = ''; });
        // Sans animation, l'objet est montré ouvert : l'information reste visible
        s.calques.forEach(({ c, v }) => { c.style.transform = `translate(${v.x}px,${v.y}px) rotate(${v.r}deg) scale(${v.s})`; });
      }
    }
    demander();
  }
  addEventListener('scroll', demander, opt);
  addEventListener('resize', regler, opt);
  reduit.addEventListener('change', regler, opt);
  regler();
  return () => { stop.abort(); cancelAnimationFrame(image); urls.forEach(u => URL.revokeObjectURL(u)); };
}
