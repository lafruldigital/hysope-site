// Démarrage de l'espace admin : lit les réglages, ouvre la connexion à la base, puis affiche le bon écran.
import { createClient } from './assets/supabase.js';

const app = document.getElementById('app');
const { ecran, titre } = app.dataset;
if (!ecran) location.replace('/admin/planning/');
else {
  const config = await fetch('/api/config').then((r) => r.json()).catch(() => ({}));
  if (config.supabaseUrl && config.supabaseKey) window.__supabase = createClient(config.supabaseUrl, config.supabaseKey);
  if (ecran === 'mot-de-passe') (await import('./mot-de-passe.js')).default(app);
  else {
    const [{ default: afficher }, { default: Ecran }] = await Promise.all([
      import('./assets/client.BXx7h2pV.js'),
      ecran === 'connexion' ? import('./assets/LoginForm.js') : import('./assets/AdminShell.CMTw18bY.js'),
    ]);
    app.setAttribute('ssr', '');
    app.replaceChildren();
    afficher(app)(Ecran, { section: ecran, title: titre }, {}, { client: 'only' });
  }
}
