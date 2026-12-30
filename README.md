# hysope-site

Site d'Hysope Sécurité Privée (Aube, Marne, Seine-et-Marne).

| Dossier | Contenu |
|---|---|
| `proposition-accueil/` | Nouvelle page d'accueil proposée, « La ronde de nuit ». HTML, CSS et JavaScript, sans bibliothèque. |
| `BRIEF.md` | Direction artistique, faits vérifiés et points à confirmer. |

Le code source du site actuel (Astro, espace admin compris) n'est pas encore dans ce dépôt.

## Voir la proposition

```bash
cd proposition-accueil
python3 -m http.server 4500
```

Puis ouvrir http://localhost:4500.

## Intégrer au site Astro

1. Reprendre les sections de `proposition-accueil/index.html` dans la page d'accueil.
2. Les liens du menu, du devis et des pages légales visent déjà les adresses du site (`/services/`, `/devis/`…). Ils ne répondent pas quand on ouvre ce dossier seul.
3. Garder les balises de partage et les données d'entreprise de l'en-tête.
