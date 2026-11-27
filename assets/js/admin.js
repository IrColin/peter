/* Kalo's Business - administration (super utilisateur) */
(function () {
  'use strict';

  var K = window.KALOS;
  var ART = window.KALOS_ART;
  var content = document.getElementById('adminContent');
  var modalRoot = document.getElementById('adminModalRoot');
  var toastStack = document.getElementById('toastStack');

  var state = {
    view: 'dashboard',
    productSearch: '',
    productCategory: 'Toutes',
    orderSearch: '',
    orderFilter: 'Toutes',
    paymentFilter: 'Tous',
    customerSearch: '',
    conv: null
  };

  var TITLES = {
    dashboard: 'Tableau de bord',
    products: 'Gestion des produits',
    orders: 'Gestion des commandes',
    payments: 'Paiements',
    customers: 'Clients',
    messages: 'Messagerie',
    categories: 'Catégories',
    reports: 'Rapports & ventes',
    settings: 'Paramètres de la boutique'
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

  function isAdmin() {
    var user = K.session();
    return user && user.role === 'admin';
  }

  function showApp() {
    document.getElementById('adminLogin').classList.add('hidden');
    document.getElementById('adminShell').classList.remove('hidden');
    var user = K.session();
    document.getElementById('adminUserName').textContent = user.name;
    render();
  }

  function showLogin() {
    document.getElementById('adminLogin').classList.remove('hidden');
    document.getElementById('adminShell').classList.add('hidden');
  }

  function conversations() {
    var map = {};
    K.messages().forEach(function (m) {
      var id = m.conversationId || 'contact';
      if (!map[id]) map[id] = [];
      map[id].push(m);
    });
    return Object.keys(map).map(function (id) {
      var list = map[id].sort(function (a, b) { return new Date(a.date) - new Date(b.date); });
      var last = list[list.length - 1];
      var client = list.filter(function (m) { return m.author === 'client'; })[0] || last;
      return {
        id: id,
        list: list,
        last: last,
        name: client.name || 'Visiteur',
        email: client.email || '',
        unread: list.filter(function (m) { return m.author === 'client' && !m.read; }).length
      };
    }).sort(function (a, b) { return new Date(b.last.date) - new Date(a.last.date); });
  }

  function markRead(id) {
    var messages = K.messages();
    var changed = false;
    messages.forEach(function (m) {
      if (m.conversationId === id && m.author === 'client' && !m.read) { m.read = true; changed = true; }
    });
    if (changed) K.saveMessages(messages);
  }

  function updateCounts() {
    document.getElementById('navOrders').textContent = K.orders().filter(function (o) { return o.status === 'En attente'; }).length;
    document.getElementById('navPayments').textContent = K.orders().filter(function (o) { return o.status !== 'Annulée'; }).length;
    document.getElementById('navMessages').textContent = K.messages().filter(function (m) { return m.author === 'client' && !m.read; }).length;
  }

  /* ----------------------------- Vues ----------------------------- */

  function dashboardView() {
    var products = K.products();
    var orders = K.orders();
    var messages = K.messages();
    var revenue = orders.filter(function (o) { return o.status !== 'Annulée'; }).reduce(function (s, o) { return s + o.total; }, 0);
    var lowStock = products.filter(function (p) { return p.stock <= 10; }).sort(function (a, b) { return a.stock - b.stock; });
    var convs = conversations();
    var settings = K.settings();

    return '' +
    '<div class="stat-grid">' +
      '<div class="stat-card"><span>Produits en catalogue</span><strong>' + products.length + '</strong><small>' + products.filter(function (p) { return p.featured; }).length + ' en vedette</small></div>' +
      '<div class="stat-card"><span>Commandes</span><strong>' + orders.length + '</strong><small>' + orders.filter(function (o) { return o.status === 'En attente'; }).length + ' en attente</small></div>' +
      '<div class="stat-card"><span>Chiffre d\'affaires</span><strong>' + K.formatPrice(revenue) + '</strong><small>Depuis le début (démo)</small></div>' +
      '<div class="stat-card"><span>Messages</span><strong>' + messages.length + '</strong><small style="color:#b98f2e">' + convs.filter(function (c) { return c.unread; }).length + ' conversation(s) non lue(s)</small></div>' +
    '</div>' +
    '<div class="panel quick-panel"><div class="panel-head"><div><h3>Actions rapides</h3><p>Tout ce qu\'il faut pour gérer la boutique en un clic.</p></div></div>' +
      '<div class="quick-grid">' +
        '<button class="quick-action" data-action="new-product"><span>➕</span><b>Ajouter un article</b><small>Photo, prix, stock, description</small></button>' +
        '<button class="quick-action" data-view="products"><span>📦</span><b>Mes produits</b><small>Modifier ou supprimer</small></button>' +
        '<button class="quick-action" data-view="orders"><span>🧾</span><b>Mes commandes</b><small>Suivre et expédier</small></button>' +
        '<button class="quick-action" data-view="payments"><span>💳</span><b>Paiements</b><small>Voir les encaissements</small></button>' +
        '<button class="quick-action" data-view="messages"><span>💬</span><b>Messages</b><small>Répondre aux clients</small></button>' +
        '<button class="quick-action" data-view="reports"><span>📈</span><b>Rapports</b><small>Ventes et statistiques</small></button>' +
      '</div>' +
    '</div>' +
    '<div class="panel"><div class="panel-head"><h3>Dernières commandes</h3><a href="#" data-view="orders" class="btn btn-link btn-sm">Tout voir →</a></div>' +
      (orders.length ? '<div class="table-wrap"><table><thead><tr><th>Numéro</th><th>Date</th><th>Client</th><th>Total</th><th>Statut</th></tr></thead><tbody>' +
      orders.slice(0, 6).map(function (o) {
        return '<tr><td><b>' + esc(o.id) + '</b></td><td>' + K.formatDate(o.date) + '</td><td>' + esc(o.customer.name) + '</td><td>' + K.formatPrice(o.total) + '</td><td>' + statusBadge(o.status) + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="empty"><span>🧾</span><p>Aucune commande pour le moment.</p></div>') +
    '</div>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:22px">' +
      '<div class="panel"><div class="panel-head"><h3>Stock faible</h3><a href="#" data-view="products" class="btn btn-link btn-sm">Gérer →</a></div>' +
        (lowStock.length ? lowStock.slice(0, 6).map(function (p) {
          return '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)"><img class="table-img" src="' + esc(picture(p)) + '" alt=""><div style="flex:1"><b style="font-size:13px">' + esc(p.name) + '</b><small style="display:block;color:var(--muted)">' + esc(p.category) + '</small></div><b style="color:var(--danger)">' + p.stock + '</b></div>';
        }).join('') : '<p class="muted">Tous les produits sont bien approvisionnés.</p>') +
      '</div>' +
      '<div class="panel"><div class="panel-head"><h3>Activité récente</h3><a href="#" data-view="messages" class="btn btn-link btn-sm">Ouvrir →</a></div>' +
        (convs.length ? convs.slice(0, 6).map(function (c) {
          return '<div class="conv-item" style="border:0;border-bottom:1px solid var(--line)"><b>' + esc(c.name) + (c.unread ? ' <span class="dot"></span>' : '') + '</b><span>' + esc(c.last.text.slice(0, 60)) + '</span></div>';
        }).join('') : '<p class="muted">Aucun message pour le moment.</p>') +
      '</div>' +
    '</div>' +
    '<div class="panel"><div class="panel-head"><div><h3>Coordonnées de la boutique</h3><p>Modifiez directement les informations affichées aux clients.</p></div><span class="muted" style="font-size:12px">Devise actuelle : ' + esc(settings.currency === 'CDF' ? 'FC (franc congolais)' : settings.currency) + '</span></div>' +
      '<form data-form="dashboard-contact" class="contact-grid">' +
        '<div class="field"><label>Nom de la boutique</label><input name="storeName" value="' + esc(settings.storeName) + '" required></div>' +
        '<div class="field"><label>E-mail de contact</label><input type="email" name="email" value="' + esc(settings.email) + '"></div>' +
        '<div class="field"><label>Téléphone</label><input name="phone" value="' + esc(settings.phone) + '"></div>' +
        '<div class="field"><label>WhatsApp (indicatif inclus)</label><input name="whatsapp" value="' + esc(settings.whatsapp) + '" placeholder="243810000000"></div>' +
        '<div class="field full"><label>Adresse physique</label><input name="address" value="' + esc(settings.address) + '"></div>' +
        '<div class="full" style="display:flex;justify-content:flex-end"><button class="btn btn-gold btn-sm" type="submit">Enregistrer les coordonnées</button></div>' +
      '</form>' +
    '</div>';
  }

  function statusBadge(status) {
    var slug = String(status || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-');
    return '<span class="status ' + esc(slug) + '">' + esc(status) + '</span>';
  }

  function paymentState(order) {
    if (order.status === 'Annulée') return { label: 'Remboursé', slug: 'annulee' };
    if (order.status === 'En attente') return { label: 'En attente', slug: 'en-attente' };
    return { label: 'Encaissé', slug: 'payee' };
  }

  function downloadCSV(filename, rows) {
    var csv = rows.map(function (row) {
      return row.map(function (cell) {
        return '"' + String(cell == null ? '' : cell).replace(/"/g, '""') + '"';
      }).join(';');
    }).join('\r\n');
    var blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    toast('Export CSV téléchargé');
  }

  function productsView() {
    var products = K.products();
    var categories = ['Toutes'];
    products.forEach(function (p) { if (categories.indexOf(p.category) === -1) categories.push(p.category); });
    if (categories.indexOf(state.productCategory) === -1) state.productCategory = 'Toutes';
    var q = state.productSearch.trim().toLowerCase();
    var list = products.filter(function (p) {
      var matchCat = state.productCategory === 'Toutes' || p.category === state.productCategory;
      return matchCat && (!q || (p.name + ' ' + p.category + ' ' + p.description).toLowerCase().indexOf(q) !== -1);
    });
    return '<div class="panel"><div class="panel-head"><div><h3>Catalogue (' + products.length + ')</h3><p>Cliquez sur « + Ajouter un article » pour créer un produit avec sa photo, son prix, son stock et sa description.</p></div>' +
      '<button class="btn btn-dark btn-sm" data-action="new-product">+ Ajouter un article</button></div>' +
      '<div class="filter-bar" style="margin-bottom:18px"><select id="productCategory" style="width:auto;min-width:170px">' + categories.map(function (c) { return '<option' + (state.productCategory === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select>' +
      '<input id="productSearch" type="search" placeholder="Rechercher un produit..." style="width:240px" value="' + esc(state.productSearch) + '">' +
      '<button class="btn btn-outline btn-sm" data-action="export-products">⬇ Exporter CSV</button></div>' +
      (list.length ? '<div class="table-wrap"><table><thead><tr><th>Produit</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th>Vedette</th><th>Actions</th></tr></thead><tbody>' +
      list.map(function (p) {
        return '<tr><td><div style="display:flex;align-items:center;gap:12px"><img class="table-img" src="' + esc(picture(p)) + '" alt=""><div><b>' + esc(p.name) + '</b><small style="display:block;color:var(--muted)">' + esc(p.badge || '—') + '</small></div></div></td>' +
          '<td>' + esc(p.category) + '</td><td><b>' + K.formatPrice(p.price) + '</b>' + (p.oldPrice ? '<br><small style="text-decoration:line-through;color:var(--muted)">' + K.formatPrice(p.oldPrice) + '</small>' : '') + '</td>' +
          '<td><span style="color:' + (p.stock <= 10 ? 'var(--danger)' : 'inherit') + '">' + p.stock + '</span></td>' +
          '<td><button class="icon-btn" data-action="toggle-featured" data-id="' + esc(p.id) + '" title="Mettre en vedette" style="' + (p.featured ? 'color:var(--gold);border-color:var(--gold)' : '') + '">★</button></td>' +
          '<td><div class="actions-cell"><button class="icon-btn" data-action="edit-product" data-id="' + esc(p.id) + '" title="Modifier">✎</button><button class="icon-btn" data-action="duplicate-product" data-id="' + esc(p.id) + '" title="Dupliquer">⧉</button><button class="icon-btn danger" data-action="delete-product" data-id="' + esc(p.id) + '" title="Supprimer">🗑</button></div></td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="empty"><span>📦</span><p>Aucun produit trouvé.</p></div>') +
    '</div>';
  }

  function ordersView() {
    var all = K.orders();
    var statuses = ['En attente', 'Payée', 'Expédiée', 'Livrée', 'Annulée'];
    var filters = ['Toutes'].concat(statuses);
    var q = state.orderSearch.trim().toLowerCase();
    var orders = all.filter(function (o) {
      var matchStatus = state.orderFilter === 'Toutes' || o.status === state.orderFilter;
      var matchSearch = !q || (o.id + ' ' + o.customer.name + ' ' + o.customer.email).toLowerCase().indexOf(q) !== -1;
      return matchStatus && matchSearch;
    });
    return '<div class="panel"><div class="panel-head"><div><h3>Commandes (' + all.length + ')</h3><p>Changez le statut, consultez le détail ou exportez les commandes.</p></div>' +
      '<button class="btn btn-outline btn-sm" data-action="export-orders">⬇ Exporter CSV</button></div>' +
      '<div class="filter-bar" style="margin-bottom:18px"><div class="filter-chips">' + filters.map(function (f) {
        return '<button class="chip' + (state.orderFilter === f ? ' active' : '') + '" data-action="filter-orders" data-value="' + esc(f) + '">' + esc(f) + '</button>';
      }).join('') + '</div><input id="orderSearch" type="search" placeholder="Numéro ou client..." style="width:230px;margin-left:auto" value="' + esc(state.orderSearch) + '"></div>' +
      (orders.length ? '<div class="table-wrap"><table><thead><tr><th>Numéro</th><th>Date</th><th>Client</th><th>Articles</th><th>Total</th><th>Paiement</th><th>Statut</th><th>Actions</th></tr></thead><tbody>' +
      orders.map(function (o) {
        return '<tr><td><b>' + esc(o.id) + '</b></td><td>' + K.formatDate(o.date) + '</td><td>' + esc(o.customer.name) + '<br><small class="muted">' + esc(o.customer.email) + '</small></td>' +
          '<td>' + o.items.length + '</td><td><b>' + K.formatPrice(o.total) + '</b></td><td><small>' + esc(o.payment.label) + '</small></td>' +
          '<td><select data-order-status="' + esc(o.id) + '" style="width:auto;min-width:130px;padding:6px 8px;font-size:12px">' + statuses.map(function (s) { return '<option' + (o.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></td>' +
          '<td><div class="actions-cell"><button class="icon-btn" data-action="advance-order" data-id="' + esc(o.id) + '" title="Passer au statut suivant">→</button><button class="icon-btn" data-action="order-detail" data-id="' + esc(o.id) + '" title="Détail">👁</button><button class="icon-btn danger" data-action="delete-order" data-id="' + esc(o.id) + '" title="Supprimer">🗑</button></div></td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="empty"><span>🧾</span><p>Aucune commande pour ces filtres.</p><p>Les commandes passées depuis la boutique apparaîtront ici.</p></div>') +
    '</div>';
  }

  function paymentsView() {
    var orders = K.orders();
    var collected = orders.filter(function (o) { return ['Payée', 'Expédiée', 'Livrée'].indexOf(o.status) !== -1; });
    var pending = orders.filter(function (o) { return o.status === 'En attente'; });
    var refunded = orders.filter(function (o) { return o.status === 'Annulée'; });
    var sum = function (list) { return list.reduce(function (s, o) { return s + o.total; }, 0); };
    var methods = {
      card: { label: '💳 Carte bancaire', count: 0, total: 0 },
      mobile: { label: '📱 Mobile Money', count: 0, total: 0 },
      paypal: { label: '🅿️ PayPal', count: 0, total: 0 }
    };
    orders.forEach(function (o) {
      var key = (o.payment && o.payment.method) || 'card';
      if (!methods[key]) methods[key] = { label: esc(key), count: 0, total: 0 };
      methods[key].count += 1;
      methods[key].total += o.total;
    });
    var filters = ['Tous', 'Encaissé', 'En attente', 'Remboursé'];
    var list = orders.filter(function (o) {
      if (state.paymentFilter === 'Tous') return true;
      return paymentState(o).label === state.paymentFilter;
    });
    var maxMethod = Math.max(1, Object.keys(methods).reduce(function (m, k) { return Math.max(m, methods[k].total); }, 0));

    return '<div class="stat-grid">' +
      '<div class="stat-card"><span>Total encaissé</span><strong>' + K.formatPrice(sum(collected)) + '</strong><small>' + collected.length + ' paiement(s) confirmé(s)</small></div>' +
      '<div class="stat-card"><span>En attente</span><strong>' + K.formatPrice(sum(pending)) + '</strong><small style="color:#b98f2e">' + pending.length + ' paiement(s)</small></div>' +
      '<div class="stat-card"><span>Remboursés / annulés</span><strong>' + K.formatPrice(sum(refunded)) + '</strong><small>' + refunded.length + ' opération(s)</small></div>' +
      '<div class="stat-card"><span>Moyen le plus utilisé</span><strong style="font-size:19px">' + Object.keys(methods).sort(function (a, b) { return methods[b].count - methods[a].count; }).map(function (k) { return methods[k].label; })[0] + '</strong><small>Tous paiements confondus</small></div>' +
    '</div>' +
    '<div class="panel"><div class="panel-head"><div><h3>Répartition par moyen de paiement</h3></div></div>' +
      Object.keys(methods).map(function (k) {
        var m = methods[k];
        return '<div style="margin-bottom:16px"><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px"><b>' + m.label + '</b><span>' + m.count + ' × · ' + K.formatPrice(m.total) + '</span></div>' +
          '<div class="hbar"><div style="width:' + Math.round(m.total / maxMethod * 100) + '%"></div></div></div>';
      }).join('') +
    '</div>' +
    '<div class="panel"><div class="panel-head"><div><h3>Opérations (' + list.length + ')</h3><p>Historique des paiements liés aux commandes.</p></div>' +
      '<button class="btn btn-outline btn-sm" data-action="export-payments">⬇ Exporter CSV</button></div>' +
      '<div class="filter-bar" style="margin-bottom:18px"><div class="filter-chips">' + filters.map(function (f) {
        return '<button class="chip' + (state.paymentFilter === f ? ' active' : '') + '" data-action="filter-payments" data-value="' + esc(f) + '">' + f + '</button>';
      }).join('') + '</div></div>' +
      (list.length ? '<div class="table-wrap"><table><thead><tr><th>ID paiement</th><th>Commande</th><th>Date</th><th>Client</th><th>Méthode</th><th>Montant</th><th>Statut</th><th></th></tr></thead><tbody>' +
      list.map(function (o) {
        var st = paymentState(o);
        return '<tr><td><b>PAY-' + esc(o.id.replace('CMD-', '')) + '</b></td><td>' + esc(o.id) + '</td><td>' + K.formatDate(o.date, true) + '</td>' +
          '<td>' + esc(o.customer.name) + '</td><td><small>' + esc((o.payment && o.payment.label) || '—') + '</small></td><td><b>' + K.formatPrice(o.total) + '</b></td>' +
          '<td><span class="status ' + st.slug + '">' + st.label + '</span></td><td><button class="icon-btn" data-action="order-detail" data-id="' + esc(o.id) + '" title="Voir la commande">👁</button></td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="empty"><span>💳</span><p>Aucune opération pour ce filtre.</p></div>') +
    '</div>' +
    '<p class="muted" style="font-size:12px">Les paiements de cette version de démonstration sont simulés. Branchez le serveur Stripe dans <code>server/</code> pour recevoir de vrais paiements.</p>';
  }

  function customersView() {
    var users = K.users().filter(function (u) { return u.role !== 'admin'; });
    var orders = K.orders();
    var messages = K.messages();
    var map = {};

    function ensure(email, name) {
      var key = String(email || '').toLowerCase();
      if (!key) return null;
      if (!map[key]) map[key] = { name: name || key, email: key, orders: 0, total: 0, last: null, registered: false, messages: 0 };
      return map[key];
    }

    orders.forEach(function (o) {
      var c = ensure(o.customer.email, o.customer.name);
      if (!c) return;
      c.orders += 1;
      c.total += o.total;
      if (!c.last || new Date(o.date) > new Date(c.last)) c.last = o.date;
    });
    users.forEach(function (u) { var c = ensure(u.email, u.name); if (c) c.registered = true; });
    messages.filter(function (m) { return m.author === 'client' && m.email; }).forEach(function (m) {
      var c = ensure(m.email, m.name);
      if (c) c.messages += 1;
    });

    var customers = Object.keys(map).map(function (k) { return map[k]; });
    var q = state.customerSearch.trim().toLowerCase();
    if (q) customers = customers.filter(function (c) { return (c.name + ' ' + c.email).toLowerCase().indexOf(q) !== -1; });
    customers.sort(function (a, b) { return b.total - a.total; });

    return '<div class="panel"><div class="panel-head"><div><h3>Clients (' + customers.length + ')</h3><p>Clients inscrits et acheteurs invités, avec leur historique.</p></div>' +
      '<button class="btn btn-outline btn-sm" data-action="export-customers">⬇ Exporter CSV</button></div>' +
      '<input id="customerSearch" type="search" placeholder="Rechercher un client..." style="width:260px;margin-bottom:18px" value="' + esc(state.customerSearch) + '">' +
      (customers.length ? '<div class="table-wrap"><table><thead><tr><th>Client</th><th>Type</th><th>Commandes</th><th>Total dépensé</th><th>Dernière commande</th><th>Messages</th><th></th></tr></thead><tbody>' +
      customers.map(function (c) {
        return '<tr><td><div style="display:flex;align-items:center;gap:10px"><div class="avatar" style="width:34px;height:34px;font-size:12px">' + esc(c.name.slice(0, 2).toUpperCase()) + '</div><div><b>' + esc(c.name) + '</b><small style="display:block;color:var(--muted)">' + esc(c.email) + '</small></div></div></td>' +
          '<td><span class="status ' + (c.registered ? 'payee' : 'en-attente') + '">' + (c.registered ? 'Inscrit' : 'Invité') + '</span></td>' +
          '<td>' + c.orders + '</td><td><b>' + K.formatPrice(c.total) + '</b></td><td>' + (c.last ? K.formatDate(c.last) : '—') + '</td><td>' + c.messages + '</td>' +
          '<td><button class="icon-btn" data-action="customer-detail" data-id="' + esc(c.email) + '" title="Fiche client">👁</button></td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="empty"><span>👥</span><p>Aucun client trouvé.</p><p>Les clients apparaîtront ici après leurs premières commandes.</p></div>') +
    '</div>';
  }

  function reportsView() {
    var orders = K.orders();
    var products = K.products();
    var revenue = orders.filter(function (o) { return o.status !== 'Annulée'; }).reduce(function (s, o) { return s + o.total; }, 0);
    var avg = orders.length ? revenue / orders.length : 0;

    // 7 derniers jours
    var days = [];
    for (var i = 6; i >= 0; i--) {
      var d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      days.push({ key: d.toISOString().slice(0, 10), label: new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit' }).format(d), total: 0, count: 0 });
    }
    orders.forEach(function (o) {
      var key = String(o.date).slice(0, 10);
      var day = days.find(function (d) { return d.key === key; });
      if (day) { day.total += o.total; day.count += 1; }
    });
    var maxDay = Math.max(1, days.reduce(function (m, d) { return Math.max(m, d.total); }, 0));

    // Produits les plus vendus
    var byProduct = {};
    orders.forEach(function (o) {
      o.items.forEach(function (item) {
        if (!byProduct[item.id]) byProduct[item.id] = { name: item.name, qty: 0, revenue: 0 };
        byProduct[item.id].qty += item.qty;
        byProduct[item.id].revenue += item.price * item.qty;
      });
    });
    var top = Object.keys(byProduct).map(function (k) { return byProduct[k]; }).sort(function (a, b) { return b.qty - a.qty; }).slice(0, 6);
    var maxProduct = Math.max(1, top.reduce(function (m, p) { return Math.max(m, p.qty); }, 0));

    // Chiffre d'affaires par catégorie
    var byCategory = {};
    orders.forEach(function (o) {
      o.items.forEach(function (item) {
        var p = products.find(function (x) { return x.id === item.id; });
        var cat = p ? p.category : 'Autre';
        byCategory[cat] = (byCategory[cat] || 0) + item.price * item.qty;
      });
    });
    var cats = Object.keys(byCategory).sort(function (a, b) { return byCategory[b] - byCategory[a]; });
    var maxCat = Math.max(1, cats.reduce(function (m, c) { return Math.max(m, byCategory[c]); }, 0));

    return '<div class="stat-grid">' +
      '<div class="stat-card"><span>Chiffre d\'affaires</span><strong>' + K.formatPrice(revenue) + '</strong><small>Hors commandes annulées</small></div>' +
      '<div class="stat-card"><span>Panier moyen</span><strong>' + K.formatPrice(avg) + '</strong><small>' + orders.length + ' commande(s)</small></div>' +
      '<div class="stat-card"><span>Articles vendus</span><strong>' + Object.keys(byProduct).reduce(function (s, k) { return s + byProduct[k].qty; }, 0) + '</strong><small>Toutes commandes</small></div>' +
      '<div class="stat-card"><span>Meilleure vente</span><strong style="font-size:19px">' + esc(top.length ? top[0].name : '—') + '</strong><small>' + (top.length ? top[0].qty + ' unité(s)' : 'Aucune vente') + '</small></div>' +
    '</div>' +
    '<div class="panel"><div class="panel-head"><div><h3>Ventes des 7 derniers jours</h3><p>Chiffre d\'affaires par jour.</p></div><button class="btn btn-outline btn-sm" data-action="export-report">⬇ Exporter CSV</button></div>' +
      '<div class="chart">' + days.map(function (d) {
        return '<div class="chart-col"><div class="chart-value">' + (d.total ? K.formatPrice(d.total) : '') + '</div><div class="chart-bar" style="height:' + Math.max(3, Math.round(d.total / maxDay * 100)) + '%"></div><div class="chart-label">' + d.label + '</div></div>';
      }).join('') + '</div>' +
    '</div>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:22px">' +
      '<div class="panel"><div class="panel-head"><h3>Produits les plus vendus</h3></div>' +
        (top.length ? top.map(function (p) {
          return '<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;font-size:13px"><b>' + esc(p.name) + '</b><span>' + p.qty + ' × · ' + K.formatPrice(p.revenue) + '</span></div><div class="hbar"><div style="width:' + Math.round(p.qty / maxProduct * 100) + '%"></div></div></div>';
        }).join('') : '<p class="muted">Aucune vente enregistrée.</p>') +
      '</div>' +
      '<div class="panel"><div class="panel-head"><h3>Chiffre d\'affaires par catégorie</h3></div>' +
        (cats.length ? cats.map(function (c) {
          return '<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;font-size:13px"><b>' + esc(c) + '</b><span>' + K.formatPrice(byCategory[c]) + '</span></div><div class="hbar"><div style="width:' + Math.round(byCategory[c] / maxCat * 100) + '%"></div></div></div>';
        }).join('') : '<p class="muted">Aucune vente enregistrée.</p>') +
      '</div>' +
    '</div>';
  }

  function messagesView() {
    var convs = conversations();
    if (!state.conv && convs.length) state.conv = convs[0].id;
    if (state.conv && !convs.find(function (c) { return c.id === state.conv; })) state.conv = convs.length ? convs[0].id : null;
    if (state.conv) markRead(state.conv);
    var active = convs.find(function (c) { return c.id === state.conv; });

    return '<div class="panel"><div class="panel-head"><div><h3>Boîte de réception</h3><p>' + convs.length + ' conversation(s) · ' + K.messages().filter(function (m) { return m.author === 'client' && !m.read; }).length + ' non lue(s)</p></div></div>' +
    (convs.length ? '<div class="message-layout"><div class="conv-list">' + convs.map(function (c) {
      return '<button class="conv-item' + (state.conv === c.id ? ' active' : '') + '" data-action="select-conv" data-id="' + esc(c.id) + '"><b>' + esc(c.name) + (c.unread ? ' <span class="dot"></span>' : '') + '</b><span>' + esc(c.last.text.slice(0, 55)) + '</span></button>';
    }).join('') + '</div>' +
    '<div class="thread"><div class="thread-head"><b>' + esc(active.name) + '</b><small style="display:block;color:var(--muted)">' + esc(active.email || 'Visiteur anonyme') + ' · ' + esc(active.id) + '</small></div>' +
      '<div class="thread-body" id="threadBody">' + active.list.map(function (m) {
        return '<div class="bubble ' + (m.author === 'admin' ? 'admin' : 'client') + '">' + esc(m.text) + '<small>' + esc(K.formatDate(m.date, true)) + '</small></div>';
      }).join('') + '</div>' +
      '<form class="thread-form" data-form="admin-reply"><input name="message" placeholder="Écrire une réponse..." required><button class="btn btn-dark btn-sm" type="submit">Répondre</button></form>' +
    '</div></div>' : '<div class="empty"><span>💬</span><p>Aucun message pour le moment.</p><p>Les messages envoyés depuis la boutique apparaîtront ici.</p></div>') +
    '</div>';
  }

  function categoriesView() {
    var products = K.products();
    var custom = K.settings().categories || [];
    var names = [];
    products.forEach(function (p) { if (names.indexOf(p.category) === -1) names.push(p.category); });
    custom.forEach(function (c) { if (names.indexOf(c) === -1) names.push(c); });
    return '<div class="panel"><div class="panel-head"><div><h3>Catégories</h3><p>' + names.length + ' univers disponibles dans la boutique.</p></div></div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:16px">' + names.map(function (name) {
        var count = products.filter(function (p) { return p.category === name; }).length;
        return '<div style="border:1px solid var(--line);border-radius:12px;padding:18px"><div style="display:flex;justify-content:space-between;align-items:center"><b>' + esc(name) + '</b>' +
          (custom.indexOf(name) !== -1 ? '<button class="icon-btn danger" data-action="delete-category" data-name="' + esc(name) + '" title="Supprimer">×</button>' : '') + '</div>' +
          '<p class="muted" style="font-size:12px;margin:8px 0">' + count + ' produit' + (count > 1 ? 's' : '') + '</p>' +
          '<div style="height:5px;background:var(--cream);border-radius:3px"><div style="height:100%;width:' + Math.min(100, count * 12) + '%;background:var(--gold);border-radius:3px"></div></div></div>';
      }).join('') + '</div>' +
      '<form data-form="add-category" style="display:flex;gap:10px;margin-top:24px;max-width:440px"><input name="category" placeholder="Nouvelle catégorie" required><button class="btn btn-dark btn-sm" type="submit">Ajouter</button></form>' +
    '</div>';
  }

  function settingsView() {
    var s = K.settings();
    var currencies = [['CDF', 'FC — Franc congolais'], ['EUR', 'EUR — Euro'], ['XOF', 'XOF — Franc CFA'], ['USD', 'USD — Dollar'], ['GBP', 'GBP — Livre']];
    return '<form data-form="settings"><div class="panel"><div class="panel-head"><div><h3>Identité de la boutique</h3><p>Ces informations sont affichées sur le site public.</p></div></div>' +
      '<div class="admin-form-grid">' +
        '<div class="field"><label>Nom de la boutique</label><input name="storeName" value="' + esc(s.storeName) + '" required></div>' +
        '<div class="field"><label>Devise</label><select name="currency">' + currencies.map(function (c) { return '<option value="' + c[0] + '"' + (s.currency === c[0] ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select></div>' +
        '<div class="field full"><label>Titre de la page d\'accueil</label><input name="heroTitle" value="' + esc(s.heroTitle) + '"></div>' +
        '<div class="field full"><label>Sous-titre de la page d\'accueil</label><textarea name="heroSubtitle" rows="2">' + esc(s.heroSubtitle) + '</textarea></div>' +
      '</div></div>' +
      '<div class="panel"><div class="panel-head"><h3>Coordonnées</h3></div><div class="admin-form-grid">' +
        '<div class="field"><label>E-mail de contact</label><input type="email" name="email" value="' + esc(s.email) + '"></div>' +
        '<div class="field"><label>Téléphone</label><input name="phone" value="' + esc(s.phone) + '"></div>' +
        '<div class="field full"><label>Adresse</label><input name="address" value="' + esc(s.address) + '"></div>' +
        '<div class="field full"><label>Numéro WhatsApp (avec indicatif, facultatif)</label><input name="whatsapp" value="' + esc(s.whatsapp) + '" placeholder="33600000000"></div>' +
      '</div><button class="btn btn-gold" type="submit">Enregistrer les paramètres</button></div></form>' +
      '<div class="panel"><div class="panel-head"><div><h3>Zone de test</h3><p>Réinitialise toutes les données de démonstration (produits, commandes, messages, comptes).</p></div><button class="btn btn-outline btn-sm" data-action="reset-demo">Réinitialiser la démo</button></div></div>';
  }

  /* ----------------------------- Modal ----------------------------- */

  function closeModal() { modalRoot.innerHTML = ''; }

  function productPreviewSource() {
    var url = document.getElementById('productImageUrl');
    if (url && url.value.trim()) return url.value.trim();
    var art = document.getElementById('productArt');
    var name = document.querySelector('[data-form="product-form"] input[name="name"]');
    return ART.image(art ? art.value : 'default', name ? name.value : 'Produit');
  }

  function updateProductPreview() {
    var preview = document.getElementById('productPreview');
    if (preview) preview.src = productPreviewSource();
  }

  function resizeProductPhoto(file, callback) {
    var reader = new FileReader();
    reader.onload = function (event) {
      var raw = event.target.result;
      var img = new Image();
      img.onload = function () {
        var max = 900;
        var scale = Math.min(1, max / Math.max(img.width, img.height));
        var canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        callback(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = function () { callback(raw); };
      img.src = raw;
    };
    reader.readAsDataURL(file);
  }

  function productModal(product) {
    var isEdit = !!product;
    var p = product || { name: '', category: 'Mode', price: 0, oldPrice: 0, stock: 10, art: 'sneaker', badge: '', rating: 4.8, featured: false, description: '', colors: [], sizes: ['Unique'], image: '' };
    var categoryList = [];
    K.products().forEach(function (item) { if (categoryList.indexOf(item.category) === -1) categoryList.push(item.category); });
    (K.settings().categories || []).forEach(function (c) { if (categoryList.indexOf(c) === -1) categoryList.push(c); });
    var previewSrc = (p.image && /^(https?:|data:)/.test(p.image)) ? p.image : ART.image(p.art, p.name || 'Produit');

    modalRoot.innerHTML = '<div class="modal-overlay"><div class="modal"><h3>' + (isEdit ? 'Modifier le produit' : 'Ajouter un article') + '</h3>' +
      '<div class="photo-editor"><img id="productPreview" src="' + esc(previewSrc) + '" alt="Aperçu du produit">' +
        '<div><b>📷 Photo du produit</b><p class="muted" style="font-size:12px;margin:6px 0 12px">Téléversez une photo depuis votre ordinateur, ou choisissez une illustration ci-dessous.</p>' +
        '<label class="btn btn-outline btn-sm photo-upload">Choisir une photo<input type="file" id="productPhotoFile" accept="image/*"></label>' +
        '<button type="button" class="btn btn-link btn-sm" data-action="clear-photo" style="margin-left:10px">Utiliser l\'illustration</button></div></div>' +
      '<form data-form="product-form"><input type="hidden" name="id" value="' + esc(p.id || '') + '">' +
      '<div class="admin-form-grid">' +
        '<div class="field full"><label>Nom du produit *</label><input name="name" value="' + esc(p.name) + '" required placeholder="Ex. Sneakers Atlas"></div>' +
        '<div class="field"><label>Catégorie</label><input name="category" list="categoryOptions" value="' + esc(p.category) + '"><datalist id="categoryOptions">' + categoryList.map(function (c) { return '<option value="' + esc(c) + '">'; }).join('') + '</datalist></div>' +
        '<div class="field"><label>Illustration (si aucune photo)</label><select name="art" id="productArt">' + ART.arts.map(function (a) { return '<option value="' + a + '"' + (p.art === a ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label>Prix en FC *</label><input type="number" name="price" min="0" step="0.01" value="' + esc(p.price) + '" required></div>' +
        '<div class="field"><label>Ancien prix (facultatif)</label><input type="number" name="oldPrice" min="0" step="0.01" value="' + esc(p.oldPrice || 0) + '"></div>' +
        '<div class="field"><label>Stock disponible</label><input type="number" name="stock" min="0" value="' + esc(p.stock) + '" required></div>' +
        '<div class="field"><label>Badge</label><input name="badge" value="' + esc(p.badge || '') + '" placeholder="Nouveau, -20%..."></div>' +
        '<div class="field"><label>Couleurs (séparées par des virgules)</label><input name="colors" value="' + esc((p.colors || []).join(', ')) + '" placeholder="#1c1f26, #d9b26b"></div>' +
        '<div class="field"><label>Tailles / formats (séparés par des virgules)</label><input name="sizes" value="' + esc((p.sizes || []).join(', ')) + '" placeholder="S, M, L, Unique"></div>' +
        '<div class="field full"><label>URL de la photo (facultatif — ou utilisez le bouton « Choisir une photo »)</label><input name="image" id="productImageUrl" value="' + esc(p.image || '') + '" placeholder="https://exemple.com/photo.jpg"></div>' +
        '<div class="field"><label>Note / évaluation</label><input type="number" name="rating" min="0" max="5" step="0.1" value="' + esc(p.rating || 4.8) + '"></div>' +
        '<div class="field full"><label>Description détaillée</label><textarea name="description" rows="3" placeholder="Présentez votre article, ses matériaux, ses points forts...">' + esc(p.description || '') + '</textarea></div>' +
        '<label class="full" style="display:flex;align-items:center;gap:10px;font-size:13px"><input type="checkbox" name="featured" style="width:auto"' + (p.featured ? ' checked' : '') + '> Afficher en vedette sur la page d\'accueil</label>' +
      '</div><div class="modal-foot"><button type="button" class="btn btn-outline" data-action="close-modal">Annuler</button><button type="submit" class="btn btn-dark">' + (isEdit ? 'Enregistrer les modifications' : 'Ajouter l\'article') + '</button></div></form>' +
    '</div></div>';
  }

  function orderModal(order) {
    modalRoot.innerHTML = '<div class="modal-overlay"><div class="modal"><h3>Commande ' + esc(order.id) + '</h3>' +
      '<p class="muted">' + K.formatDate(order.date, true) + ' · ' + statusBadge(order.status) + '</p>' +
      '<h4 style="font-size:17px;margin-top:20px">Client</h4><p style="font-size:13px">' + esc(order.customer.name) + '<br>' + esc(order.customer.email) + '<br>' + esc(order.customer.phone) + '<br>' + esc(order.customer.address) + ', ' + esc(order.customer.zip) + ' ' + esc(order.customer.city) + (order.customer.notes ? '<br><i>' + esc(order.customer.notes) + '</i>' : '') + '</p>' +
      '<h4 style="font-size:17px;margin-top:20px">Articles</h4>' + order.items.map(function (item) {
        return '<div style="display:flex;justify-content:space-between;font-size:13px;padding:6px 0;border-bottom:1px solid var(--line)"><span>' + esc(item.name) + ' × ' + item.qty + (item.size ? ' · ' + esc(item.size) : '') + '</span><b>' + K.formatPrice(item.price * item.qty) + '</b></div>';
      }).join('') +
      '<div class="summary-row"><span>Sous-total</span><b>' + K.formatPrice(order.subtotal) + '</b></div>' +
      '<div class="summary-row"><span>Livraison</span><b>' + K.formatPrice(order.shipping) + '</b></div>' +
      '<div class="summary-row total"><span>Total</span><span>' + K.formatPrice(order.total) + '</span></div>' +
      '<p class="muted" style="font-size:12px;margin-top:14px">Paiement : ' + esc(order.payment.label) + '</p>' +
      '<div class="modal-foot"><button class="btn btn-dark" data-action="close-modal">Fermer</button></div>' +
    '</div></div>';
  }

  function customerModal(email) {
    var key = String(email || '').toLowerCase();
    var orders = K.orders().filter(function (o) { return String(o.customer.email).toLowerCase() === key; });
    var messages = K.messages().filter(function (m) { return String(m.email || '').toLowerCase() === key && m.author === 'client'; });
    var name = orders.length ? orders[0].customer.name : (messages.length ? messages[0].name : key);
    var total = orders.reduce(function (s, o) { return s + o.total; }, 0);
    modalRoot.innerHTML = '<div class="modal-overlay"><div class="modal"><h3>Fiche client</h3>' +
      '<p style="font-size:14px"><b>' + esc(name) + '</b><br>' + esc(key) + '</p>' +
      '<div class="stat-grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:18px">' +
        '<div class="stat-card"><span>Commandes</span><strong>' + orders.length + '</strong></div>' +
        '<div class="stat-card"><span>Total dépensé</span><strong style="font-size:20px">' + K.formatPrice(total) + '</strong></div>' +
        '<div class="stat-card"><span>Messages</span><strong>' + messages.length + '</strong></div>' +
      '</div><h4 style="font-size:17px">Commandes</h4>' +
      (orders.length ? orders.map(function (o) {
        return '<div style="display:flex;justify-content:space-between;font-size:13px;padding:7px 0;border-bottom:1px solid var(--line)"><span>' + esc(o.id) + ' · ' + K.formatDate(o.date) + '</span><b>' + K.formatPrice(o.total) + '</b></div>';
      }).join('') : '<p class="muted">Aucune commande.</p>') +
      '<h4 style="font-size:17px;margin-top:20px">Messages</h4>' +
      (messages.length ? messages.map(function (m) {
        return '<div class="bubble client" style="max-width:100%;margin-bottom:8px">' + esc(m.text) + '<small>' + esc(K.formatDate(m.date, true)) + '</small></div>';
      }).join('') : '<p class="muted">Aucun message.</p>') +
      '<div class="modal-foot"><button class="btn btn-dark" data-action="close-modal">Fermer</button></div>' +
    '</div></div>';
  }

  /* ----------------------------- Rendu ----------------------------- */

  function render() {
    updateCounts();
    document.getElementById('adminTitle').textContent = TITLES[state.view] || 'Administration';
    document.querySelectorAll('.admin-nav a[data-view]').forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('data-view') === state.view);
    });
    if (state.view === 'dashboard') content.innerHTML = dashboardView();
    else if (state.view === 'products') content.innerHTML = productsView();
    else if (state.view === 'orders') content.innerHTML = ordersView();
    else if (state.view === 'payments') content.innerHTML = paymentsView();
    else if (state.view === 'customers') content.innerHTML = customersView();
    else if (state.view === 'messages') content.innerHTML = messagesView();
    else if (state.view === 'categories') content.innerHTML = categoriesView();
    else if (state.view === 'reports') content.innerHTML = reportsView();
    else if (state.view === 'settings') content.innerHTML = settingsView();
    var body = document.getElementById('threadBody');
    if (body) body.scrollTop = body.scrollHeight;
  }

  /* -------------------------- Événements -------------------------- */

  document.addEventListener('click', function (event) {
    var target = event.target.closest('[data-action], [data-view]');
    if (!target) return;
    if (target.tagName === 'A') event.preventDefault();
    var action = target.getAttribute('data-action');
    var view = target.getAttribute('data-view');
    var id = target.getAttribute('data-id');

    if (view) { state.view = view; document.getElementById('adminSidebar').classList.remove('open'); render(); return; }
    if (!action) return;

    if (action === 'toggle-sidebar') document.getElementById('adminSidebar').classList.toggle('open');
    else if (action === 'admin-logout') { K.clearSession(); state.view = 'dashboard'; showLogin(); }
    else if (action === 'close-modal') closeModal();
    else if (action === 'clear-photo') {
      var urlField = document.getElementById('productImageUrl');
      if (urlField) urlField.value = '';
      var fileField = document.getElementById('productPhotoFile');
      if (fileField) fileField.value = '';
      updateProductPreview();
    }
    else if (action === 'new-product') productModal(null);
    else if (action === 'edit-product') productModal(K.products().find(function (p) { return p.id === id; }));
    else if (action === 'delete-product') {
      var p = K.products().find(function (item) { return item.id === id; });
      if (p && confirm('Supprimer "' + p.name + '" de la boutique ?')) {
        K.saveProducts(K.products().filter(function (item) { return item.id !== id; }));
        toast('Produit supprimé');
        render();
      }
    }
    else if (action === 'toggle-featured') {
      var products = K.products();
      var product = products.find(function (item) { return item.id === id; });
      if (product) { product.featured = !product.featured; K.saveProducts(products); render(); }
    }
    else if (action === 'duplicate-product') {
      var source = K.products().find(function (item) { return item.id === id; });
      if (source) {
        var clone = JSON.parse(JSON.stringify(source));
        clone.id = K.uid('p');
        clone.name = source.name + ' (copie)';
        clone.featured = false;
        var list = K.products();
        list.unshift(clone);
        K.saveProducts(list);
        toast('Produit dupliqué');
        render();
      }
    }
    else if (action === 'filter-orders') { state.orderFilter = target.getAttribute('data-value'); render(); }
    else if (action === 'filter-payments') { state.paymentFilter = target.getAttribute('data-value'); render(); }
    else if (action === 'advance-order') {
      var statuses = ['En attente', 'Payée', 'Expédiée', 'Livrée'];
      var orders = K.orders();
      var order = orders.find(function (o) { return o.id === id; });
      if (order) {
        var index = statuses.indexOf(order.status);
        order.status = index === -1 || index === statuses.length - 1 ? 'Livrée' : statuses[index + 1];
        K.saveOrders(orders);
        toast('Commande passée en « ' + order.status + ' »');
        render();
      }
    }
    else if (action === 'delete-order') {
      if (confirm('Supprimer définitivement la commande ' + id + ' ?')) {
        K.saveOrders(K.orders().filter(function (o) { return o.id !== id; }));
        toast('Commande supprimée');
        render();
      }
    }
    else if (action === 'order-detail') orderModal(K.orders().find(function (o) { return o.id === id; }));
    else if (action === 'customer-detail') customerModal(id);
    else if (action === 'export-products') {
      downloadCSV('kalos-produits.csv', [['Nom', 'Catégorie', 'Prix', 'Ancien prix', 'Stock', 'Badge', 'Vedette']].concat(K.products().map(function (p) {
        return [p.name, p.category, p.price, p.oldPrice || 0, p.stock, p.badge || '', p.featured ? 'Oui' : 'Non'];
      })));
    }
    else if (action === 'export-orders') {
      downloadCSV('kalos-commandes.csv', [['Numéro', 'Date', 'Client', 'E-mail', 'Articles', 'Sous-total', 'Livraison', 'Total', 'Paiement', 'Statut']].concat(K.orders().map(function (o) {
        return [o.id, o.date, o.customer.name, o.customer.email, o.items.length, o.subtotal, o.shipping, o.total, o.payment.label, o.status];
      })));
    }
    else if (action === 'export-payments') {
      downloadCSV('kalos-paiements.csv', [['ID paiement', 'Commande', 'Date', 'Client', 'Méthode', 'Montant', 'Statut']].concat(K.orders().map(function (o) {
        return ['PAY-' + o.id.replace('CMD-', ''), o.id, o.date, o.customer.name, o.payment.label, o.total, paymentState(o).label];
      })));
    }
    else if (action === 'export-customers') {
      downloadCSV('kalos-clients.csv', [['Nom', 'E-mail', 'Commandes', 'Total dépensé', 'Messages']].concat(K.orders().reduce(function (acc, o) {
        var key = o.customer.email.toLowerCase();
        if (!acc.find(function (r) { return r[1] === key; })) acc.push([o.customer.name, key, 0, 0, 0]);
        var row = acc.find(function (r) { return r[1] === key; });
        row[2] += 1;
        row[3] += o.total;
        return acc;
      }, [])));
    }
    else if (action === 'export-report') {
      downloadCSV('kalos-rapport.csv', [['Numéro', 'Date', 'Produit', 'Quantité', 'Prix unitaire', 'Total ligne']].concat(K.orders().reduce(function (acc, o) {
        o.items.forEach(function (item) { acc.push([o.id, o.date, item.name, item.qty, item.price, item.price * item.qty]); });
        return acc;
      }, [])));
    }
    else if (action === 'select-conv') { state.conv = id; render(); }
    else if (action === 'delete-category') {
      var name = target.getAttribute('data-name');
      var settings = K.settings();
      settings.categories = (settings.categories || []).filter(function (c) { return c !== name; });
      K.saveSettings(settings);
      toast('Catégorie supprimée');
      render();
    }
    else if (action === 'reset-demo') {
      if (confirm('Réinitialiser toutes les données de démonstration ? Cette action est irréversible.')) {
        K.resetDemo();
        location.reload();
      }
    }
  });

  document.addEventListener('change', function (event) {
    if (event.target.id === 'productCategory') { state.productCategory = event.target.value; render(); }
    if (event.target.id === 'productArt') { updateProductPreview(); }
    if (event.target.id === 'productPhotoFile' && event.target.files && event.target.files[0]) {
      var file = event.target.files[0];
      resizeProductPhoto(file, function (dataUrl) {
        var field = document.getElementById('productImageUrl');
        if (field) { field.value = dataUrl; updateProductPreview(); toast('Photo chargée — n\'oubliez pas d\'enregistrer'); }
      });
    }
    var orderId = event.target.getAttribute('data-order-status');
    if (orderId) {
      var orders = K.orders();
      var order = orders.find(function (o) { return o.id === orderId; });
      if (order) { order.status = event.target.value; K.saveOrders(orders); toast('Statut mis à jour'); render(); }
    }
  });

  document.addEventListener('input', function (event) {
    var id = event.target.id;
    if (id === 'productImageUrl') { updateProductPreview(); return; }
    if (event.target.getAttribute('name') === 'name' && event.target.form && event.target.form.getAttribute('data-form') === 'product-form') {
      updateProductPreview();
      return;
    }
    if (id !== 'productSearch' && id !== 'orderSearch' && id !== 'customerSearch') return;
    var key = id === 'productSearch' ? 'productSearch' : (id === 'orderSearch' ? 'orderSearch' : 'customerSearch');
    state[key] = event.target.value;
    var caret = event.target.selectionStart;
    render();
    var fresh = document.getElementById(id);
    if (fresh) { fresh.focus(); try { fresh.setSelectionRange(caret, caret); } catch (e) {} }
  });

  document.addEventListener('submit', function (event) {
    var form = event.target;
    var kind = form.getAttribute('data-form');
    if (!kind) return;
    event.preventDefault();
    var data = new FormData(form);

    if (kind === 'admin-login') {
      var result = K.login(String(data.get('email')).trim(), String(data.get('password')));
      if (result.error || result.user.role !== 'admin') { toast('Accès réservé à l\'administrateur'); return; }
      showApp();
    }
    else if (kind === 'dashboard-contact') {
      var s = K.settings();
      ['storeName', 'email', 'phone', 'whatsapp', 'address'].forEach(function (key) {
        s[key] = String(data.get(key) || '').trim();
      });
      K.saveSettings(s);
      toast('Coordonnées de la boutique enregistrées');
      render();
    }
    else if (kind === 'product-form') {
      var id = String(data.get('id') || '');
      var products = K.products();
      var existing = products.find(function (p) { return p.id === id; });
      var record = {
        id: id || K.uid('p'),
        name: String(data.get('name')).trim(),
        category: String(data.get('category')).trim() || 'Divers',
        art: String(data.get('art')),
        price: parseFloat(data.get('price')) || 0,
        oldPrice: parseFloat(data.get('oldPrice')) || 0,
        stock: parseInt(data.get('stock'), 10) || 0,
        badge: String(data.get('badge') || '').trim(),
        rating: parseFloat(data.get('rating')) || 4.8,
        featured: data.get('featured') === 'on',
        description: String(data.get('description') || ''),
        image: String(data.get('image') || '').trim(),
        colors: String(data.get('colors') || '').split(',').map(function (c) { return c.trim(); }).filter(Boolean),
        sizes: String(data.get('sizes') || '').split(',').map(function (c) { return c.trim(); }).filter(Boolean)
      };
      if (!record.colors.length) record.colors = ['#d9b26b'];
      if (!record.sizes.length) record.sizes = ['Unique'];
      if (existing) Object.assign(existing, record);
      else products.unshift(record);
      K.saveProducts(products);
      closeModal();
      toast(existing ? 'Produit mis à jour' : 'Produit ajouté à la boutique');
      render();
    }
    else if (kind === 'admin-reply') {
      var text = String(data.get('message') || '').trim();
      if (!text || !state.conv) return;
      var user = K.session();
      K.addMessage({ conversationId: state.conv, author: 'admin', name: user.name, email: user.email, text: text, read: true });
      toast('Réponse envoyée');
      render();
    }
    else if (kind === 'add-category') {
      var name = String(data.get('category') || '').trim();
      if (!name) return;
      var settings = K.settings();
      settings.categories = settings.categories || [];
      if (settings.categories.indexOf(name) === -1 && K.products().every(function (p) { return p.category !== name; })) {
        settings.categories.push(name);
        K.saveSettings(settings);
        toast('Catégorie ajoutée');
        render();
      } else toast('Cette catégorie existe déjà');
      form.reset();
    }
    else if (kind === 'settings') {
      var s = K.settings();
      ['storeName', 'currency', 'heroTitle', 'heroSubtitle', 'email', 'phone', 'address', 'whatsapp'].forEach(function (key) {
        s[key] = String(data.get(key) || '').trim();
      });
      K.saveSettings(s);
      toast('Paramètres enregistrés');
      render();
    }
  });

  if (isAdmin()) showApp();
  else showLogin();
})();
