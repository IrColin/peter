# Kalo's Business — boutique e-commerce

Une boutique en ligne complète et élégante, **100 % statique** (HTML, CSS, JavaScript pur), prête à être hébergée sur **GitHub Pages** pour une présentation.

---

## ✨ Fonctionnalités

### Espace client (`index.html`)
- Page d'accueil premium : hero, catégories, coups de cœur, nouveautés, offres, avis clients, newsletter
- Boutique avec recherche instantanée, filtres par catégorie et tri par prix/nom
- Fiches produits détaillées : couleurs, tailles, quantité, favoris
- Panier complet avec quantités, récapitulatif et frais de livraison
- Checkout avec **3 moyens de paiement simulés** : carte bancaire, Mobile Money, PayPal
- Confirmation de commande et suivi des commandes
- Création de compte / connexion (données locales)
- Liste de favoris
- **Chat de messagerie** en bas à droite, visible par l'administrateur

### Espace administrateur (`admin.html`) — super utilisateur
- Tableau de bord : produits, commandes, chiffre d'affaires, messages non lus, stock faible
- **Produits** : ajout, modification, duplication, suppression, mise en vedette, filtre par catégorie, export CSV
- **Commandes** : filtres par statut, recherche, changement de statut, passage au statut suivant, suppression, détail, export CSV
- **Paiements** : total encaissé, en attente, remboursés, répartition par moyen (carte / Mobile Money / PayPal), historique, export CSV
- **Clients** : clients inscrits et invités, commandes, total dépensé, messages, fiche détaillée, export CSV
- **Messages** : boîte de réception avec conversations clients et réponses
- **Catégories** : consultation et ajout de catégories
- **Rapports** : graphique des ventes sur 7 jours, top produits, CA par catégorie, panier moyen, export CSV
- **Paramètres** : nom de la boutique, devise, textes d'accueil, coordonnées, WhatsApp
- Réinitialisation des données de démo

### Paiement
- Version présentation : **paiement simulé**, aucune donnée bancaire réelle n'est stockée
- Un serveur **Stripe** optionnel est fourni dans [`server/`](server/README.md) pour passer au paiement réel

---

## 🔑 Comptes de démonstration

| Rôle | E-mail | Mot de passe |
|------|--------|--------------|
| Administrateur (super user) | `admin@kalos.com` | `admin123` |
| Client démo | `client@kalos.com` | `client123` |
| Client | Créez un compte depuis l'onglet « Connexion » | — |

La devise par défaut est le **franc congolais (FC)**. Elle est modifiable dans Administration → Paramètres ou directement depuis le tableau de bord.

> Les comptes, produits, paniers, commandes et messages sont conservés dans le `localStorage` du navigateur. Aucune base de données n'est nécessaire pour la démo.

---

## 📁 Structure du projet

```
kalos-business/
├── index.html              # Boutique (interface client)
├── admin.html              # Interface administrateur
├── assets/
│   ├── css/style.css       # Design responsive (boutique + admin)
│   └── js/
│       ├── data.js         # Données, comptes, commandes, messages (localStorage)
│       ├── illustrations.js# Illustrations produits SVG générées
│       ├── shop.js         # Logique de la boutique (SPA)
│       └── admin.js        # Logique de l'administration
├── server/                 # Backend Stripe optionnel
│   ├── server.js
│   ├── package.json
│   ├── .env.example
│   └── README.md
├── .gitignore
└── README.md
```

---

## ▶️ Lancer en local

Aucune installation n'est nécessaire :

1. Double-cliquez sur `index.html` pour ouvrir la boutique.
2. Double-cliquez sur `admin.html` pour ouvrir l'administration.

Pour un rendu identique à GitHub Pages, vous pouvez aussi lancer un petit serveur local :

```bash
# Python 3
python -m http.server 5500
```

Puis ouvrez `http://localhost:5500`.

---

## 🚀 Héberger sur GitHub Pages (présentation)

### 1. Créer le dépôt
1. Allez sur https://github.com/new
2. Nom du dépôt : `kalos-business` (ou `votre-pseudo.github.io` pour un site personnel)
3. Laissez-le **public**, ne cochez pas « Initialize with a README »
4. Cliquez sur **Create repository**

### 2. Installer Git (si ce n'est pas déjà fait)
Téléchargez Git sur https://git-scm.com/download/win puis redémarrez le terminal.

### 3. Publier le code

Depuis le dossier `kalos-business` :

```bash
git init
git add .
git commit -m "Initial commit - Kalo's Business"
git branch -M main
git remote add origin https://github.com/VOTRE_PSEUDO/kalos-business.git
git push -u origin main
```

### 4. Activer GitHub Pages
1. Dans votre dépôt, allez dans **Settings** → **Pages**
2. *Build and deployment* → **Source** : `Deploy from a branch`
3. **Branch** : `main` / `/ (root)`
4. Cliquez sur **Save**

Votre site sera disponible sur :

```
https://VOTRE_PSEUDO.github.io/kalos-business/
```

L'administration sera accessible à :

```
https://VOTRE_PSEUDO.github.io/kalos-business/admin.html
```

>ATTENTION : GitHub Pages sert des fichiers statiques. Les vrais paiements et une base de données nécessitent un backend (voir `server/`) ou une plateforme comme Render, Vercel ou Railway.

---

## 🎨 Personnalisation

- **Nom, devise, textes, coordonnées** : Administration → Paramètres, ou directement depuis le tableau de bord (« Coordonnées de la boutique »)
- **Ajouter un article avec photo** : Administration → **Actions rapides → Ajouter un article** (ou menu **Produits → + Ajouter un article**). Dans la fenêtre, cliquez sur **📷 Choisir une photo** pour téléverser une image depuis votre PC, ou collez une URL, ou choisissez une illustration. Renseignez ensuite nom, catégorie, prix en FC, stock, couleurs, tailles et description, puis **Ajouter l'article**.
- **Couleurs** : variables CSS en haut de `assets/css/style.css` (`--gold`, `--ink`, `--cream`, etc.)
- **Paiement réel** : suivez le guide dans [`server/README.md`](server/README.md)

---

## 🔒 Note importante

Cette version est une **démonstration**. L'authentification et les données sont côté navigateur : ne l'utilisez pas en production avec de vraies données clients. Pour un site réel, prévoyez :

- une base de données (PostgreSQL, MongoDB, etc.) ;
- une authentification sécurisée (JWT, sessions serveur, mots de passe hachés) ;
- Stripe Checkout + webhooks côté serveur ;
- HTTPS et validation des données côté serveur.

---

## 📄 Licence

Projet réalisé pour la présentation de **Kalo's Business**. Utilisation libre pour démonstration.
