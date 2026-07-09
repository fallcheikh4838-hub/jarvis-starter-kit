# Tests rapides - Backend API TIJARTI

> Guide pour tester rapidement les middlewares et le module Auth

---

## Prérequis

```bash
# 1. Variables d'environnement (.env)
DATABASE_URL="postgresql://user:password@localhost:5432/tijarti"
JWT_SECRET="votre_secret_au_moins_32_caracteres_ici_pour_la_securite"
JWT_REFRESH_SECRET="votre_refresh_secret_au_moins_32_caracteres_ici"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="30d"
RATE_LIMIT_WINDOW_MS="60000"
RATE_LIMIT_MAX_REQUESTS="100"
CORS_ORIGIN="http://localhost:3000"

# 2. Base de données
npx prisma migrate dev

# 3. Dépendances
npm install
```

---

## Test 1: Register (Inscription)

```bash
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "cheikh@tijarti.mr",
    "password": "password123",
    "full_name": "Cheikh Fall",
    "phone": "+22212345678",
    "locale": "fr"
  }'
```

**Réponse attendue (201):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "cheikh@tijarti.mr",
      "full_name": "Cheikh Fall",
      "role": "owner",
      "locale": "fr",
      "created_at": "2026-07-09T...",
      ...
    },
    "tokens": {
      "access_token": "eyJhbGciOiJIUzI1NiIs...",
      "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
      "expires_in": 900
    },
    "tenant_id": "uuid"
  },
  "meta": {
    "timestamp": "2026-07-09T...",
    "request_id": "uuid"
  }
}
```

---

## Test 2: Login (Connexion)

```bash
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "cheikh@tijarti.mr",
    "password": "password123"
  }'
```

**Réponse attendue (200):**
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "tokens": {
      "access_token": "eyJ...",
      "refresh_token": "eyJ...",
      "expires_in": 900
    },
    "tenant_id": "uuid"
  }
}
```

---

## Test 3: Refresh Token

```bash
# Remplacer <REFRESH_TOKEN> par le refresh_token reçu

curl -X POST http://localhost:3001/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refresh_token": "<REFRESH_TOKEN>"
  }'
```

**Réponse attendue (200):**
```json
{
  "success": true,
  "data": {
    "tokens": {
      "access_token": "eyJ...",
      "refresh_token": "eyJ...",
      "expires_in": 900
    }
  }
}
```

---

## Test 4: Logout

```bash
# Remplacer <ACCESS_TOKEN> par l'access_token reçu

curl -X POST http://localhost:3001/auth/logout \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

**Réponse attendue (200):**
```json
{
  "success": true,
  "data": {
    "message": "Déconnexion réussie"
  }
}
```

---

## Test 5: Requête protégée avec tenant

```bash
# Remplacer <ACCESS_TOKEN> et <TENANT_ID>

curl -X GET http://localhost:3001/api/products \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "X-Tenant-ID: <TENANT_ID>"
```

**Réponse attendue (200 ou 404 si pas de produits):**
```json
{
  "success": true,
  "data": []
}
```

---

## Tests d'erreur

### Email déjà utilisé

```bash
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "cheikh@tijarti.mr",
    "password": "password123",
    "full_name": "Test Duplicate"
  }'
```

**Réponse attendue (409):**
```json
{
  "success": false,
  "error": {
    "code": "DUPLICATE_EMAIL",
    "message": "Cet email est déjà utilisé"
  }
}
```

### Credentials invalides

```bash
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "cheikh@tijarti.mr",
    "password": "mauvais_password"
  }'
```

**Réponse attendue (401):**
```json
{
  "success": false,
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Email ou mot de passe incorrect"
  }
}
```

### Token manquant

```bash
curl -X POST http://localhost:3001/auth/logout
```

**Réponse attendue (401):**
```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Token manquant"
  }
}
```

### Token invalide

```bash
curl -X POST http://localhost:3001/auth/logout \
  -H "Authorization: Bearer invalid_token_here"
```

**Réponse attendue (401):**
```json
{
  "success": false,
  "error": {
    "code": "INVALID_TOKEN",
    "message": "Token invalide ou expiré"
  }
}
```

### Tenant ID manquant

```bash
curl -X GET http://localhost:3001/api/products \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

**Réponse attendue (400):**
```json
{
  "success": false,
  "error": {
    "code": "TENANT_REQUIRED",
    "message": "Tenant ID requis"
  }
}
```

### Validation error

```bash
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "invalid_email",
    "password": "123",
    "full_name": "A"
  }'
```

**Réponse attendue (400):**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Données invalides",
    "details": [
      {
        "field": "email",
        "message": "Email invalide"
      },
      {
        "field": "password",
        "message": "Le mot de passe doit contenir au moins 6 caractères"
      },
      {
        "field": "full_name",
        "message": "Le nom complet doit contenir au moins 2 caractères"
      }
    ]
  }
}
```

---

## Variables à sauvegarder

Après le register ou login, sauvegardez ces variables:

```bash
export ACCESS_TOKEN="eyJ..."
export REFRESH_TOKEN="eyJ..."
export TENANT_ID="uuid"
```

Puis utilisez-les dans vos requêtes:

```bash
curl -X GET http://localhost:3001/api/products \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -H "X-Tenant-ID: $TENANT_ID"
```

---

## Vérifications dans les logs

Après chaque requête, vérifiez les logs de l'API:

```
✅ Connexion réussie { userId: 'uuid', tenantId: 'uuid' }
✅ Nouvel utilisateur enregistré { userId: 'uuid', tenantId: 'uuid' }
✅ Token rafraîchi { userId: 'uuid' }
✅ Déconnexion réussie { userId: 'uuid' }
```

Les erreurs sont aussi loguées:

```
❌ Error: { message: '...', stack: '...', url: '/auth/login', method: 'POST' }
```

---

## Checklist de validation

- [ ] Register crée un user + tenant + membership
- [ ] Register retourne tokens + tenant_id
- [ ] Login vérifie les credentials
- [ ] Login retourne tokens + tenant_id
- [ ] Access token est valide pendant 15min
- [ ] Refresh token génère de nouveaux tokens
- [ ] Logout nécessite un token valide
- [ ] Token invalide retourne 401
- [ ] Token manquant retourne 401
- [ ] Tenant ID manquant retourne 400
- [ ] Données invalides retournent 400 avec détails
- [ ] Email déjà utilisé retourne 409
- [ ] Tous les logs sont présents

---

**Note:** Ces tests nécessitent que app.ts et server.ts soient créés et que l'API soit démarrée sur le port 3001.
