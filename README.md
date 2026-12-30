# hysope-site

Site d'Hysope Sécurité Privée (Aube, Marne, Seine-et-Marne).

| Dossier | Contenu |
|---|---|
| `proposition-accueil/` | Nouvelle page d'accueil proposée, « La ronde de nuit ». HTML, CSS et JavaScript, sans bibliothèque. |
| `site-complet/` | Le site validé dans l'aperçu : toutes les pages et l'espace admin de démonstration (données fictives). |
| `signature-email/` | Signature email avec le numéro d'autorisation et la mention obligatoire. |
| `BRIEF.md` | Direction artistique, faits vérifiés et points à confirmer. |

`site-complet/` est la version construite, pas le code source. Les formulaires n'y envoient rien (`apercu.js`) et l'admin n'est relié à aucune base.
Le code source (Astro, Supabase) n'est pas encore dans ce dépôt.

## Voir le site

```bash
cd site-complet
python3 -m http.server 4500
```

Puis ouvrir http://localhost:4500.

## Intégrer au site Astro

1. Reprendre les sections de `proposition-accueil/index.html` dans la page d'accueil.
2. Les liens du menu, du devis et des pages légales visent déjà les adresses du site (`/services/`, `/devis/`…). Ils ne répondent pas quand on ouvre ce dossier seul.
3. Garder les balises de partage et les données d'entreprise de l'en-tête.
