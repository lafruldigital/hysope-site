# Site Hysope Sécurité Privée

Site public, formulaires et espace admin. Hébergé sur Cloudflare Workers, avec Supabase (base de données, comptes, CV) et Brevo (emails).

**Pour mettre le site en ligne : [docs/MISE-EN-LIGNE.md](docs/MISE-EN-LIGNE.md)**

| Dossier | Contenu |
|---|---|
| `public/` | Pages du site et espace admin (`public/admin/`) |
| `worker/index.js` | Formulaires, notifications et réponses par email |
| `supabase/migrations/` | Tables et règles de sécurité |
| `supabase/donner-les-acces.sql` | Donne l'accès admin aux trois comptes |
| `tests/` | Parcours complet dans un navigateur |
| `signature-email/` | Signature à installer dans Gmail |
| `docs/` | Mise en ligne, développement, direction artistique |

Les fichiers de `public/admin/assets/` viennent d'une version déjà compilée : leurs noms de variables sont courts. Les parties écrites à la main sont `demarrer.js`, `mot-de-passe.js`, `assets/donnees.js` et `assets/jour.js`.

Ne jamais enregistrer de clé, de mot de passe ni de vraie donnée d'agent dans ce dépôt.
