# Serveur de paiement Stripe (optionnel)

La boutique **Kalo's Business** est un site statique : elle fonctionne sur GitHub Pages sans backend. Le checkout y est **simulé** (aucune donnée bancaire réelle n'est collectée).

Ce dossier contient un exemple de backend Express + Stripe si vous souhaitez passer à de vrais paiements.

## 1. Installer Node.js

Téléchargez Node.js (version 20 ou supérieure) sur https://nodejs.org puis vérifiez :

```bash
node --version
npm --version
```

## 2. Configurer

```bash
cd server
npm install
cp .env.example .env
```

Éditez `.env` avec votre clé secrète Stripe (`sk_test_...`) et l'URL de votre site.

## 3. Lancer

```bash
npm start
```

Le serveur répond sur `http://localhost:4242` :

- `GET  /api/health` — état du serveur
- `POST /api/create-checkout-session` — crée une session Stripe Checkout
- `GET  /api/checkout-session/:id` — statue d'une session
- `POST /api/webhook` — reçoit les événements Stripe

## 4. Webhook en local

Installez la CLI Stripe puis :

```bash
stripe listen --forward-to localhost:4242/api/webhook
```

Copiez le secret `whsec_...` affiché dans votre `.env`.

## 5. Brancher le site au serveur

Dans `assets/js/shop.js`, remplacez la partie `kind === 'checkout'` par un appel :

```js
const response = await fetch('https://votre-serveur/api/create-checkout-session', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    items: lines.map(l => ({ name: l.name, price: l.price, qty: l.qty })),
    customerEmail: String(data.get('email')),
    currency: K.settings().currency.toLowerCase()
  })
});
const session = await response.json();
window.location.href = session.url;
```

⚠️ Ne mettez **jamais** votre clé secrète Stripe (`sk_...`) dans le code du site public. Elle reste exclusivement dans le `.env` du serveur.

⚠️ Stripe ne prend pas en charge le franc congolais (CDF/FC). Pour de vrais paiements, convertissez vos prix en EUR ou USD dans l'appel à `/api/create-checkout-session` (`currency: 'eur'`), tout en gardant l'affichage en FC sur la boutique si vous le souhaitez.
