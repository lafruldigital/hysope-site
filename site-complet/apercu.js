// Aperçu seulement : les formulaires vérifient la saisie mais n'envoient rien.
(() => {
  const envoyer = window.fetch.bind(window);
  window.fetch = (u, o) => String(u?.url ?? u).includes('/api/')
    ? Promise.resolve(new Response(JSON.stringify({ ok: false, message: "Aperçu : votre formulaire est bien rempli, mais rien n'a été envoyé. L'envoi sera branché à la mise en ligne." }), { status: 200, headers: { 'content-type': 'application/json' } }))
    : envoyer(u, o);
  addEventListener('DOMContentLoaded', () => document.querySelectorAll('form[data-form]').forEach(f => {
    const i = document.createElement('input'); i.type = 'hidden'; i.name = 'cf-turnstile-response'; i.value = 'apercu'; f.append(i);
  }));
})();

// À reprendre dans le vrai site : l'erreur d'un champ disparaît pendant la saisie,
// pour que la page ne bouge pas au moment où l'on clique sur la case suivante.
document.addEventListener('input', e => {
  if (e.target.matches?.('form[data-form] [aria-invalid="true"]:not([type=checkbox]):not([type=radio])')) e.target.dispatchEvent(new Event('change', { bubbles: true }));
});
