/**
 * Kalo's Business - serveur de paiement Stripe (OPTIONNEL)
 *
 * La boutique publique fonctionne sans ce serveur : le checkout y est simulé.
 * Ce fichier montre comment brancher un vrai paiement Stripe plus tard.
 *
 * Démarrage :
 *   npm install
 *   cp .env.example .env   (puis renseignez vos clés)
 *   npm start
 */
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const Stripe = require('stripe');

const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_xxx');
const PORT = process.env.PORT || 4242;
const SITE_URL = process.env.PUBLIC_SITE_URL || 'http://localhost:5500';

// Stripe exige le corps brut pour vérifier la signature du webhook.
app.post('/api/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const signature = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    console.error('Signature du webhook invalide :', error.message);
    return res.status(400).send(`Webhook Error: ${error.message}`);
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object;
      // TODO: marquer la commande comme payée dans votre base de données,
      // décrémenter le stock et envoyer l'e-mail de confirmation.
      console.log('✅ Paiement reçu :', session.id, session.amount_total, session.currency);
      console.log('   Client :', session.customer_email || session.customer_details?.email);
      break;
    }
    case 'checkout.session.expired':
      console.log('⌛ Session expirée :', event.data.object.id);
      break;
    case 'payment_intent.payment_failed':
      console.log('❌ Paiement échoué :', event.data.object.id);
      break;
    default:
      console.log('Événement non géré :', event.type);
  }

  res.json({ received: true });
});

app.use(cors({ origin: SITE_URL.split(',') }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: "Kalo's Business payments", mode: process.env.STRIPE_SECRET_KEY?.startsWith('sk_live') ? 'live' : 'test' });
});

/**
 * Crée une session Stripe Checkout.
 * Body attendu : { items: [{ name, price, qty }], customerEmail?, currency? }
 */
app.post('/api/create-checkout-session', async (req, res) => {
  try {
    const items = req.body.items;
    const currency = (req.body.currency || 'eur').toLowerCase();

    if (!Array.isArray(items) || !items.length) {
      return res.status(400).json({ error: 'Le panier est vide.' });
    }

    // Devises Stripe sans décimales (montants déjà en unités entières).
    const zeroDecimal = new Set(['bif', 'clp', 'djf', 'gnf', 'jpy', 'kmf', 'krw', 'mga', 'pyg', 'rwf', 'ugx', 'vnd', 'vuv', 'xaf', 'xof', 'xpf']);
    const factor = zeroDecimal.has(currency) ? 1 : 100;

    const line_items = items.map((item) => {
      const amount = Number(item.price);
      const qty = Number(item.qty);
      if (!Number.isFinite(amount) || amount <= 0 || !Number.isInteger(qty) || qty <= 0) {
        throw new Error('Article invalide dans le panier.');
      }
      return {
        price_data: {
          currency,
          product_data: { name: String(item.name).slice(0, 100) },
          unit_amount: Math.round(amount * factor)
        },
        quantity: qty
      };
    });

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items,
      customer_email: req.body.customerEmail || undefined,
      success_url: `${SITE_URL}/index.html#/confirmation/stripe_{CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_URL}/index.html#/panier`,
      metadata: { source: 'kalos-business' }
    });

    res.json({ url: session.url, id: session.id });
  } catch (error) {
    console.error('Erreur Stripe :', error);
    res.status(500).json({ error: error.message || 'Impossible de créer la session de paiement.' });
  }
});

/**
 * Récupère le statut d'une session (utile pour la page de confirmation).
 */
app.get('/api/checkout-session/:id', async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(req.params.id);
    res.json({ id: session.id, status: session.status, payment_status: session.payment_status, amount_total: session.amount_total });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Serveur de paiement Kalo's Business sur http://localhost:${PORT}`);
});
