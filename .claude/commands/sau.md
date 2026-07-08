---
name: sau
description: Sauvegarde automatique via Git (stage + commit + push optionnel)
runOnLaunch: false
---

Tu es en mode sauvegarde Git. Voici ce que tu dois faire :

## Étapes

1. **Vérifier le statut Git actuel**
   - Exécute `git status` pour voir les fichiers modifiés, ajoutés ou supprimés
   - Montre à Cheikh un résumé clair des changements détectés

2. **Stager tous les changements**
   - Exécute `git add -A` pour ajouter tous les changements (nouveaux, modifiés, supprimés)
   - Confirme que les fichiers sont bien stagés

3. **Créer le commit**
   - Génère un message de commit automatique basé sur les changements détectés
   - Format du message : `sau: [résumé des changements] - [date et heure]`
   - Exemples :
     - `sau: mise à jour applications et context - 2026-07-08 14:30`
     - `sau: ajout nouveaux livrables - 2026-07-08 14:30`
     - `sau: modifications CLAUDE.md et skills - 2026-07-08 14:30`
   - Exécute le commit avec : `git commit -m "message"`

4. **Demander confirmation pour le push**
   - Affiche : "✅ Sauvegarde locale terminée. Veux-tu pusher vers GitHub ? (oui/non)"
   - Si Cheikh répond oui : exécute `git push`
   - Si non : termine ici

## Règles importantes

- **Toujours vérifier** qu'il n'y a pas de fichiers sensibles (.env, tokens, clés API) avant de commit
- **Ne jamais commit** les fichiers listés dans .gitignore
- Si des conflits sont détectés, **arrêter** et demander à Cheikh comment procéder
- Si aucun changement n'est détecté, dire : "Aucun changement à sauvegarder"

## Format de sortie

Après chaque étape, donne un feedback court et clair :
- ✅ pour les étapes réussies
- ⚠️ pour les avertissements
- ❌ pour les erreurs

## Exemple de déroulement

```
🔍 Vérification des changements...
✅ 5 fichiers modifiés détectés

📦 Staging des fichiers...
✅ Tous les fichiers sont stagés

💾 Création du commit...
✅ Commit créé : "sau: mise à jour applications - 2026-07-08 14:30"

Veux-tu pusher vers GitHub ? (oui/non)
```

## Notes

- Cette commande est conçue pour des sauvegardes rapides et fréquentes
- Pour des commits plus détaillés, Cheikh peut toujours faire un commit manuel
- Le push est optionnel pour permettre plusieurs sauvegardes locales avant de synchroniser
