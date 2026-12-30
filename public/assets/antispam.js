// Charge la protection anti-spam Turnstile avec la clé du site, réglée dans Cloudflare.
const zone = document.querySelector('.cf-turnstile');
if (zone) {
  const { turnstileSiteKey } = await fetch('/api/config').then((r) => r.json()).catch(() => ({}));
  if (turnstileSiteKey) {
    zone.dataset.sitekey = turnstileSiteKey;
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    s.async = true;
    document.head.append(s);
  }
}
// L'erreur d'un champ disparaît pendant la saisie : la page ne bouge pas au moment de cliquer sur la case suivante.
document.addEventListener('input', (e) => {
  if (e.target.matches?.('form[data-form] [aria-invalid="true"]:not([type=checkbox]):not([type=radio])')) e.target.dispatchEvent(new Event('change', { bubbles: true }));
});
