/* Kalo's Business - couche de données locale (démo) */
(function (global) {
  'use strict';

  var KEYS = {
    products: 'kalos_products',
    users: 'kalos_users',
    session: 'kalos_session',
    cart: 'kalos_cart',
    orders: 'kalos_orders',
    messages: 'kalos_messages',
    wishlist: 'kalos_wishlist',
    settings: 'kalos_settings'
  };

  var DEFAULT_SETTINGS = {
    storeName: "Kalo's Business",
    currency: 'CDF',
    heroTitle: "L'élégance au quotidien",
    heroSubtitle: 'Une sélection raffinée de pièces modernes, choisies pour vous accompagner partout.',
    email: 'contact@kalosbusiness.com',
    phone: '+243 81 000 00 00',
    address: 'Kinshasa, République Démocratique du Congo',
    whatsapp: '',
    categories: []
  };

  var SEED_PRODUCTS = [
    { id: 'p1', name: 'Sneakers Atlas', category: 'Mode', price: 129, oldPrice: 159, stock: 24, art: 'sneaker', badge: 'Best-seller', rating: 4.8, featured: true, description: 'Une silhouette épurée, une semelle confortable et une finition soignée. Le sneaker qui va avec tout.', colors: ['#1c1f26', '#f3efe7', '#b8895a'], sizes: ['38', '39', '40', '41', '42', '43'] },
    { id: 'p2', name: 'Sac Milano', category: 'Accessoires', price: 89, oldPrice: 0, stock: 18, art: 'bag', badge: 'Nouveau', rating: 4.9, featured: true, description: 'Un sac structuré en cuir végétal, avec une bandoulière ajustable et un intérieur spacieux.', colors: ['#8b5e3c', '#20232a', '#d9c3a5'], sizes: ['Unique'] },
    { id: 'p3', name: 'Montre Horizon', category: 'Accessoires', price: 179, oldPrice: 210, stock: 12, art: 'watch', badge: '-15%', rating: 4.7, featured: true, description: 'Un cadran minimaliste, un bracelet en acier et un mouvement précis. Le détail qui change tout.', colors: ['#d9b26b', '#2b2e36'], sizes: ['Unique'] },
    { id: 'p4', name: 'Casque Studio', category: 'Électronique', price: 149, oldPrice: 0, stock: 9, art: 'headphones', badge: 'Nouveau', rating: 4.6, featured: false, description: 'Un son riche et immersif, une réduction de bruit active et jusqu’à 30 heures d’autonomie.', colors: ['#20232a', '#e8e2d6'], sizes: ['Unique'] },
    { id: 'p5', name: 'Lampe Aurore', category: 'Maison', price: 69, oldPrice: 85, stock: 32, art: 'lamp', badge: '', rating: 4.5, featured: true, description: 'Une lumière douce et chaleureuse, parfaite pour un salon, une chambre ou un bureau.', colors: ['#d9b26b', '#f1e9dc'], sizes: ['Unique'] },
    { id: 'p6', name: 'Parfum Éclat', category: 'Beauté', price: 95, oldPrice: 0, stock: 15, art: 'perfume', badge: 'Coup de cœur', rating: 4.9, featured: true, description: 'Un floral-boisié élégant, à la fois frais et enveloppant. 50 ml, fait pour durer.', colors: ['#e6c9a0'], sizes: ['50 ml', '100 ml'] },
    { id: 'p7', name: 'Veste Nomade', category: 'Mode', price: 159, oldPrice: 199, stock: 7, art: 'jacket', badge: '-20%', rating: 4.7, featured: false, description: 'Une veste légère et déperlante, idéale pour les mi-saisons et les escapades.', colors: ['#2f3a3f', '#8b5e3c'], sizes: ['S', 'M', 'L', 'XL'] },
    { id: 'p8', name: 'Fauteuil Cosy', category: 'Maison', price: 249, oldPrice: 0, stock: 5, art: 'chair', badge: '', rating: 4.8, featured: false, description: 'Un fauteuil au design scandinave, confortable et facile à intégrer dans tout intérieur.', colors: ['#a97c50', '#3a3f4a'], sizes: ['Unique'] },
    { id: 'p9', name: 'Appareil Photo Retro', category: 'Électronique', price: 399, oldPrice: 449, stock: 4, art: 'camera', badge: 'Édition limitée', rating: 4.9, featured: true, description: 'Un boîtier compact au style rétro, avec capteur haute résolution et objectif polyvalent.', colors: ['#1c1f26', '#d9b26b'], sizes: ['Unique'] },
    { id: 'p10', name: 'Lunettes Solaire', category: 'Accessoires', price: 75, oldPrice: 0, stock: 21, art: 'sunglasses', badge: '', rating: 4.4, featured: false, description: 'Des verres teintés et une monture légère pour un style assuré toute l’année.', colors: ['#1c1f26', '#b8895a'], sizes: ['Unique'] }
  ];

  var SEED_USERS = [
    { id: 'u-admin', name: 'Administrateur', email: 'admin@kalos.com', password: 'admin123', role: 'admin' },
    { id: 'u-demo', name: 'Client Démo', email: 'client@kalos.com', password: 'client123', role: 'customer' }
  ];

  function read(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) { /* stockage indisponible */ }
    return value;
  }

  function copy(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function getSettings() {
    var saved = read(KEYS.settings, {});
    return Object.assign({}, DEFAULT_SETTINGS, saved);
  }

  function saveSettings(value) {
    return write(KEYS.settings, value);
  }

  function getProducts() {
    var list = read(KEYS.products, null);
    if (!Array.isArray(list) || !list.length) {
      list = copy(SEED_PRODUCTS);
      write(KEYS.products, list);
    }
    return list;
  }

  function saveProducts(list) {
    return write(KEYS.products, list);
  }

  function getUsers() {
    var list = read(KEYS.users, null);
    if (!Array.isArray(list) || !list.length) {
      list = copy(SEED_USERS);
      write(KEYS.users, list);
      return list;
    }
    // Migration : garantir la présence du compte client de démonstration.
    if (!list.some(function (u) { return u.email === 'client@kalos.com'; })) {
      list.push({ id: 'u-demo', name: 'Client Démo', email: 'client@kalos.com', password: 'client123', role: 'customer' });
      write(KEYS.users, list);
    }
    return list;
  }

  function saveUsers(list) {
    return write(KEYS.users, list);
  }

  function getSession() {
    var id = read(KEYS.session, null);
    if (!id) return null;
    return getUsers().find(function (u) { return u.id === id; }) || null;
  }

  function setSession(id) {
    return write(KEYS.session, id);
  }

  function clearSession() {
    return write(KEYS.session, null);
  }

  function register(name, email, password) {
    var users = getUsers();
    if (users.some(function (u) { return u.email.toLowerCase() === email.toLowerCase(); })) {
      return { error: 'Cette adresse e-mail est déjà utilisée.' };
    }
    var user = { id: uid('u'), name: name, email: email, password: password, role: 'customer' };
    users.push(user);
    saveUsers(users);
    setSession(user.id);
    return { user: user };
  }

  function login(email, password) {
    var user = getUsers().find(function (u) {
      return u.email.toLowerCase() === email.toLowerCase() && u.password === password;
    });
    if (!user) return { error: 'Identifiants incorrects.' };
    setSession(user.id);
    return { user: user };
  }

  function getCart() {
    return read(KEYS.cart, []);
  }

  function saveCart(list) {
    return write(KEYS.cart, list);
  }

  function getOrders() {
    return read(KEYS.orders, []);
  }

  function saveOrders(list) {
    return write(KEYS.orders, list);
  }

  function getMessages() {
    return read(KEYS.messages, []);
  }

  function saveMessages(list) {
    return write(KEYS.messages, list);
  }

  function getWishlist() {
    return read(KEYS.wishlist, []);
  }

  function saveWishlist(list) {
    return write(KEYS.wishlist, list);
  }

  function addMessage(message) {
    var list = getMessages();
    var item = Object.assign({
      id: uid('m'),
      date: new Date().toISOString(),
      read: false
    }, message);
    list.push(item);
    saveMessages(list);
    return item;
  }

  function formatPrice(value) {
    var settings = getSettings();
    var code = settings.currency || 'CDF';
    var locale = code === 'USD' ? 'en-US' : (code === 'GBP' ? 'en-GB' : 'fr-FR');
    var noDecimals = code === 'XOF' || code === 'CDF';
    try {
      var formatted = new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: code,
        maximumFractionDigits: noDecimals ? 0 : 2
      }).format(Number(value) || 0);
      // Affichage voulu : "FC" pour le franc congolais au lieu du code ISO "CDF".
      return formatted.replace(/CDF/g, 'FC');
    } catch (e) {
      return (Number(value) || 0).toFixed(noDecimals ? 0 : 2) + ' ' + (code === 'CDF' ? 'FC' : code);
    }
  }

  function formatDate(value, withTime) {
    try {
      return new Intl.DateTimeFormat('fr-FR', withTime
        ? { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
        : { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value));
    } catch (e) {
      return String(value);
    }
  }

  function resetDemo() {
    Object.keys(KEYS).forEach(function (k) { global.localStorage.removeItem(KEYS[k]); });
  }

  global.KALOS = {
    KEYS: KEYS,
    DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    settings: getSettings,
    saveSettings: saveSettings,
    products: getProducts,
    saveProducts: saveProducts,
    users: getUsers,
    saveUsers: saveUsers,
    session: getSession,
    setSession: setSession,
    clearSession: clearSession,
    register: register,
    login: login,
    cart: getCart,
    saveCart: saveCart,
    orders: getOrders,
    saveOrders: saveOrders,
    messages: getMessages,
    saveMessages: saveMessages,
    wishlist: getWishlist,
    saveWishlist: saveWishlist,
    addMessage: addMessage,
    formatPrice: formatPrice,
    formatDate: formatDate,
    uid: uid,
    resetDemo: resetDemo
  };
})(window);
