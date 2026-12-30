// Choix d'un nouveau mot de passe, après un clic sur le lien reçu par email.
export default async function afficher(app) {
  app.innerHTML = `
  <div class="flex min-h-screen items-center justify-center bg-brand px-4 py-10"><div class="w-full max-w-sm rounded-2xl bg-white p-8 shadow-xl">
    <img src="/logo.svg" alt="Hysope Sécurité Privée" width="88" height="100" class="mx-auto h-24 w-auto">
    <h1 class="mt-6 text-center text-2xl">Nouveau mot de passe</h1>
    <p id="etat" role="status" class="mt-4 text-center text-sm">Vérification du lien…</p>
    <form class="mt-6 space-y-4" hidden novalidate>
      <div><label for="mdp1" class="block text-sm font-semibold text-navy-900">Mot de passe (12 caractères au moins)</label><input id="mdp1" type="password" autocomplete="new-password" class="mt-1 block w-full rounded-md border border-line bg-white px-3 py-3 text-base text-ink"></div>
      <div><label for="mdp2" class="block text-sm font-semibold text-navy-900">Répétez le mot de passe</label><input id="mdp2" type="password" autocomplete="new-password" class="mt-1 block w-full rounded-md border border-line bg-white px-3 py-3 text-base text-ink"></div>
      <button type="submit" class="btn-primary w-full">Enregistrer</button>
    </form>
    <a href="/admin/connexion/" class="mt-4 block text-center text-sm font-medium text-navy-700 underline">Retour à la connexion</a>
  </div></div>`;
  const etat = app.querySelector('#etat'), form = app.querySelector('form'), base = window.__supabase;
  if (!base) { etat.textContent = 'L’espace admin n’est pas encore relié à la base.'; return; }
  const { data } = await base.auth.getSession();
  if (!data.session) { etat.textContent = 'Ce lien n’est plus valable. Demandez-en un nouveau depuis la page de connexion.'; return; }
  etat.textContent = `Compte : ${data.session.user.email}`;
  form.hidden = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const [a, b] = ['#mdp1', '#mdp2'].map((s) => app.querySelector(s).value);
    if (a.length < 12) { etat.textContent = 'Le mot de passe doit compter au moins 12 caractères.'; return; }
    if (a !== b) { etat.textContent = 'Les deux mots de passe sont différents.'; return; }
    const { error } = await base.auth.updateUser({ password: a });
    if (error) { etat.textContent = 'Mot de passe refusé. Choisissez-en un autre, plus long ou différent de l’ancien.'; return; }
    location.assign('/admin/planning/');
  });
}
