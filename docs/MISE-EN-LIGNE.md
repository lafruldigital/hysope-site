# Mettre le site en ligne

Comptez environ une heure. Faites les étapes dans l'ordre. Créez les comptes au nom de l'entreprise si possible.

## 1. Supabase : la base de données
1. Sur supabase.com, créez un projet **Hysope**, région **Paris (eu-west-3)**.
2. **SQL Editor** : collez tout `supabase/migrations/20261230120000_hysope.sql`, puis **Run**. Une seule fois.
3. **Authentication > Users > Add user** : créez les trois comptes (email et mot de passe de 12 caractères au moins), en cochant la confirmation automatique.
4. **SQL Editor** : collez `supabase/donner-les-acces.sql`, remplacez les trois adresses, puis **Run**. Trois lignes doivent s'afficher.
5. **Authentication > Sign In / Providers** : désactivez l'inscription de nouveaux utilisateurs.
6. **Authentication > URL Configuration** : mettez l'adresse du site dans *Site URL*, et ajoutez `https://VOTRE-DOMAINE/admin/mot-de-passe/` dans *Redirect URLs*.
7. **Project Settings > API Keys** : gardez sous la main l'adresse du projet, la clé *publishable* et la clé *secret*.

## 2. Brevo : les emails
1. Sur brevo.com, ajoutez votre domaine dans **Expéditeurs, domaines** et suivez les réglages DNS demandés. Une adresse Gmail ne peut pas servir d'expéditeur.
2. Créez une clé API.
3. Dans **Sécurité > IP autorisées**, désactivez le blocage : les serveurs Cloudflare changent d'adresse.
4. Pour « Mot de passe oublié », reliez aussi Brevo à Supabase : **Authentication > Emails > SMTP Settings**, avec les identifiants SMTP de Brevo. Sans cela, Supabase n'envoie ces emails qu'aux membres du projet.

## 3. Cloudflare : le site
1. **Workers & Pages > Create > Import a repository** : choisissez `hysope-site`. Commande de déploiement : `npx wrangler deploy`.
2. **Turnstile > Add widget** : indiquez votre domaine, puis gardez les deux clés.
3. Dans le projet, **Settings > Variables and Secrets**, ajoutez :

| Nom | Type | Valeur |
|---|---|---|
| `SUPABASE_URL` | Texte | Adresse du projet Supabase |
| `SUPABASE_PUBLISHABLE_KEY` | Texte | Clé *publishable* |
| `SUPABASE_SECRET_KEY` | **Secret** | Clé *secret* |
| `TURNSTILE_SITE_KEY` | Texte | Clé du site Turnstile |
| `TURNSTILE_SECRET_KEY` | **Secret** | Clé secrète Turnstile |
| `BREVO_API_KEY` | **Secret** | Clé API Brevo |
| `MAIL_FROM` | Texte | Expéditeur, ex. `site@VOTRE-DOMAINE` |
| `MAIL_TO` | Texte | Qui est prévenu, adresses séparées par des virgules |
| `MAIL_REPLY_TO` | Texte | `hysopesecuriteprivee@gmail.com` |

4. **Settings > Domains & Routes** : ajoutez le domaine.

Les pages sont prévues pour `hysope-securite-privee.fr`. Avec un autre nom, remplacez-le dans `public/` avant de publier.

## 4. Dernier essai avant d'annoncer le site
- [ ] Envoyer une demande de devis : l'email de notification arrive.
- [ ] Se connecter à `/admin/` avec chacun des trois comptes.
- [ ] Répondre à la demande : l'email arrive avec le numéro d'autorisation.
- [ ] Envoyer une candidature avec un CV, l'ouvrir, puis la supprimer.
- [ ] Essayer « Mot de passe oublié ».
- [ ] Créer un magasin, un agent et un planning, puis exporter le PDF.

L'offre gratuite de Supabase met un projet en pause après une période sans activité : le site afficherait alors une erreur à l'envoi des formulaires. Prévoyez l'offre payante si le site reçoit peu de visites.
