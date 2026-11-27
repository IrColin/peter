/* Illustrations produits générées en SVG (aucune image externe requise) */
(function (global) {
  'use strict';

  var PALETTES = {
    sneaker: ['#e9e2d6', '#cbb89a'],
    bag: ['#efe3d4', '#d5b79a'],
    watch: ['#e4e7eb', '#c3cbd6'],
    headphones: ['#e2e6ea', '#bfc8d2'],
    lamp: ['#f4ead8', '#dfc69c'],
    perfume: ['#f4e5da', '#dcbda8'],
    jacket: ['#e5e9e6', '#bcc8bf'],
    chair: ['#eee4d7', '#cdb79c'],
    camera: ['#e3e6ea', '#bfc6cf'],
    sunglasses: ['#efe6d8', '#d6c09c'],
    default: ['#ece8e1', '#cfc6b8']
  };

  var SHAPES = {
    sneaker: '<path d="M170 520c55-8 96-34 126-84l52 22c34 42 76 62 138 70 24 3 40 16 43 38l3 24H168z" fill="#fbfaf7"/><path d="M160 562h472v22c0 14-11 25-25 25H185c-14 0-25-11-25-25z" fill="#2a2d35"/><path d="M312 452l46 20m-32-38 46 20m-30-40 44 20" stroke="#b9b2a5" stroke-width="9" stroke-linecap="round"/><path d="M170 520c55-8 96-34 126-84" stroke="#d9b26b" stroke-width="8" fill="none"/>',
    bag: '<path d="M300 320c0-46 34-80 80-80h40c46 0 80 34 80 80" stroke="#5d4632" stroke-width="22" fill="none"/><path d="M250 330h300l26 250c2 20-13 38-33 38H257c-20 0-35-18-33-38z" fill="#8b5e3c"/><path d="M250 330h300l8 72H242z" fill="#a3724c"/><rect x="372" y="438" width="56" height="42" rx="10" fill="#d9b26b"/>',
    watch: '<path d="M360 130h80l16 150h-112z" fill="#3a3e47"/><path d="M360 670h80l16-150h-112z" fill="#3a3e47"/><circle cx="400" cy="400" r="142" fill="#d9b26b"/><circle cx="400" cy="400" r="118" fill="#20242c"/><circle cx="400" cy="400" r="96" fill="none" stroke="#4b505b" stroke-width="3"/><path d="M400 330v72l50 30" stroke="#f3dfb6" stroke-width="10" stroke-linecap="round" fill="none"/><circle cx="400" cy="400" r="8" fill="#f3dfb6"/>',
    headphones: '<path d="M210 430v-40c0-105 85-190 190-190s190 85 190 190v40" stroke="#262a32" stroke-width="42" fill="none" stroke-linecap="round"/><rect x="160" y="400" width="110" height="180" rx="52" fill="#343943"/><rect x="530" y="400" width="110" height="180" rx="52" fill="#343943"/><rect x="182" y="424" width="66" height="132" rx="33" fill="#4a505c"/><rect x="552" y="424" width="66" height="132" rx="33" fill="#4a505c"/>',
    lamp: '<path d="M280 300h240l70 180H210z" fill="#d9b26b"/><path d="M300 300c0-66 44-118 100-118s100 52 100 118" fill="#f0d9a8"/><rect x="386" y="480" width="28" height="150" rx="8" fill="#6e5a3c"/><path d="M310 630h180" stroke="#6e5a3c" stroke-width="22" stroke-linecap="round"/><path d="M210 480h380" stroke="#b98f4e" stroke-width="8" stroke-linecap="round"/>',
    perfume: '<rect x="310" y="220" width="180" height="98" rx="16" fill="#6e5a3c"/><rect x="336" y="180" width="128" height="52" rx="10" fill="#d9b26b"/><path d="M290 318h220c26 0 46 21 46 47v235c0 26-20 47-46 47H290c-26 0-46-21-46-47V365c0-26 20-47 46-47z" fill="#f7f1e7"/><rect x="300" y="410" width="200" height="130" rx="12" fill="#e4cdae"/><text x="400" y="480" font-family="Georgia,serif" font-size="30" fill="#6e5a3c" text-anchor="middle" letter-spacing="4">KALO</text>',
    jacket: '<path d="M310 210l90 40 90-40 110 80-50 130-40-16v276H290V404l-40 16-50-130z" fill="#3d4a50"/><path d="M400 250v420" stroke="#263137" stroke-width="8"/><path d="M310 210l90 40-60 70-70-40zM490 210l-90 40 60 70 70-40z" fill="#4b5a61"/><circle cx="428" cy="380" r="7" fill="#d9b26b"/><circle cx="428" cy="440" r="7" fill="#d9b26b"/><circle cx="428" cy="500" r="7" fill="#d9b26b"/>',
    chair: '<path d="M270 210c0-33 27-60 60-60h140c33 0 60 27 60 60v200c0 22-18 40-40 40H310c-22 0-40-18-40-40z" fill="#a97c50"/><path d="M240 450h320c22 0 40 18 40 40v30H200v-30c0-22 18-40 40-40z" fill="#c79768"/><path d="M240 520l-24 130m344-130 24 130" stroke="#6e5a3c" stroke-width="20" stroke-linecap="round"/><path d="M310 250h180v120H310z" fill="none" stroke="#e4c9a5" stroke-width="8"/>',
    camera: '<rect x="180" y="270" width="440" height="280" rx="40" fill="#242830"/><rect x="250" y="232" width="160" height="52" rx="14" fill="#3a3f49"/><rect x="560" y="320" width="70" height="34" rx="10" fill="#d9b26b"/><circle cx="400" cy="410" r="118" fill="#15181d"/><circle cx="400" cy="410" r="94" fill="#3b424e"/><circle cx="400" cy="410" r="68" fill="#1d2430"/><circle cx="370" cy="378" r="22" fill="#78879b" opacity=".75"/><circle cx="400" cy="410" r="118" fill="none" stroke="#d9b26b" stroke-width="6"/>',
    sunglasses: '<path d="M130 330c0-24 20-44 44-44h110c24 0 44 20 44 44 0 48-36 118-99 118s-99-70-99-118z" fill="#262a33"/><path d="M472 330c0-24 20-44 44-44h110c24 0 44 20 44 44 0 48-36 118-99 118s-99-70-99-118z" fill="#262a33"/><path d="M328 320c24-16 120-16 144 0" stroke="#d9b26b" stroke-width="14" fill="none"/><path d="M130 314L78 290m592 24 52-24" stroke="#d9b26b" stroke-width="12" stroke-linecap="round"/>',
    default: '<circle cx="400" cy="400" r="150" fill="#fff" opacity=".55"/><path d="M400 250l150 260H250z" fill="#d9b26b"/>'
  };

  var ARTS = Object.keys(SHAPES);

  function image(art, label) {
    var palette = PALETTES[art] || PALETTES.default;
    var shape = SHAPES[art] || SHAPES.default;
    var safeLabel = String(label || '').replace(/[<>&]/g, '').slice(0, 22).toUpperCase();
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">' +
      '<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + palette[0] + '"/><stop offset="1" stop-color="' + palette[1] + '"/>' +
      '</linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#fff" stop-opacity=".75"/>' +
      '<stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="800" height="800" fill="url(#bg)"/>' +
      '<circle cx="620" cy="180" r="280" fill="url(#glow)"/>' +
      '<circle cx="130" cy="660" r="190" fill="#fff" opacity=".18"/>' +
      '<ellipse cx="400" cy="680" rx="220" ry="26" fill="#000" opacity=".08"/>' +
      shape +
      '<text x="400" y="748" font-family="Arial,sans-serif" font-size="20" letter-spacing="6" fill="#4a463f" opacity=".55" text-anchor="middle">' + safeLabel + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  global.KALOS_ART = { image: image, arts: ARTS };
})(window);
