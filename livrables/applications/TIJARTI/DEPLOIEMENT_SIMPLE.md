# 🚀 Déployer TIJARTI en ligne - Guide Simple

## Option 1 : Netlify (Recommandé - 5 minutes)

### Étape 1 : Créer un compte Netlify
1. Va sur https://www.netlify.com
2. Clique sur "Sign up"
3. Inscris-toi avec ton email ou GitHub

### Étape 2 : Préparer l'application
Les fichiers sont déjà prêts dans : `tijarti-mvp/apps/web/`

### Étape 3 : Déployer
**Méthode A : Drag & Drop (le plus simple)**
1. Va sur https://app.netlify.com
2. Fais glisser le dossier `apps/web/` sur la page
3. Netlify te donne une URL : `https://random-name-123.netlify.app`
4. C'est fini ! Ouvre cette URL sur ton iPhone

**Méthode B : Via terminal**
```bash
npm install -g netlify-cli
cd livrables/applications/TIJARTI/tijarti-mvp/apps/web
netlify deploy --prod
```

---

## Option 2 : Vercel (Alternative)

1. Va sur https://vercel.com
2. Inscris-toi
3. Importe le dossier `apps/web/`
4. Vercel déploie automatiquement
5. URL : `https://tijarti.vercel.app`

---

## Option 3 : GitHub Pages (Pour développeurs)

1. Crée un repo GitHub
2. Upload le dossier `apps/web/`
3. Active GitHub Pages dans les settings
4. URL : `https://toncompte.github.io/tijarti`

---

## Option 4 : Serveur local avec Tunnel Public (Temporaire)

Si tu veux juste tester rapidement sans déployer :

### Via ngrok (plus stable que localtunnel)
```bash
# Installer ngrok
# Télécharge depuis https://ngrok.com/download

# Démarrer le tunnel
ngrok http 3000
```

Tu obtiens une URL comme : `https://abc123.ngrok.io`

---

## 🎯 Quelle option choisir ?

| Option | Avantages | Inconvénients |
|--------|-----------|---------------|
| **Netlify** | ✅ Gratuit<br>✅ Permanent<br>✅ Rapide<br>✅ HTTPS | ❌ Besoin compte |
| **Vercel** | ✅ Gratuit<br>✅ Permanent<br>✅ Rapide | ❌ Besoin compte |
| **GitHub Pages** | ✅ Gratuit<br>✅ Permanent | ❌ Plus technique |
| **ngrok/tunnel** | ✅ Rapide<br>✅ Pas de compte | ❌ Temporaire<br>❌ PC allumé |

---

## 💡 Ma recommandation

**Pour toi : Utilise Netlify avec Drag & Drop**

1. Va sur https://app.netlify.com/drop
2. Fais glisser le dossier `apps/web/`
3. Tu as ton URL en 2 minutes
4. Accessible sur ton iPhone 24/7

C'est la solution la plus simple et la plus fiable !
