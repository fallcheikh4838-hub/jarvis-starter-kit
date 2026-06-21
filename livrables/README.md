# Livrables

Ce dossier contient tous les outputs produits par Claude pour Cheikh.

## Organisation

| Dossier | Contenu |
|---------|---------|
| `sites-web/` | Sites internet (landing pages, portfolios, sites vitrine) |
| `applications/` | Outils, scripts, automatisations, apps |
| `youtube/` | Briefs vidéos, scripts, hooks, calendrier éditorial |
| `CHEIFAL/` | Livrables pour tous les projets de code personnels |
| `ecole/` | Mémoire, recherches, livrables pour l'Apreneur Académie |

## Convention de nommage

Les projets dans chaque sous-dossier suivent ce format :

```
YYYY-MM-DD_nom-du-projet/
```

Exemples :
- `sites-web/2026-06-21_landing-tijarti/`
- `ecole/2026-06-21_chapitre-2-memoire/`
- `youtube/2026-06-21_script-video-audit/`

Pour les fichiers isolés (pas un dossier projet) :

```
YYYY-MM-DD_description-courte.ext
```

## Flux de travail

- **Inputs** (documents que tu fournis a Claude) → `context/import/`
- **Outputs** (livrables que Claude produit pour toi) → `livrables/`

Ce separation garantit que les sources restent dans le contexte, et les productions dans les livrables.
