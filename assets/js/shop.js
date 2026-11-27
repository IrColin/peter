/* Kalo's Business - boutique (application monopage) */
(function () {
  'use strict';

  var K = window.KALOS;
  var ART = window.KALOS_ART;
  var app = document.getElementById('app');
  var toastStack = document.getElementById('toastStack');

  var state = {
    category: 'Tous',
    search: '',
    sort: 'featured',
    detailId: null,
    detailColor: null,
    detailSize: null,
    detailQty: 1,
    payMethod: 'card',
    authTab: 'login',
    chatOpen: false
  };

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function toast(message) {
    var node = document.createElement('div');
    node.className = 'toast';
    node.textContent = message;
    toastStack.appendChild(node);
    setTimeout(function () { node.remove(); }, 3200);
  }

  function picture(product) {
    if (product.image && /^(https?:|data:)/.test(product.image)) return product.image;
    return ART.image(product.art, product.name);
  }

  function routeParts() {
    return location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  }

  function go(path) {
    location.hash = '#/' + path;
    window.scrollTo({ top: 0, behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' });
  }

  function cartKey(id, size, color) { return id + '|' + (size || '') + '|' + (color || ''); }

  function cartCount() {
    return K.cart().reduce(function (sum, line) { return sum + line.qty; }, 0);
  }

  function totals(lines) {
    var subtotal = lines.reduce(function (sum, line) {
      var p = line.product || K.products().find(function (item) { return item.id === line.id; });
      return sum + (p ? p.price * line.qty : 0);
    }, 0);
    var shipping = subtotal === 0 || subtotal >= 150 ? 0 : 9.9;
    return { subtotal: subtotal, shipping: shipping, total: subtotal + shipping };
  }

  function addToCart(id, size, color, qty) {
    var product = K.products().find(function (p) { return p.id === id; });
    if (!product) return;
    if (qty > product.stock) { toast('Stock insuffisant pour ce produit.'); return; }
    var cart = K.cart();
    var key = cartKey(id, size, color);
    var line = cart.find(function (item) { return item.key === key; });
    if (line) line.qty += qty;
    else cart.push({ key: key, id: id, qty: qty, size: size || '', color: color || '' });
    K.saveCart(cart);
    updateHeader();
    toast(product.name + ' ajouté au panier');
  }

  function updateHeader() {
    document.getElementById('cartCount').textContent = cartCount();
    var s = K.settings();
    document.getElementById('brandName').textContent = s.storeName;
    document.getElementById('footerBrand').textContent = s.storeName;
    document.getElementById('footerEmail').textContent = s.email;
    document.getElementById('footerEmail').href = 'mailto:' + s.email;
    document.getElementById('footerPhone').textContent = s.phone;
    document.getElementById('footerPhone').href = 'tel:' + s.phone.replace(/\s/g, '');
    document.getElementById('footerAddress').textContent = s.address;
    document.getElementById('year').textContent = new Date().getFullYear();
    document.title = s.storeName + ' — Boutique en ligne';
  }

  /* --------------------------- Fragments --------------------------- */

  function productCard(product) {
    var favs = K.wishlist();
    var isFav = favs.indexOf(product.id) !== -1;
    return '' +
      '<article class="product-card">' +
        '<div class="product-media">' +
          (product.badge ? '<span class="product-badge">' + esc(product.badge) + '</span>' : '') +
          '<button class="product-fav' + (isFav ? ' active' : '') + '" data-action="toggle-fav" data-id="' + esc(product.id) + '" title="Ajouter aux favoris">' + (isFav ? '♥' : '♡') + '</button>' +
          '<a href="#/produit/' + esc(product.id) + '"><img src="' + esc(picture(product)) + '" alt="' + esc(product.name) + '" loading="lazy"></a>' +
        '</div>' +
        '<div class="product-body">' +
          '<span class="product-cat">' + esc(product.category) + '</span>' +
          '<a href="#/produit/' + esc(product.id) + '"><h3 class="product-name">' + esc(product.name) + '</h3></a>' +
          '<p class="product-desc">' + esc(product.description) + '</p>' +
          '<div class="product-bottom">' +
            '<div><div class="price">' + K.formatPrice(product.price) + (product.oldPrice ? '<old>' + K.formatPrice(product.oldPrice) + '</old>' : '') + '</div>' +
            '<span class="rating">★ ' + esc(product.rating || 4.8) + ' · ' + (product.stock > 0 ? product.stock + ' en stock' : '<span class="stock-low">Épuisé</span>') + '</span></div>' +
            '<button class="quick-add" data-action="add-cart" data-id="' + esc(product.id) + '" title="Ajouter au panier"' + (product.stock <= 0 ? ' disabled' : '') + '>+</button>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function productGrid(list) {
    if (!list.length) return '<div class="empty"><span>🔎</span><h3>Aucun produit trouvé</h3><p>Essayez une autre recherche ou une autre catégorie.</p></div>';
    return '<div class="product-grid">' + list.map(productCard).join('') + '</div>';
  }

  function summaryBox(lines) {
    var t = totals(lines);
    return '' +
      '<div class="summary">' +
        '<h3>Récapitulatif</h3>' +
        '<div class="summary-row"><span>Sous-total</span><b>' + K.formatPrice(t.subtotal) + '</b></div>' +
        '<div class="summary-row"><span>Livraison</span><b>' + (t.shipping ? K.formatPrice(t.shipping) : 'Offerte') + '</b></div>' +
        '<div class="summary-row total"><span>Total</span><span>' + K.formatPrice(t.total) + '</span></div>' +
        '<p class="muted" style="font-size:12px;margin:14px 0">Livraison offerte dès ' + K.formatPrice(150) + ' d\'achat.</p>' +
      '</div>';
  }

  function orderStatus(status) {
    var slug = String(status || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-');
    return '<span class="status ' + esc(slug) + '">' + esc(status) + '</span>';
  }

  /* ----------------------------- Vues ----------------------------- */

  function homeView() {
    var products = K.products();
    var s = K.settings();
    var featured = products.filter(function (p) { return p.featured; }).slice(0, 8);
    if (!featured.length) featured = products.slice(0, 8);
    var heroProduct = products.find(function (p) { return p.id === 'p6'; }) || products[0];
    var categories = [];
    products.forEach(function (p) { if (categories.indexOf(p.category) === -1) categories.push(p.category); });
    var catArt = { 'Mode': 'sneaker', 'Accessoires': 'bag', 'Électronique': 'headphones', 'Maison': 'lamp', 'Beauté': 'perfume' };

    return '' +
    '<section class="hero"><div class="container hero-inner"><div>' +
      '<span class="eyebrow">Bienvenue chez ' + esc(s.storeName) + '</span>' +
      '<h1>' + esc(s.heroTitle).replace('quotidien', '<em>quotidien</em>') + '</h1>' +
      '<p class="hero-lead">' + esc(s.heroSubtitle) + '</p>' +
      '<div class="hero-actions"><a href="#/boutique" class="btn btn-gold">Découvrir la collection →</a><a href="#/a-propos" class="btn btn-outline-light">Notre histoire</a></div>' +
      '<div class="hero-stats"><div><strong>10k+</strong><span>Clients satisfaits</span></div><div><strong>500+</strong><span>Produits sélectionnés</span></div><div><strong>24h</strong><span>Expédition rapide</span></div></div>' +
    '</div><div class="hero-visual">' +
      (heroProduct ? '<img class="hero-img" src="' + esc(picture(heroProduct)) + '" alt="Produit vedette">' : '') +
      '<div class="float-card one"><span style="font-size:24px">✨</span><div><b>Qualité premium</b><small>Sélection vérifiée</small></div></div>' +
      '<div class="float-card two"><span style="font-size:24px">🚚</span><div><b>Livraison offerte</b><small>Dès ' + K.formatPrice(150) + ' d\'achat</small></div></div>' +
    '</div></div></section>' +

    '<section class="section"><div class="container"><div class="section-head"><div><span class="eyebrow">Explorer</span><h2>Nos catégories</h2><p>Trouvez la pièce parfaite parmi nos univers favoris.</p></div><a href="#/boutique" class="btn btn-outline btn-sm">Voir tout →</a></div>' +
      '<div class="category-grid">' + categories.slice(0, 5).map(function (cat) {
        return '<a class="category-card" href="#/categorie/' + encodeURIComponent(cat) + '"><img src="' + esc(ART.image(catArt[cat] || 'default', cat)) + '" alt="' + esc(cat) + '" loading="lazy"><div><strong>' + esc(cat) + '</strong><span>' + products.filter(function (p) { return p.category === cat; }).length + ' produits</span></div></a>';
      }).join('') + '</div>' +
    '</div></section>' +

    '<section class="section section-cream"><div class="container"><div class="section-head"><div><span class="eyebrow">Sélection</span><h2>Coup de cœur de la boutique</h2><p>Nos pièces préférées, choisies pour leur style et leur qualité.</p></div><a href="#/boutique" class="btn btn-outline btn-sm">Tous les produits →</a></div>' + productGrid(featured) + '</div></section>' +

    '<section class="section"><div class="container"><div class="promo"><div><span class="eyebrow" style="color:#f3dfb6">Offre spéciale</span><h2>La qualité n\'attend pas. La livraison non plus.</h2><p>Commandez dès maintenant et profitez de la livraison offerte sur toutes les commandes supérieures à ' + K.formatPrice(150) + '.</p><a href="#/boutique" class="btn btn-gold" style="margin-top:12px">J\'en profite →</a></div><div style="font-size:140px;opacity:.85">🎁</div></div></div></section>' +

    '<section class="section section-cream"><div class="container"><div class="section-head"><div><span class="eyebrow">Nouveautés</span><h2>Fraîchement arrivé</h2><p>Les dernières pièces ajoutées à la boutique.</p></div></div>' + productGrid(products.slice(-4).reverse()) + '</div></section>' +

    '<section class="section"><div class="container"><div class="section-head text-center" style="display:block"><span class="eyebrow">Pourquoi nous</span><h2>Une boutique qui vous ressemble</h2></div>' +
      '<div class="feature-grid">' +
        '<div class="feature"><div class="feature-icon">💎</div><h4>Qualité sélectionnée</h4><p>Chaque produit est choisi avec soin pour durer dans le temps.</p></div>' +
        '<div class="feature"><div class="feature-icon">🚚</div><h4>Livraison soignée</h4><p>Un emballage élégant et une expédition rapide partout.</p></div>' +
        '<div class="feature"><div class="feature-icon">🔒</div><h4>Paiement sécurisé</h4><p>Un checkout simple et transparent, avec plusieurs options.</p></div>' +
        '<div class="feature"><div class="feature-icon">💬</div><h4>À votre écoute</h4><p>Une question ? Notre équipe vous répond directement par chat.</p></div>' +
      '</div></div></section>' +

    '<section class="section section-dark"><div class="container"><div class="section-head"><div><span class="eyebrow">Avis clients</span><h2>Ils en parlent mieux que nous</h2></div></div>' +
      '<div class="review-grid">' +
        '<div class="review"><div class="stars">★★★★★</div><p>« Produits conformes, emballage superbe et livraison rapide. Je recommande à 100 %. »</p><div class="review-author"><div class="avatar">AM</div><div><b>Amina M.</b><small style="display:block;color:#888">Cliente vérifiée</small></div></div></div>' +
        '<div class="review"><div class="stars">★★★★★</div><p>« Le sac Milano est encore plus beau en vrai. Service client très réactif sur le chat. »</p><div class="review-author"><div class="avatar">JL</div><div><b>Jean L.</b><small style="display:block;color:#888">Cliente vérifié</small></div></div></div>' +
        '<div class="review"><div class="stars">★★★★★</div><p>« Une boutique claire, facile à utiliser, et des pièces vraiment originales. Bravo ! »</p><div class="review-author"><div class="avatar">SC</div><div><b>Sophie C.</b><small style="display:block;color:#888">Cliente vérifiée</small></div></div></div>' +
      '</div></div></section>' +

    '<section class="section"><div class="container newsletter"><div><h2>Restez dans la boucle</h2><p>Nouveautés, offres et conseils — directement dans votre boîte mail.</p></div>' +
      '<form class="newsletter-form" data-form="newsletter"><input type="email" name="email" placeholder="Votre adresse e-mail" required><button class="btn btn-dark" type="submit">S\'inscrire</button></form></div></section>';
  }

  function shopView(category) {
    var products = K.products();
    var categories = ['Tous'];
    products.forEach(function (p) { if (categories.indexOf(p.category) === -1) categories.push(p.category); });
    (K.settings().categories || []).forEach(function (c) { if (categories.indexOf(c) === -1) categories.push(c); });
    if (category && categories.indexOf(category) !== -1) state.category = category;
    else if (category) return '<section class="page-hero"><div class="container"><h1>Catégorie introuvable</h1></div></section>' + '<div class="container section"><a href="#/boutique" class="btn btn-dark">Retour à la boutique</a></div>';

    var list = products.filter(function (p) {
      var matchCat = state.category === 'Tous' || p.category === state.category;
      var q = state.search.trim().toLowerCase();
      var matchSearch = !q || (p.name + ' ' + p.category + ' ' + p.description).toLowerCase().indexOf(q) !== -1;
      return matchCat && matchSearch;
    });
    if (state.sort === 'price-asc') list.sort(function (a, b) { return a.price - b.price; });
    if (state.sort === 'price-desc') list.sort(function (a, b) { return b.price - a.price; });
    if (state.sort === 'name') list.sort(function (a, b) { return a.name.localeCompare(b.name); });

    return '' +
    '<section class="page-hero"><div class="container"><div class="breadcrumb"><a href="#/accueil">Accueil</a> / <a href="#/boutique">Boutique</a>' + (state.category !== 'Tous' ? ' / ' + esc(state.category) : '') + '</div>' +
      '<h1>' + (state.category === 'Tous' ? 'Toute la boutique' : esc(state.category)) + '</h1>' +
      '<p class="muted">' + list.length + ' produit' + (list.length > 1 ? 's' : '') + ' disponible' + (list.length > 1 ? 's' : '') + '</p></div></section>' +
    '<section class="section"><div class="container">' +
      '<div class="filter-bar"><div class="filter-chips">' + categories.map(function (cat) {
        var href = cat === 'Tous' ? '#/boutique' : '#/categorie/' + encodeURIComponent(cat);
        return '<a class="chip' + (state.category === cat ? ' active' : '') + '" href="' + href + '">' + esc(cat) + '</a>';
      }).join('') + '</div>' +
      '<div class="filter-search"><span>⌕</span><input id="shopSearch" type="search" placeholder="Rechercher un produit..." value="' + esc(state.search) + '"></div>' +
      '<select id="shopSort" style="width:auto;min-width:170px"><option value="featured"' + (state.sort === 'featured' ? ' selected' : '') + '>Suggestions</option><option value="price-asc"' + (state.sort === 'price-asc' ? ' selected' : '') + '>Prix croissant</option><option value="price-desc"' + (state.sort === 'price-desc' ? ' selected' : '') + '>Prix décroissant</option><option value="name"' + (state.sort === 'name' ? ' selected' : '') + '>Nom A-Z</option></select>' +
      '</div><div id="productGrid">' + productGrid(list) + '</div>' +
    '</div></section>';
  }

  function detailView(id) {
    var product = K.products().find(function (p) { return p.id === id; });
    if (!product) return '<div class="container section"><div class="empty"><span>🛍</span><h3>Produit introuvable</h3><a href="#/boutique" class="btn btn-dark">Retour à la boutique</a></div></div>';
    if (state.detailId !== id) {
      state.detailId = id;
      state.detailColor = (product.colors && product.colors[0]) || '';
      state.detailSize = (product.sizes && product.sizes[0]) || '';
      state.detailQty = 1;
    }
    var colors = product.colors || [];
    var sizes = product.sizes || ['Unique'];
    return '' +
    '<div class="container"><div class="breadcrumb" style="padding-top:26px"><a href="#/accueil">Accueil</a> / <a href="#/boutique">Boutique</a> / ' + esc(product.name) + '</div>' +
    '<div class="product-detail">' +
      '<div class="detail-image"><img src="' + esc(picture(product)) + '" alt="' + esc(product.name) + '"></div>' +
      '<div class="detail-info">' +
        '<span class="product-cat">' + esc(product.category) + '</span>' +
        '<h1>' + esc(product.name) + '</h1>' +
        '<div class="rating">★ ' + esc(product.rating || 4.8) + '/5 · ' + (product.stock > 0 ? product.stock + ' en stock' : 'Épuisé') + '</div>' +
        '<div class="detail-price">' + K.formatPrice(product.price) + (product.oldPrice ? '<old>' + K.formatPrice(product.oldPrice) + '</old>' : '') + '</div>' +
        '<p class="muted">' + esc(product.description) + '</p>' +
        (colors.length ? '<div class="option-label">Couleur</div><div class="option-list">' + colors.map(function (c) {
          return '<button class="option' + (state.detailColor === c ? ' active' : '') + '" data-action="pick-color" data-value="' + esc(c) + '" title="' + esc(c) + '"><span style="background:' + esc(c) + '"></span></button>';
        }).join('') + '</div>' : '') +
        '<div class="option-label">Taille / Format</div><div class="option-list">' + sizes.map(function (s) {
          return '<button class="option-size' + (state.detailSize === s ? ' active' : '') + '" data-action="pick-size" data-value="' + esc(s) + '">' + esc(s) + '</button>';
        }).join('') + '</div>' +
        '<div class="detail-actions"><div class="qty"><button data-action="detail-qty" data-delta="-1">−</button><span id="detailQty">' + state.detailQty + '</span><button data-action="detail-qty" data-delta="1">+</button></div>' +
          '<button class="btn btn-gold" data-action="add-detail" data-id="' + esc(product.id) + '"' + (product.stock <= 0 ? ' disabled' : '') + '>Ajouter au panier · ' + K.formatPrice(product.price * state.detailQty) + '</button>' +
          '<button class="btn btn-outline" data-action="toggle-fav" data-id="' + esc(product.id) + '">' + (K.wishlist().indexOf(product.id) !== -1 ? '♥ Enregistré' : '♡ Favori') + '</button>' +
        '</div>' +
        '<div class="tabs"><h4>Détails du produit</h4><p class="muted">' + esc(product.description) + '</p><p class="muted">Référence : ' + esc(product.id.toUpperCase()) + ' · Catégorie : ' + esc(product.category) + '</p></div>' +
      '</div>' +
    '</div></div>';
  }

  function cartView() {
    var cart = K.cart();
    if (!cart.length) return '<div class="container section"><div class="empty"><span>🛒</span><h3>Votre panier est vide</h3><p>Découvrez notre sélection et ajoutez vos coups de cœur.</p><a href="#/boutique" class="btn btn-dark" style="margin-top:16px">Explorer la boutique</a></div></div>';
    var lines = cart.map(function (line) {
      var p = K.products().find(function (item) { return item.id === line.id; });
      return Object.assign({}, line, { product: p });
    }).filter(function (line) { return line.product; });
    return '' +
    '<section class="page-hero"><div class="container"><div class="breadcrumb"><a href="#/accueil">Accueil</a> / Panier</div><h1>Votre panier</h1><p class="muted">' + cartCount() + ' article' + (cartCount() > 1 ? 's' : '') + '</p></div></section>' +
    '<div class="container cart-layout"><div>' +
      '<div class="panel"><div class="panel-head"><h3>Articles</h3><a href="#/boutique" class="btn btn-link btn-sm">Continuer mes achats →</a></div>' +
      lines.map(function (line) {
        return '<div class="cart-item"><a href="#/produit/' + esc(line.id) + '"><img src="' + esc(picture(line.product)) + '" alt="' + esc(line.product.name) + '"></a>' +
          '<div><h4>' + esc(line.product.name) + '</h4><div class="meta">' + [line.size, line.color].filter(Boolean).join(' · ') + '</div>' +
          '<div style="margin-top:8px">' + K.formatPrice(line.product.price) + '</div></div>' +
          '<div style="text-align:right"><div class="line-total">' + K.formatPrice(line.product.price * line.qty) + '</div>' +
          '<div class="qty" style="margin:8px 0 6px"><button data-action="cart-qty" data-key="' + esc(line.key) + '" data-delta="-1">−</button><span>' + line.qty + '</span><button data-action="cart-qty" data-key="' + esc(line.key) + '" data-delta="1">+</button></div>' +
          '<button class="remove-btn" data-action="remove-cart" data-key="' + esc(line.key) + '">Supprimer</button></div></div>';
      }).join('') + '</div></div>' +
      '<div>' + summaryBox(lines) + '<a href="#/checkout" class="btn btn-gold btn-block" style="margin-top:16px">Passer commande →</a>' +
      '<p class="text-center muted" style="font-size:11px;margin-top:12px">Paiement simulé en mode démo</p></div></div>';
  }

  function checkoutView() {
    var cart = K.cart();
    if (!cart.length) return '<div class="container section"><div class="empty"><span>🛒</span><h3>Votre panier est vide</h3><a href="#/boutique" class="btn btn-dark" style="margin-top:16px">Voir la boutique</a></div></div>';
    var session = K.session();
    var lines = cart.map(function (line) {
      var p = K.products().find(function (item) { return item.id === line.id; });
      return { product: p, qty: line.qty, size: line.size, color: line.color };
    }).filter(function (l) { return l.product; });
    var t = totals(lines);

    return '' +
    '<section class="page-hero"><div class="container"><div class="breadcrumb"><a href="#/accueil">Accueil</a> / <a href="#/panier">Panier</a> / Commande</div><h1>Finaliser ma commande</h1></div></section>' +
    '<div class="container checkout-layout"><form data-form="checkout">' +
      '<div class="demo-notice">⚠️ <b>Mode démonstration</b> : aucun paiement réel n\'est effectué et aucune donnée bancaire n\'est enregistrée. Un code serveur Stripe est fourni dans le dossier <code>server/</code> pour une mise en production.</div>' +
      '<div class="checkout-card"><h3>Coordonnées</h3><div class="form-row">' +
        '<div class="field"><label>Nom complet *</label><input name="name" required value="' + esc(session ? session.name : '') + '"></div>' +
        '<div class="field"><label>E-mail *</label><input type="email" name="email" required value="' + esc(session ? session.email : '') + '"></div>' +
      '</div><div class="form-row">' +
        '<div class="field"><label>Téléphone *</label><input name="phone" required placeholder="06 00 00 00 00"></div>' +
        '<div class="field"><label>Pays</label><input name="country" value="France"></div>' +
      '</div></div>' +
      '<div class="checkout-card"><h3>Livraison</h3>' +
        '<div class="field"><label>Adresse *</label><input name="address" required placeholder="Numéro et rue"></div>' +
        '<div class="form-row"><div class="field"><label>Ville *</label><input name="city" required></div>' +
        '<div class="field"><label>Code postal *</label><input name="zip" required></div></div>' +
        '<div class="field"><label>Note pour le livreur (facultatif)</label><textarea name="notes" rows="2"></textarea></div>' +
      '</div>' +
      '<div class="checkout-card"><h3>Moyen de paiement</h3><div class="pay-methods">' +
        '<label class="pay-method' + (state.payMethod === 'card' ? ' active' : '') + '"><input type="radio" name="pay" value="card"' + (state.payMethod === 'card' ? ' checked' : '') + '><b>💳 Carte bancaire</b><span class="muted" style="font-size:12px;margin-left:auto">Simulé</span></label>' +
        '<div id="pay-card"' + (state.payMethod === 'card' ? '' : ' hidden') + '><div class="form-row"><div class="field"><label>Numéro de carte</label><input name="card" placeholder="4242 4242 4242 4242" inputmode="numeric"></div><div class="field"><label>Expiration</label><input name="expiry" placeholder="MM/AA"></div></div><div class="field"><label>Cryptogramme</label><input name="cvv" placeholder="123" inputmode="numeric"></div></div>' +
        '<label class="pay-method' + (state.payMethod === 'mobile' ? ' active' : '') + '"><input type="radio" name="pay" value="mobile"' + (state.payMethod === 'mobile' ? ' checked' : '') + '><b>📱 Mobile Money</b><span class="muted" style="font-size:12px;margin-left:auto">Simulé</span></label>' +
        '<div id="pay-mobile"' + (state.payMethod === 'mobile' ? '' : ' hidden') + '><div class="field"><label>Numéro de téléphone</label><input name="mobilePhone" placeholder="06 00 00 00 00"></div></div>' +
        '<label class="pay-method' + (state.payMethod === 'paypal' ? ' active' : '') + '"><input type="radio" name="pay" value="paypal"' + (state.payMethod === 'paypal' ? ' checked' : '') + '><b>🅿️ PayPal</b><span class="muted" style="font-size:12px;margin-left:auto">Simulé</span></label>' +
        '<div id="pay-paypal"' + (state.payMethod === 'paypal' ? '' : ' hidden') + '><div class="field"><label>E-mail PayPal</label><input type="email" name="paypalEmail" placeholder="vous@exemple.com"></div></div>' +
      '</div></div>' +
      '<button type="submit" class="btn btn-gold btn-block" style="padding:16px">Payer ' + K.formatPrice(t.total) + ' (démo) →</button>' +
      '<p class="text-center muted" style="font-size:11px;margin-top:12px">En validant, vous acceptez les conditions générales de vente de la boutique.</p>' +
    '</form><div>' + summaryBox(lines) +
      '<div class="panel" style="margin-top:16px"><h3 style="font-size:18px">Votre commande</h3>' + lines.map(function (l) {
        return '<div style="display:flex;justify-content:space-between;font-size:13px;padding:6px 0"><span>' + esc(l.product.name) + ' × ' + l.qty + '</span><b>' + K.formatPrice(l.product.price * l.qty) + '</b></div>';
      }).join('') + '</div></div></div>';
  }

  function confirmationView(id) {
    var order = K.orders().find(function (o) { return o.id === id; });
    if (!order) return '<div class="container section"><div class="empty"><span>📦</span><h3>Commande introuvable</h3><a href="#/compte" class="btn btn-dark">Voir mes commandes</a></div></div>';
    return '<div class="container confirmation"><div class="confirm-icon">✓</div><span class="eyebrow">Commande confirmée</span><h1 style="font-size:40px">Merci ' + esc(order.customer.name.split(' ')[0]) + ' !</h1>' +
      '<p class="muted">Votre commande <b>' + esc(order.id) + '</b> a bien été enregistrée. Un récapitulatif vous sera envoyé à ' + esc(order.customer.email) + '.</p>' +
      '<div class="order-card" style="text-align:left;margin-top:30px"><div class="order-head"><div><b>Numéro :</b> ' + esc(order.id) + '<br><b>Date :</b> ' + K.formatDate(order.date, true) + '</div>' + orderStatus(order.status) + '</div>' +
      order.items.map(function (item) { return '<div style="display:flex;justify-content:space-between;font-size:13px;padding:4px 0"><span>' + esc(item.name) + ' × ' + item.qty + '</span><span>' + K.formatPrice(item.price * item.qty) + '</span></div>'; }).join('') +
      '<div class="summary-row total"><span>Total payé</span><span>' + K.formatPrice(order.total) + '</span></div>' +
      '<div style="margin-top:12px;font-size:12px;color:var(--muted)">Paiement : ' + esc(order.payment.label) + ' · Livraison à ' + esc(order.customer.city) + '</div></div>' +
      '<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:24px"><a href="#/boutique" class="btn btn-dark">Continuer mes achats</a><a href="#/compte" class="btn btn-outline">Mes commandes</a></div>' +
      '<p style="font-size:11px;color:var(--muted);margin-top:24px">Ceci est une commande de démonstration : aucun paiement réel n\'a été effectué.</p></div>';
  }

  function accountView() {
    var user = K.session();
    if (!user) return authView();
    var orders = K.orders().filter(function (o) { return o.customer.email.toLowerCase() === user.email.toLowerCase(); });
    var favs = K.wishlist().map(function (id) { return K.products().find(function (p) { return p.id === id; }); }).filter(Boolean);
    return '' +
    '<section class="page-hero"><div class="container"><div class="breadcrumb"><a href="#/accueil">Accueil</a> / Mon compte</div><h1>Bonjour ' + esc(user.name.split(' ')[0]) + '</h1><p class="muted">' + esc(user.email) + (user.role === 'admin' ? ' · Administrateur' : '') + '</p></div></section>' +
    '<div class="container section"><div class="panel"><div class="panel-head"><h3>Mes commandes</h3>' + (user.role === 'admin' ? '<a href="admin.html" class="btn btn-dark btn-sm">Administration →</a>' : '') + '</div>' +
      (orders.length ? orders.map(function (o) {
        return '<div class="order-card"><div class="order-head"><div><b>' + esc(o.id) + '</b><br><small class="muted">' + K.formatDate(o.date, true) + ' · ' + o.items.length + ' article(s)</small></div><div>' + orderStatus(o.status) + '<b style="margin-left:14px">' + K.formatPrice(o.total) + '</b></div></div></div>';
      }).join('') : '<div class="empty"><span>📦</span><p>Aucune commande pour le moment.</p><a href="#/boutique" class="btn btn-dark btn-sm">Découvrir la boutique</a></div>') +
    '</div><div class="panel"><div class="panel-head"><h3>Mes favoris (' + favs.length + ')</h3></div>' + (favs.length ? productGrid(favs) : '<p class="muted">Aucun favori enregistré. Cliquez sur ♡ sur un produit pour l\'ajouter ici.</p>') + '</div>' +
    '<button class="btn btn-outline" data-action="logout">Se déconnecter</button></div>';
  }

  function authView() {
    return '<div class="container"><div class="auth-wrap"><div class="auth-card">' +
      '<span class="eyebrow">Espace client</span><h1>' + (state.authTab === 'login' ? 'Connexion' : 'Créer un compte') + '</h1>' +
      '<p class="muted">' + (state.authTab === 'login' ? 'Retrouvez vos commandes et vos favoris.' : 'Rejoignez la communauté Kalo\'s Business.') + '</p>' +
      '<div class="filter-chips" style="margin-bottom:20px"><button class="chip' + (state.authTab === 'login' ? ' active' : '') + '" data-action="auth-tab" data-tab="login">Connexion</button><button class="chip' + (state.authTab === 'register' ? ' active' : '') + '" data-action="auth-tab" data-tab="register">Inscription</button></div>' +
      '<form data-form="' + (state.authTab === 'login' ? 'login' : 'register') + '">' +
        (state.authTab === 'register' ? '<div class="field"><label>Nom complet</label><input name="name" required></div>' : '') +
        '<div class="field"><label>E-mail</label><input type="email" name="email" required></div>' +
        '<div class="field"><label>Mot de passe</label><input type="password" name="password" required minlength="4"></div>' +
        '<button class="btn btn-dark btn-block" type="submit">' + (state.authTab === 'login' ? 'Se connecter' : 'Créer mon compte') + '</button>' +
      '</form>' +
      '<div class="demo-credentials"><b>Compte client démo :</b> client@kalos.com / client123<br><b>Admin :</b> admin@kalos.com / admin123 (depuis admin.html)<br>Les données sont stockées dans votre navigateur.</div>' +
    '</div></div></div>';
  }

  function contactView() {
    var s = K.settings();
    return '<section class="page-hero"><div class="container"><div class="breadcrumb"><a href="#/accueil">Accueil</a> / Contact</div><h1>Parlons ensemble</h1><p class="muted">Une question, une suggestion ? Écrivez-nous, nous répondons rapidement.</p></div></section>' +
    '<div class="container section"><div class="checkout-layout" style="padding:0"><div class="checkout-card">' +
      '<form data-form="contact"><div class="form-row"><div class="field"><label>Votre nom</label><input name="name" required></div><div class="field"><label>E-mail</label><input type="email" name="email" required></div></div>' +
      '<div class="field"><label>Sujet</label><input name="subject" required placeholder="Objet de votre message"></div>' +
      '<div class="field"><label>Message</label><textarea name="message" required rows="6" placeholder="Écrivez votre message ici..."></textarea></div>' +
      '<button class="btn btn-gold" type="submit">Envoyer le message →</button></form></div>' +
      '<div class="checkout-card"><h3>Nos coordonnées</h3><p>📧 ' + esc(s.email) + '</p><p>📞 ' + esc(s.phone) + '</p><p>📍 ' + esc(s.address) + '</p>' +
      (s.whatsapp ? '<p>💬 <a href="https://wa.me/' + esc(s.whatsapp.replace(/\D/g, '')) + '" target="_blank" rel="noopener">Discuter sur WhatsApp</a></p>' : '') +
      '<p class="muted" style="font-size:12px">Vous pouvez aussi utiliser le chat en bas à droite pour une réponse immédiate.</p></div></div></div>';
  }

  function aboutView() {
    return '<section class="page-hero"><div class="container"><div class="breadcrumb"><a href="#/accueil">Accueil</a> / À propos</div><h1>Notre histoire</h1></div></section>' +
    '<div class="container section"><div style="display:grid;grid-template-columns:1fr 1fr;gap:50px;align-items:center">' +
      '<div><span class="eyebrow">La boutique</span><h2>Bien plus qu\'une boutique en ligne</h2><p class="muted">Kalo\'s Business est né d\'une envie simple : proposer des objets beaux, utiles et accessibles. Nous sélectionnons chaque pièce comme si c\'était pour nous-mêmes.</p><p class="muted">Notre équipe accompagne chaque commande avec attention, du choix du produit jusqu\'à la livraison. Et si vous avez une question, notre chat est toujours là.</p><a href="#/boutique" class="btn btn-dark">Découvrir la collection →</a></div>' +
      '<img src="' + esc(ART.image('bag', 'Kalos')) + '" alt="Notre boutique" style="border-radius:24px;width:100%">' +
    '</div><div class="feature-grid" style="margin-top:60px">' +
      '<div class="feature"><div class="feature-icon">🎯</div><h4>Sélection exigeante</h4><p>Des produits testés et approuvés par notre équipe.</p></div>' +
      '<div class="feature"><div class="feature-icon">🤝</div><h4>Service humain</h4><p>Un vrai échange, jamais un robot derrière le chat.</p></div>' +
      '<div class="feature"><div class="feature-icon">🌱</div><h4>Emballage soigné</h4><p>Un plaisir à ouvrir, et une attention portée aux détails.</p></div>' +
      '<div class="feature"><div class="feature-icon">🔁</div><h4>Retour facile</h4><p>Un produit ne vous plaît pas ? Nous trouvons une solution.</p></div>' +
    '</div></div>';
  }

  function wishlistView() {
    var list = K.wishlist().map(function (id) { return K.products().find(function (p) { return p.id === id; }); }).filter(Boolean);
    return '<section class="page-hero"><div class="container"><h1>Mes favoris</h1><p class="muted">' + list.length + ' produit' + (list.length > 1 ? 's' : '') + ' enregistré' + (list.length > 1 ? 's' : '') + '</p></div></section>' +
      '<section class="section"><div class="container">' + (list.length ? productGrid(list) : '<div class="empty"><span>♡</span><h3>Aucun favori</h3><a href="#/boutique" class="btn btn-dark">Explorer la boutique</a></div>') + '</div></section>';
  }

  /* ---------------------------- Chat ---------------------------- */

  function conversationId() {
    var user = K.session();
    if (user) return 'user_' + user.id;
    var guest = null;
    try { guest = localStorage.getItem('kalos_guest_id'); } catch (e) {}
    if (!guest) {
      guest = 'guest_' + Math.random().toString(36).slice(2, 10);
      try { localStorage.setItem('kalos_guest_id', guest); } catch (e) {}
    }
    return guest;
  }

  function chatMessages() {
    var conv = conversationId();
    return K.messages().filter(function (m) { return m.conversationId === conv; })
      .sort(function (a, b) { return new Date(a.date) - new Date(b.date); });
  }

  function renderChat() {
    var root = document.getElementById('chatRoot');
    if (!state.chatOpen) { root.innerHTML = ''; return; }
    var messages = chatMessages();
    root.innerHTML = '<div class="chat-panel"><div class="chat-head"><div><b>' + esc(K.settings().storeName) + '</b><small>En ligne · réponse rapide</small></div><button class="chat-close" data-action="chat-close" aria-label="Fermer">×</button></div>' +
      '<div class="chat-body" id="chatBody">' +
        (messages.length ? messages.map(function (m) {
          return '<div class="bubble ' + (m.author === 'admin' ? 'admin' : 'client') + '">' + esc(m.text) + '<small>' + esc(K.formatDate(m.date, true)) + '</small></div>';
        }).join('') : '<div class="bubble admin">Bonjour 👋 Comment pouvons-nous vous aider aujourd\'hui ?</div>') +
      '</div><form class="chat-form" data-form="chat"><input name="message" placeholder="Écrivez votre message..." autocomplete="off" required><button class="btn btn-gold btn-sm" type="submit">Envoyer</button></form></div>';
    var body = document.getElementById('chatBody');
    if (body) body.scrollTop = body.scrollHeight;
  }

  function openChat() {
    var conv = conversationId();
    var existing = K.messages().filter(function (m) { return m.conversationId === conv; });
    if (!existing.length) {
      K.addMessage({ conversationId: conv, author: 'admin', name: K.settings().storeName, text: 'Bonjour 👋 Comment pouvons-nous vous aider aujourd\'hui ?', read: true });
    }
    state.chatOpen = true;
    renderChat();
  }

  /* ------------------------- Rendu global ------------------------- */

  function render() {
    updateHeader();
    var parts = routeParts();
    var view = parts[0] || 'accueil';
    var html;
    if (view === 'accueil') html = homeView();
    else if (view === 'boutique') { state.category = 'Tous'; html = shopView(); }
    else if (view === 'categorie') html = shopView(decodeURIComponent(parts[1] || ''));
    else if (view === 'produit') html = detailView(parts[1]);
    else if (view === 'panier') html = cartView();
    else if (view === 'checkout') html = checkoutView();
    else if (view === 'confirmation') html = confirmationView(parts[1]);
    else if (view === 'compte') html = accountView();
    else if (view === 'commandes') html = K.session() ? accountView() : authView();
    else if (view === 'favoris') html = wishlistView();
    else if (view === 'contact') html = contactView();
    else if (view === 'a-propos') html = aboutView();
    else html = homeView();

    app.innerHTML = html;
    document.querySelectorAll('.main-nav a').forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('data-nav') === view || (view === 'categorie' && link.getAttribute('data-nav') === 'categorie'));
    });
    document.getElementById('mainNav').classList.remove('open');
    renderChat();
  }

  /* -------------------------- Événements -------------------------- */

  document.addEventListener('click', function (event) {
    var target = event.target.closest('[data-action]');
    if (!target) return;
    var action = target.getAttribute('data-action');
    var id = target.getAttribute('data-id');
    var key = target.getAttribute('data-key');
    var value = target.getAttribute('data-value');
    var delta = parseInt(target.getAttribute('data-delta'), 10) || 0;

    if (action === 'add-cart') { addToCart(id, '', '', 1); }
    else if (action === 'toggle-fav') {
      var favs = K.wishlist();
      var index = favs.indexOf(id);
      if (index === -1) { favs.push(id); toast('Ajouté aux favoris'); }
      else { favs.splice(index, 1); toast('Retiré des favoris'); }
      K.saveWishlist(favs);
      render();
    }
    else if (action === 'pick-color') { state.detailColor = value; render(); }
    else if (action === 'pick-size') { state.detailSize = value; render(); }
    else if (action === 'detail-qty') {
      state.detailQty = Math.max(1, Math.min(20, state.detailQty + delta));
      var qtyNode = document.getElementById('detailQty');
      if (qtyNode) qtyNode.textContent = state.detailQty;
      var priceNode = target.parentNode.parentNode.querySelector('[data-action="add-detail"]');
      if (priceNode && state.detailId) {
        var p = K.products().find(function (x) { return x.id === state.detailId; });
        if (p) priceNode.textContent = 'Ajouter au panier · ' + K.formatPrice(p.price * state.detailQty);
      }
    }
    else if (action === 'add-detail') { addToCart(id, state.detailSize, state.detailColor, state.detailQty); }
    else if (action === 'cart-qty') {
      var cart = K.cart();
      var line = cart.find(function (item) { return item.key === key; });
      if (line) {
        line.qty += delta;
        if (line.qty <= 0) cart = cart.filter(function (item) { return item.key !== key; });
        K.saveCart(cart);
        updateHeader();
        render();
      }
    }
    else if (action === 'remove-cart') {
      K.saveCart(K.cart().filter(function (item) { return item.key !== key; }));
      updateHeader();
      render();
      toast('Article retiré du panier');
    }
    else if (action === 'auth-tab') { state.authTab = target.getAttribute('data-tab'); render(); }
    else if (action === 'logout') {
      K.clearSession();
      toast('Vous êtes déconnecté');
      go('accueil');
      render();
    }
    else if (action === 'chat-close') { state.chatOpen = false; renderChat(); }
  });

  document.addEventListener('change', function (event) {
    if (event.target.id === 'shopSort') { state.sort = event.target.value; render(); }
    if (event.target.name === 'pay' && event.target.form && event.target.form.getAttribute('data-form') === 'checkout') {
      state.payMethod = event.target.value;
      document.querySelectorAll('.pay-method').forEach(function (label) {
        label.classList.toggle('active', label.querySelector('input').checked);
      });
      ['card', 'mobile', 'paypal'].forEach(function (method) {
        var box = document.getElementById('pay-' + method);
        if (box) box.hidden = method !== state.payMethod;
      });
    }
  });

  document.addEventListener('input', function (event) {
    if (event.target.id === 'shopSearch') {
      state.search = event.target.value;
      var products = K.products();
      var list = products.filter(function (p) {
        var matchCat = state.category === 'Tous' || p.category === state.category;
        var q = state.search.trim().toLowerCase();
        return matchCat && (!q || (p.name + ' ' + p.category + ' ' + p.description).toLowerCase().indexOf(q) !== -1);
      });
      if (state.sort === 'price-asc') list.sort(function (a, b) { return a.price - b.price; });
      if (state.sort === 'price-desc') list.sort(function (a, b) { return b.price - a.price; });
      var grid = document.getElementById('productGrid');
      if (grid) grid.innerHTML = productGrid(list);
    }
  });

  document.addEventListener('submit', function (event) {
    var form = event.target;
    var kind = form.getAttribute('data-form');
    if (!kind) return;
    event.preventDefault();
    var data = new FormData(form);

    if (kind === 'login') {
      var result = K.login(String(data.get('email')).trim(), String(data.get('password')));
      if (result.error) { toast(result.error); return; }
      toast('Bon retour ' + result.user.name.split(' ')[0] + ' !');
      go('compte');
      render();
    }
    else if (kind === 'register') {
      var reg = K.register(String(data.get('name')).trim(), String(data.get('email')).trim(), String(data.get('password')));
      if (reg.error) { toast(reg.error); return; }
      toast('Votre compte a été créé');
      go('compte');
      render();
    }
    else if (kind === 'newsletter') {
      toast('Merci ! Votre inscription est enregistrée (démo).');
      form.reset();
    }
    else if (kind === 'contact') {
      K.addMessage({
        conversationId: 'contact_' + Date.now(),
        author: 'client',
        name: String(data.get('name')),
        email: String(data.get('email')),
        text: '[' + String(data.get('subject')) + '] ' + String(data.get('message')),
        read: false
      });
      toast('Message envoyé ! Nous vous répondrons bientôt.');
      form.reset();
    }
    else if (kind === 'chat') {
      var text = String(data.get('message') || '').trim();
      if (!text) return;
      var user = K.session();
      K.addMessage({ conversationId: conversationId(), author: 'client', name: user ? user.name : 'Visiteur', email: user ? user.email : '', text: text, read: false });
      form.reset();
      renderChat();
    }
    else if (kind === 'checkout') {
      var cart = K.cart();
      if (!cart.length) { toast('Votre panier est vide'); return; }
      if (state.payMethod === 'card') {
        var card = String(data.get('card') || '').replace(/\s/g, '');
        if (card.length < 12) { toast('Veuillez saisir un numéro de carte valide.'); return; }
      }
      if (state.payMethod === 'mobile' && !String(data.get('mobilePhone') || '').trim()) { toast('Saisissez un numéro de téléphone.'); return; }
      if (state.payMethod === 'paypal' && !String(data.get('paypalEmail') || '').trim()) { toast('Saisissez votre e-mail PayPal.'); return; }

      var labels = { card: 'Carte bancaire (simulée)', mobile: 'Mobile Money (simulé)', paypal: 'PayPal (simulé)' };
      var last4 = state.payMethod === 'card' ? String(data.get('card') || '').replace(/\D/g, '').slice(-4) : '';
      var lines = cart.map(function (line) {
        var p = K.products().find(function (item) { return item.id === line.id; });
        return { id: line.id, name: p.name, price: p.price, qty: line.qty, size: line.size, color: line.color };
      });
      var t = totals(cart.map(function (line) {
        var p = K.products().find(function (item) { return item.id === line.id; });
        return { product: p, qty: line.qty };
      }));
      var order = {
        id: 'CMD-' + Date.now().toString(36).toUpperCase(),
        date: new Date().toISOString(),
        items: lines,
        subtotal: t.subtotal,
        shipping: t.shipping,
        total: t.total,
        status: 'Payée',
        customer: {
          name: String(data.get('name')),
          email: String(data.get('email')),
          phone: String(data.get('phone')),
          address: String(data.get('address')),
          city: String(data.get('city')),
          zip: String(data.get('zip')),
          country: String(data.get('country')),
          notes: String(data.get('notes') || '')
        },
        payment: { method: state.payMethod, label: labels[state.payMethod] + (last4 ? ' ••' + last4 : '') }
      };
      var orders = K.orders();
      orders.unshift(order);
      K.saveOrders(orders);

      // Décrémenter les stocks
      var products = K.products();
      lines.forEach(function (line) {
        var p = products.find(function (item) { return item.id === line.id; });
        if (p) p.stock = Math.max(0, p.stock - line.qty);
      });
      K.saveProducts(products);
      K.saveCart([]);
      updateHeader();
      go('confirmation/' + order.id);
      render();
    }
  });

  document.getElementById('menuToggle').addEventListener('click', function () {
    document.getElementById('mainNav').classList.toggle('open');
  });

  document.getElementById('chatFab').addEventListener('click', function () {
    if (state.chatOpen) { state.chatOpen = false; renderChat(); }
    else openChat();
  });

  window.addEventListener('hashchange', render);

  if (!location.hash) location.hash = '#/accueil';
  render();
})();
