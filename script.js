/* ============================================================
   LUMEN & CO. — THREE.JS 3D ANIMATED BACKGROUND
   ============================================================ */

import * as THREE from 'three';

const canvas = document.getElementById('bg');
const isMobile = window.innerWidth < 768;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 200);
camera.position.set(0, 0, 9);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true
});

renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);

scene.add(new THREE.AmbientLight(0x8fa2ff, 0.55));

const dir = new THREE.DirectionalLight(0xffffff, 1.1);
dir.position.set(4, 6, 8);
scene.add(dir);

const pBrand = new THREE.PointLight(0x6d5cff, 140, 70);
pBrand.position.set(-9, 5, 7);
scene.add(pBrand);

const pMint = new THREE.PointLight(0x00d4aa, 110, 70);
pMint.position.set(9, -6, 5);
scene.add(pMint);

const pAmber = new THREE.PointLight(0xffab2e, 70, 60);
pAmber.position.set(0, -8, 6);
scene.add(pAmber);

/* CENTRAL CRYSTAL */
const crystal = new THREE.Mesh(
  new THREE.IcosahedronGeometry(2.1, 0),
  new THREE.MeshStandardMaterial({
    color: 0x11131f,
    metalness: 1,
    roughness: 0.16,
    flatShading: true
  })
);
scene.add(crystal);

/* WIREFRAME SHELL */
const shell = new THREE.Mesh(
  new THREE.IcosahedronGeometry(3.05, 1),
  new THREE.MeshBasicMaterial({
    color: 0x6d5cff,
    wireframe: true,
    transparent: true,
    opacity: 0.13
  })
);
scene.add(shell);

/* ORBIT RINGS */
const rings = new THREE.Group();

for (let i = 0; i < 3; i++) {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.6 + i * 0.6, 0.0075, 6, 140),
    new THREE.MeshBasicMaterial({
      color: i % 2 ? 0x00d4aa : 0x6d5cff,
      transparent: true,
      opacity: 0.45 - i * 0.08
    })
  );

  ring.rotation.x = Math.PI / 2 + i * 0.42;
  ring.rotation.y = i * 0.6;
  rings.add(ring);
}

scene.add(rings);

/* PARTICLES */
const COUNT = isMobile ? 550 : 1500;
const pos = new Float32Array(COUNT * 3);

for (let i = 0; i < COUNT; i++) {
  pos[i * 3] = (Math.random() - 0.5) * 44;
  pos[i * 3 + 1] = (Math.random() - 0.5) * 30;
  pos[i * 3 + 2] = (Math.random() - 0.5) * 34 - 6;
}

const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

const particles = new THREE.Points(
  pGeo,
  new THREE.PointsMaterial({
    color: 0xa9b6ff,
    size: 0.045,
    transparent: true,
    opacity: 0.75,
    depthWrite: false
  })
);

scene.add(particles);

/* FLOATING SHAPES */
const floaters = [];

const geos = [
  new THREE.OctahedronGeometry(0.42),
  new THREE.TetrahedronGeometry(0.5),
  new THREE.TorusGeometry(0.34, 0.11, 8, 22),
  new THREE.BoxGeometry(0.5, 0.5, 0.5)
];

const cols = [0x6d5cff, 0x00d4aa, 0xffab2e, 0xff6b81];

for (let i = 0; i < (isMobile ? 5 : 9); i++) {
  const color = cols[i % cols.length];

  const mesh = new THREE.Mesh(
    geos[i % geos.length],
    new THREE.MeshStandardMaterial({
      color,
      metalness: 0.7,
      roughness: 0.28,
      emissive: color,
      emissiveIntensity: 0.35
    })
  );

  const angle = (i / 9) * Math.PI * 2;
  const radius = 5.2 + Math.random() * 2.6;

  mesh.position.set(
    Math.cos(angle) * radius,
    (Math.random() - 0.5) * 8,
    Math.sin(angle) * radius * 0.55 - 2
  );

  mesh.userData = {
    angle,
    radius,
    speed: 0.12 + Math.random() * 0.2,
    yBase: mesh.position.y,
    bob: Math.random() * Math.PI * 2
  };

  floaters.push(mesh);
  scene.add(mesh);
}

const mouse = { x: 0, y: 0 };
const target = { x: 0, y: 0 };
let scrollY = 0;

addEventListener('mousemove', (e) => {
  mouse.x = (e.clientX / innerWidth) * 2 - 1;
  mouse.y = (e.clientY / innerHeight) * 2 - 1;
});

addEventListener('scroll', () => {
  scrollY = window.scrollY /
    Math.max(1, document.body.scrollHeight - innerHeight);
}, { passive: true });

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
});

const clock = new THREE.Clock();

function animate() {
  const t = clock.getElapsedTime();

  target.x += (mouse.x - target.x) * 0.05;
  target.y += (mouse.y - target.y) * 0.05;

  crystal.rotation.y = t * 0.28 + target.x * 0.5;
  crystal.rotation.x = t * 0.16 + target.y * 0.4;
  crystal.position.y = Math.sin(t * 0.8) * 0.22 - scrollY * 2;

  shell.rotation.y = -t * 0.13;
  shell.rotation.z = t * 0.07;
  shell.position.y = crystal.position.y;

  rings.rotation.y = t * 0.2 + target.x * 0.25;
  rings.rotation.x = target.y * 0.2;
  rings.position.y = crystal.position.y;

  particles.rotation.y = t * 0.025;
  particles.rotation.x = target.y * 0.06;

  floaters.forEach((m) => {
    const d = m.userData;

    d.angle += d.speed * 0.006;

    m.position.x = Math.cos(d.angle) * d.radius;
    m.position.z = Math.sin(d.angle) * d.radius * 0.55 - 2;
    m.position.y = d.yBase + Math.sin(t * 0.7 + d.bob) * 0.55;

    m.rotation.x += 0.006;
    m.rotation.y += 0.009;
  });

  camera.position.x += (target.x * 1.1 - camera.position.x) * 0.04;
  camera.position.y += (-target.y * 0.8 + scrollY * 3 - camera.position.y) * 0.04;

  camera.lookAt(0, crystal.position.y * 0.4, 0);

  pBrand.intensity = 130 + Math.sin(t * 1.4) * 30;
  pMint.intensity = 100 + Math.cos(t * 1.1) * 28;
  pAmber.intensity = 65 + Math.sin(t * 1.8) * 18;

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();


/* ============================================================
   STORE LOGIC — DATA, ROUTER, ALL PAGES
   ============================================================ */

/* IMAGE HELPERS */
const IMG = (id, w = 900) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;


/* CATEGORIES */
const CATEGORIES = [
  {
    slug: 'apparel',
    name: 'Apparel',
    tagline: 'Everyday essentials',
    image: IMG('1521572163474-6864f9cf17ab')
  },
  {
    slug: 'footwear',
    name: 'Footwear',
    tagline: 'Built for the city',
    image: IMG('1542291026-7eec264c27ff')
  },
  {
    slug: 'tech',
    name: 'Tech',
    tagline: 'Sound & signal',
    image: IMG('1505740420928-5e560c06d30e')
  },
  {
    slug: 'accessories',
    name: 'Accessories',
    tagline: 'Finish the look',
    image: IMG('1523275335684-37898b6baf30')
  },
  {
    slug: 'home',
    name: 'Home',
    tagline: 'Warm minimal living',
    image: IMG('1585386959984-a4155224a1ad')
  },
  {
    slug: 'beauty',
    name: 'Beauty',
    tagline: 'Skin first',
    image: IMG('1620916566398-39f1143ab7be')
  }
];


/* PRODUCTS */
const PRODUCTS = [

  /* APPAREL */
  {
    id: 'nebula-tee',
    name: 'Nebula Oversized Tee',
    category: 'apparel',
    price: 38,
    oldPrice: 52,
    badge: 'Bestseller',
    badgeClass: '',
    rating: 4.8,
    reviews: 124,
    stock: 34,
    desc: 'Heavyweight 240gsm cotton with a boxy fit, dropped shoulders and a soft hand-feel. Pre-shrunk and garment-dyed for a lived-in look from day one.',
    features: [
      '100% organic cotton',
      'Boxy oversized fit',
      'Garment-dyed',
      'Machine wash cold'
    ],
    variants: {
      Size: ['S', 'M', 'L', 'XL'],
      Color: ['Black', 'Bone', 'Navy']
    },
    images: [
      IMG('1521572163474-6864f9cf17ab'),
      IMG('1503341504253-dff4815485f1'),
      IMG('1576566588028-4147f3842f27')
    ]
  },

  {
    id: 'drift-hoodie',
    name: 'Drift Heavy Hoodie',
    category: 'apparel',
    price: 72,
    oldPrice: 92,
    badge: 'New',
    badgeClass: 'mint',
    rating: 4.7,
    reviews: 88,
    stock: 21,
    desc: 'A 420gsm brushed-back fleece hoodie with a double-layer hood, kangaroo pocket and ribbed cuffs. Warm without the bulk.',
    features: [
      '420gsm brushed fleece',
      'Double-layer hood',
      'Ribbed cuffs & hem',
      'Unisex fit'
    ],
    variants: {
      Size: ['S', 'M', 'L', 'XL', 'XXL'],
      Color: ['Charcoal', 'Sand', 'Forest']
    },
    images: [
      IMG('1556821840-3a63f95609a7'),
      IMG('1521572163474-6864f9cf17ab'),
      IMG('1591047139829-d91aecb6caea')
    ]
  },

  {
    id: 'terrain-jacket',
    name: 'Terrain Shell Jacket',
    category: 'apparel',
    price: 138,
    oldPrice: 175,
    badge: 'Limited',
    badgeClass: 'gold',
    rating: 4.6,
    reviews: 47,
    stock: 12,
    desc: 'A lightweight 3-layer shell with taped seams, a storm hood and pit zips. Packs down into its own pocket.',
    features: [
      '3-layer waterproof shell',
      'Taped seams',
      'Packs into pocket',
      'Adjustable storm hood'
    ],
    variants: {
      Size: ['S', 'M', 'L', 'XL'],
      Color: ['Black', 'Slate', 'Amber']
    },
    images: [
      IMG('1591047139829-d91aecb6caea'),
      IMG('1551028719-00167b16eac5'),
      IMG('1544022613-e87ca75a784a')
    ]
  },

  /* FOOTWEAR */
  {
    id: 'flux-runner',
    name: 'Flux Runner Sneaker',
    category: 'footwear',
    price: 96,
    oldPrice: 120,
    badge: 'Bestseller',
    badgeClass: '',
    rating: 4.7,
    reviews: 186,
    stock: 40,
    desc: 'A lightweight everyday runner with a knit upper, cushioned midsole and a grippy outsole. Built for long city days.',
    features: [
      'Breathable knit upper',
      'Cushioned EVA midsole',
      'Rubber outsole',
      'True to size'
    ],
    variants: {
      Size: ['7', '8', '9', '10', '11', '12'],
      Color: ['Coral', 'Black', 'White']
    },
    images: [
      IMG('1542291026-7eec264c27ff'),
      IMG('1549298916-b41d501d3772'),
      IMG('1600185365483-26d7a4cc7519')
    ]
  },

  {
    id: 'court-low',
    name: 'Court Low Leather',
    category: 'footwear',
    price: 110,
    oldPrice: 140,
    badge: 'New',
    badgeClass: 'mint',
    rating: 4.5,
    reviews: 64,
    stock: 18,
    desc: 'A clean low-top in full-grain leather with a cupsole and a padded collar. Dresses up or down without trying.',
    features: [
      'Full-grain leather upper',
      'Cupsole construction',
      'Padded collar',
      'Removable insole'
    ],
    variants: {
      Size: ['7', '8', '9', '10', '11', '12'],
      Color: ['White', 'Black', 'Cream']
    },
    images: [
      IMG('1608231387042-66d1773070a5'),
      IMG('1595950653106-6c9ebd614d3a'),
      IMG('1549298916-b41d501d3772')
    ]
  },

  {
    id: 'trail-mid',
    name: 'Trail Mid GTX',
    category: 'footwear',
    price: 128,
    oldPrice: 160,
    badge: 'Limited',
    badgeClass: 'gold',
    rating: 4.6,
    reviews: 39,
    stock: 9,
    desc: 'A mid-cut trail shoe with a waterproof membrane, rock plate and aggressive lugs. Made for wet weekends.',
    features: [
      'Waterproof membrane',
      'Rock plate underfoot',
      '5mm lugs',
      'Mid-cut ankle support'
    ],
    variants: {
      Size: ['7', '8', '9', '10', '11', '12'],
      Color: ['Olive', 'Black', 'Rust']
    },
    images: [
      IMG('1600185365483-26d7a4cc7519'),
      IMG('1542291026-7eec264c27ff'),
      IMG('1595950653106-6c9ebd614d3a')
    ]
  },

  /* TECH */
  {
    id: 'aero-headphones',
    name: 'Aero Wireless Headphones',
    category: 'tech',
    price: 128,
    oldPrice: 160,
    badge: 'Top rated',
    badgeClass: 'gold',
    rating: 4.9,
    reviews: 203,
    stock: 26,
    desc: 'Active noise cancellation, 40-hour battery and a foldable design. Warm low-end with a clean, honest midrange.',
    features: [
      'Active noise cancellation',
      '40h battery life',
      'USB-C fast charge',
      'Foldable + hard case'
    ],
    variants: {
      Color: ['Midnight', 'Sand', 'Mint']
    },
    images: [
      IMG('1505740420928-5e560c06d30e'),
      IMG('1484704849700-f032a568e944'),
      IMG('1546435770-a3e426bf472b')
    ]
  },

  {
    id: 'pulse-mini',
    name: 'Pulse Mini Speaker',
    category: 'tech',
    price: 58,
    oldPrice: 74,
    badge: 'Sale',
    badgeClass: 'coral',
    rating: 4.4,
    reviews: 98,
    stock: 52,
    desc: 'Pocket-sized Bluetooth speaker with surprisingly full sound, IPX5 water resistance and 12-hour battery.',
    features: [
      'Bluetooth 5.3',
      '12h battery',
      'IPX5 water resistant',
      'USB-C charging'
    ],
    variants: {
      Color: ['Black', 'Mint', 'Coral']
    },
    images: [
      IMG('1608043152269-423dbba4e7e1'),
      IMG('1589003077984-894e133dabab'),
      IMG('1545454675-3531b543be5d')
    ]
  },

  {
    id: 'halo-keyboard',
    name: 'Halo Mechanical Keyboard',
    category: 'tech',
    price: 94,
    oldPrice: 118,
    badge: 'New',
    badgeClass: 'mint',
    rating: 4.7,
    reviews: 71,
    stock: 15,
    desc: 'A 75% hot-swappable mechanical keyboard with gasket mounting, PBT keycaps and per-key RGB.',
    features: [
      '75% hot-swap layout',
      'Gasket mount',
      'PBT keycaps',
      'Per-key RGB'
    ],
    variants: {
      Switch: ['Linear', 'Tactile', 'Clicky'],
      Color: ['Black', 'White']
    },
    images: [
      IMG('1587829741301-dc798b83add3'),
      IMG('1511707171634-5f897ff02aa9'),
      IMG('1523275335684-37898b6baf30')
    ]
  },

  /* ACCESSORIES */
  {
    id: 'orbit-watch',
    name: 'Orbit Steel Watch',
    category: 'accessories',
    price: 145,
    oldPrice: 180,
    badge: 'Limited',
    badgeClass: 'gold',
    rating: 4.6,
    reviews: 74,
    stock: 11,
    desc: 'A minimal stainless steel watch with a brushed case, sapphire crystal and a quick-release strap.',
    features: [
      '316L stainless steel',
      'Sapphire crystal',
      '5 ATM water resistance',
      'Quick-release strap'
    ],
    variants: {
      Strap: ['Leather', 'Steel', 'Nylon'],
      Color: ['Silver', 'Black']
    },
    images: [
      IMG('1523275335684-37898b6baf30'),
      IMG('1524805444758-089113d48a6d'),
      IMG('1539874754764-5a96559165b0')
    ]
  },

  {
    id: 'transit-backpack',
    name: 'Transit Utility Backpack',
    category: 'accessories',
    price: 88,
    oldPrice: 110,
    badge: 'Bestseller',
    badgeClass: '',
    rating: 4.8,
    reviews: 156,
    stock: 33,
    desc: 'A 22L everyday backpack with a padded laptop sleeve, water-resistant shell and hidden side pockets.',
    features: [
      '22L capacity',
      'Fits 16" laptop',
      'Water-resistant shell',
      'Luggage pass-through'
    ],
    variants: {
      Color: ['Black', 'Olive', 'Coral']
    },
    images: [
      IMG('1553062407-98eeb64c6a62'),
      IMG('1581605405669-fcdf81165afa'),
      IMG('1547949003-9792a18a2601')
    ]
  },

  {
    id: 'halo-sunglasses',
    name: 'Halo Sunglasses',
    category: 'accessories',
    price: 64,
    oldPrice: 82,
    badge: 'New',
    badgeClass: 'mint',
    rating: 4.5,
    reviews: 52,
    stock: 29,
    desc: 'Acetate frames with polarized lenses and a slim profile. Comes with a hard case and cleaning cloth.',
    features: [
      'Polarized lenses',
      'Acetate frame',
      'UV400 protection',
      'Hard case included'
    ],
    variants: {
      Color: ['Black', 'Tortoise', 'Clear']
    },
    images: [
      IMG('1572635196237-14b3f281503f'),
      IMG('1511499767150-a48a237f0083'),
      IMG('1577803645773-f96470509666')
    ]
  },

  /* HOME */
  {
    id: 'ember-candle',
    name: 'Ember Soy Candle',
    category: 'home',
    price: 42,
    oldPrice: 54,
    badge: 'Bestseller',
    badgeClass: '',
    rating: 4.7,
    reviews: 91,
    stock: 44,
    desc: 'Hand-poured soy candle with notes of cedar, smoked vanilla and black pepper. 55-hour burn time.',
    features: [
      '100% soy wax',
      '55-hour burn',
      'Cotton wick',
      'Reusable glass vessel'
    ],
    variants: {
      Scent: ['Cedar & Smoke', 'Fig & Moss', 'Amber Noir']
    },
    images: [
      IMG('1592914610354-fd354ea45e48'),
      IMG('1585386959984-a4155224a1ad'),
      IMG('1513506003901-1e6a229e2d15')
    ]
  },

  {
    id: 'ember-fragrance',
    name: 'Ember No. 04 Fragrance',
    category: 'home',
    price: 72,
    oldPrice: 90,
    badge: 'Limited',
    badgeClass: 'gold',
    rating: 4.7,
    reviews: 61,
    stock: 17,
    desc: 'A warm, smoky fragrance with notes of amber, cedar and black pepper. 50ml eau de parfum.',
    features: [
      '50ml eau de parfum',
      'Amber + cedar + pepper',
      'Unisex',
      'Recyclable glass bottle'
    ],
    variants: {
      Size: ['50ml', '100ml']
    },
    images: [
      IMG('1585386959984-a4155224a1ad'),
      IMG('1594035910387-fea47794261f'),
      IMG('1592914610354-fd354ea45e48')
    ]
  },

  {
    id: 'glow-lamp',
    name: 'Glow Table Lamp',
    category: 'home',
    price: 86,
    oldPrice: 105,
    badge: 'New',
    badgeClass: 'mint',
    rating: 4.5,
    reviews: 38,
    stock: 20,
    desc: 'A dimmable table lamp with a linen shade and a warm 2700K bulb included. Touch-control base.',
    features: [
      'Dimmable touch base',
      'Linen shade',
      '2700K warm bulb included',
      '1.8m fabric cord'
    ],
    variants: {
      Color: ['Bone', 'Olive', 'Terracotta']
    },
    images: [
      IMG('1493663284031-b7e3aefcae8e'),
      IMG('1519710164239-da123dc03ef4'),
      IMG('1513506003901-1e6a229e2d15')
    ]
  },

  /* BEAUTY */
  {
    id: 'glow-serum',
    name: 'Glow Vitamin C Serum',
    category: 'beauty',
    price: 54,
    oldPrice: 68,
    badge: 'Bestseller',
    badgeClass: '',
    rating: 4.8,
    reviews: 142,
    stock: 60,
    desc: 'A 15% vitamin C serum with ferulic acid and hyaluronic acid. Brightens, smooths and hydrates without stickiness.',
    features: [
      '15% vitamin C',
      'Ferulic + hyaluronic acid',
      'Fragrance-free',
      '30ml amber glass'
    ],
    variants: {
      Size: ['30ml', '50ml']
    },
    images: [
      IMG('1620916566398-39f1143ab7be'),
      IMG('1571781926291-c477ebfd024b'),
      IMG('1596462502278-27bfdc403348')
    ]
  },

  {
    id: 'silk-cleanser',
    name: 'Silk Cream Cleanser',
    category: 'beauty',
    price: 36,
    oldPrice: 46,
    badge: 'New',
    badgeClass: 'mint',
    rating: 4.6,
    reviews: 77,
    stock: 48,
    desc: 'A gentle cream cleanser that melts away makeup and SPF without stripping the skin barrier.',
    features: [
      'pH balanced',
      'Ceramides + oat',
      'Non-foaming',
      'Dermatologist tested'
    ],
    variants: {
      Size: ['150ml', '250ml']
    },
    images: [
      IMG('1571781926291-c477ebfd024b'),
      IMG('1608248543803-ba4f8c70ae0b'),
      IMG('1596462502278-27bfdc403348')
    ]
  }
];


/* GALLERY IMAGES */
const GALLERY = [
  { src: IMG('1521572163474-6864f9cf17ab', 800), cat: 'apparel', label: 'Studio — Tee' },
  { src: IMG('1556821840-3a63f95609a7', 800), cat: 'apparel', label: 'Fleece Detail' },
  { src: IMG('1542291026-7eec264c27ff', 800), cat: 'footwear', label: 'Flux Runner' },
  { src: IMG('1608231387042-66d1773070a5', 800), cat: 'footwear', label: 'Court Low' },
  { src: IMG('1505740420928-5e560c06d30e', 800), cat: 'tech', label: 'Aero ANC' },
  { src: IMG('1587829741301-dc798b83add3', 800), cat: 'tech', label: 'Halo Keys' },
  { src: IMG('1523275335684-37898b6baf30', 800), cat: 'accessories', label: 'Orbit Watch' },
  { src: IMG('1553062407-98eeb64c6a62', 800), cat: 'accessories', label: 'Transit Pack' },
  { src: IMG('1572635196237-14b3f281503f', 800), cat: 'accessories', label: 'Halo Shades' },
  { src: IMG('1592914610354-fd354ea45e48', 800), cat: 'home', label: 'Ember Candle' },
  { src: IMG('1585386959984-a4155224a1ad', 800), cat: 'home', label: 'No. 04' },
  { src: IMG('1493663284031-b7e3aefcae8e', 800), cat: 'home', label: 'Glow Lamp' },
  { src: IMG('1620916566398-39f1143ab7be', 800), cat: 'beauty', label: 'Glow Serum' },
  { src: IMG('1571781926291-c477ebfd024b', 800), cat: 'beauty', label: 'Silk Cleanser' },
  { src: IMG('1441986300917-64674bd600d8', 800), cat: 'apparel', label: 'In Store' },
  { src: IMG('1441984904996-e0b6ba687e04', 800), cat: 'apparel', label: 'Our Studio' },
  { src: IMG('1484704849700-f032a568e944', 800), cat: 'tech', label: 'Aero Detail' },
  { src: IMG('1549298916-b41d501d3772', 800), cat: 'footwear', label: 'Sole Study' }
];


/* STATE */
const state = {
  cart: new Map(),
  promo: null,
  lastOrder: null,
  shopFilter: 'all',
  galleryFilter: 'all'
};


/* HELPERS */
const $ = (sel, root = document) => root.querySelector(sel);

const money = (n) =>
  '$' + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, '');

const catBySlug = (slug) =>
  CATEGORIES.find(c => c.slug === slug);

const catName = (slug) =>
  (catBySlug(slug) || {}).name || slug;

const productById = (id) =>
  PRODUCTS.find(p => p.id === id);

const productsByCat = (slug) =>
  PRODUCTS.filter(p => p.category === slug);

function variantLabel(v) {
  return Object.entries(v || {})
    .map(([k, val]) => `${k}: ${val}`)
    .join(' · ') || 'Standard';
}

function defaultVariant(p) {
  const out = {};

  Object.entries(p.variants || {}).forEach(([k, v]) => {
    out[k] = v[0];
  });

  return out;
}

function stars(rating) {
  const full = Math.round(rating);
  return '★★★★★'.slice(0, full) + '☆☆☆☆☆'.slice(0, 5 - full);
}


/* CART CORE */
function cartCount() {
  return [...state.cart.values()]
    .reduce((s, i) => s + i.qty, 0);
}

function cartSubtotal() {
  return [...state.cart.values()]
    .reduce((s, i) => s + i.price * i.qty, 0);
}

function totals() {
  const subtotal = cartSubtotal();
  const discount = state.promo
    ? subtotal * (state.promo.percent / 100)
    : 0;

  const afterDiscount = subtotal - discount;
  const shipping = subtotal === 0 || afterDiscount >= 75 ? 0 : 8;

  return {
    subtotal,
    discount,
    shipping,
    total: afterDiscount + shipping,
    count: cartCount()
  };
}

function addToCart(productId, qty = 1, variant = null) {
  const p = productById(productId);
  if (!p) return;

  const v = variant || defaultVariant(p);
  const label = variantLabel(v);
  const key = productId + '|' + label;

  if (state.cart.has(key)) {
    state.cart.get(key).qty += qty;
  } else {
    state.cart.set(key, {
      key,
      productId: p.id,
      name: p.name,
      price: p.price,
      image: p.images[0],
      qty,
      variantLabel: label
    });
  }

  syncCartUI();
  showToast(`✓ ${p.name} added to cart`);
}

function syncCartUI() {
  const t = totals();

  $('#cartBadge').textContent = t.count;
  $('#cartBadge').classList.toggle('show', t.count > 0);
  $('#cartTotal').textContent = money(t.total);

  renderDrawer();
}

function renderDrawer() {
  const items = [...state.cart.values()];
  const box = $('#cartItems');

  if (!items.length) {
    box.innerHTML =
      '<div class="cart-empty">Your cart is empty.<br>Add something shiny ✨</div>';
    return;
  }

  box.innerHTML = items.map(i => `
    <div class="cart-item">
      <div class="ci-thumb">
        <img src="${i.image}" alt="${i.name}" loading="lazy">
      </div>

      <div class="ci-info">
        <h4>${i.name}</h4>
        <span>${money(i.price)} · ${i.variantLabel}</span>
      </div>

      <div class="ci-qty">
        <button data-action="qty-dec" data-key="${i.key}">−</button>
        <span>${i.qty}</span>
        <button data-action="qty-inc" data-key="${i.key}">+</button>
      </div>
    </div>
  `).join('');
}


/* TOAST / LIGHTBOX / DRAWER */
let toastTimer;

function showToast(msg) {
  const el = $('#toast');

  el.textContent = msg;
  el.classList.add('show');

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    el.classList.remove('show');
  }, 2300);
}

function openDrawer() {
  $('#cartDrawer').classList.add('open');
  $('#cartOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeDrawer() {
  $('#cartDrawer').classList.remove('open');
  $('#cartOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

function openLightbox(src) {
  const lb = $('#lightbox');
  $('#lightboxImg').src = src;
  lb.classList.add('open');
}

function closeLightbox() {
  $('#lightbox').classList.remove('open');
}


/* SHARED COMPONENTS */
function productCard(p) {
  return `
    <article class="product-card">
      <a href="#product/${p.id}" class="p-image">
        <img src="${p.images[0]}" alt="${p.name}" loading="lazy">

        ${p.badge
          ? `<span class="p-badge ${p.badgeClass || ''}">${p.badge}</span>`
          : ''}
      </a>

      <div class="p-body">
        <div class="p-cat">${catName(p.category)}</div>

        <h3><a href="#product/${p.id}">${p.name}</a></h3>

        <div class="p-foot">
          <div class="price">
            ${money(p.price)}
            ${p.oldPrice ? `<small>${money(p.oldPrice)}</small>` : ''}
          </div>

          <button class="add-btn" data-action="add" data-id="${p.id}">
            Add
          </button>
        </div>
      </div>
    </article>
  `;
}

function productGrid(list) {
  if (!list.length) {
    return '<p style="color:var(--muted);margin-top:30px">No products in this category yet.</p>';
  }

  return `
    <div class="product-grid">
      ${list.map(productCard).join('')}
    </div>
  `;
}

function categoryCard(c) {
  const count = productsByCat(c.slug).length;

  return `
    <a href="#category/${c.slug}" class="category-card reveal">
      <img src="${c.image}" alt="${c.name}" loading="lazy">

      <div>
        <h3>${c.name}</h3>
        <span>${count} product${count !== 1 ? 's' : ''}</span>
      </div>
    </a>
  `;
}

function crumbs(items) {
  return `
    <div class="crumbs">
      ${items.map((it, i) =>
        i === items.length - 1
          ? `<span style="color:var(--text)">${it.label}</span>`
          : `<a href="${it.href}">${it.label}</a><i>/</i>`
      ).join('')}
    </div>
  `;
}


/* PAGE: HOME */
function renderHome() {
  const featured = PRODUCTS
    .filter(p => p.badge === 'Bestseller' || p.badge === 'Top rated')
    .slice(0, 4);

  const picks = PRODUCTS.slice(0, 8);

  return `
  <div class="hero">
    <div>
      <div class="eyebrow">New season · Free shipping over $75</div>

      <h1>Objects with <span class="grad">serious energy</span></h1>

      <p class="lead">
        LUMEN &amp; CO. is a small independent store for well-made everyday gear —
        apparel, footwear, tech, accessories, home and beauty. Every page here runs
        on the same immersive 3D backdrop.
      </p>

      <div class="hero-cta">
        <a href="#shop" class="btn btn-primary">Shop all products →</a>
        <a href="#gallery" class="btn btn-ghost">View gallery</a>
      </div>

      <div class="hero-stats">
        <div class="stat"><b data-count="17">0</b><span>Products</span></div>
        <div class="stat"><b data-count="6">0</b><span>Categories</span></div>
        <div class="stat"><b data-count="4">0</b><span>Countries</span></div>
      </div>
    </div>

    <div class="scroll-hint"><i></i> Scroll</div>
  </div>

  <div class="marquee">
    <div class="marquee-track">
      <span>Free Shipping</span><span>New Drops</span><span>Secure Checkout</span><span>30-Day Returns</span>
      <span>Apparel</span><span>Footwear</span><span>Tech</span><span>Accessories</span><span>Home</span><span>Beauty</span>
      <span>Free Shipping</span><span>New Drops</span><span>Secure Checkout</span><span>30-Day Returns</span>
      <span>Apparel</span><span>Footwear</span><span>Tech</span><span>Accessories</span><span>Home</span><span>Beauty</span>
    </div>
  </div>

  <div class="page-wrap">

    <section class="section">
      <div class="reveal">
        <div class="eyebrow">Browse</div>
        <h2 class="section-title">Shop by category</h2>
        <p class="section-sub">Six categories, each with its own page, product grid and image gallery.</p>
      </div>

      <div class="category-grid">
        ${CATEGORIES.map(categoryCard).join('')}
      </div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="reveal" style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap">
        <div>
          <div class="eyebrow">Featured</div>
          <h2 class="section-title">Best sellers</h2>
          <p class="section-sub">The pieces everyone is adding to cart right now.</p>
        </div>

        <a href="#shop" class="btn btn-ghost btn-small">View all →</a>
      </div>

      ${productGrid(featured)}
    </section>

    <section class="section" style="padding-top:0">
      <div class="promo reveal">
        <div>
          <div class="eyebrow">Limited drop</div>
          <h2>Get 15% off your first order.</h2>
          <p>
            Use code <b style="color:var(--mint)">LUMEN10</b> at checkout.
            Join the list for early access to new products and restocks.
          </p>
          <a href="#shop" class="btn btn-primary">Start shopping →</a>
        </div>

        <div class="promo-img">
          <img src="${IMG('1441986300917-64674bd600d8', 1200)}" alt="LUMEN store" />
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="reveal">
        <div class="eyebrow">What people say</div>
        <h2 class="section-title">Reviews</h2>
      </div>

      <div class="testi-grid">
        <div class="testi reveal">
          <div class="stars">★★★★★</div>
          <p>“The hoodie is genuinely the heaviest, best-fitting one I own. Shipping was fast and the packaging was lovely.”</p>
          <div class="who">
            <img src="https://i.pravatar.cc/80?img=12" alt="">
            <div><b>Maya R.</b><span>Verified buyer</span></div>
          </div>
        </div>

        <div class="testi reveal">
          <div class="stars">★★★★★</div>
          <p>“Ordered the Aero headphones and the Flux runners together. Both felt premium — no complaints at all.”</p>
          <div class="who">
            <img src="https://i.pravatar.cc/80?img=33" alt="">
            <div><b>Daniel K.</b><span>Verified buyer</span></div>
          </div>
        </div>

        <div class="testi reveal">
          <div class="stars">★★★★☆</div>
          <p>“The glow serum is the first vitamin C that hasn't irritated my skin. Will be reordering.”</p>
          <div class="who">
            <img src="https://i.pravatar.cc/80?img=47" alt="">
            <div><b>Priya S.</b><span>Verified buyer</span></div>
          </div>
        </div>
      </div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="reveal" style="margin-top:0">
        <div class="eyebrow">More to explore</div>
        <h2 class="section-title">Fresh picks</h2>
      </div>

      ${productGrid(picks)}
    </section>

    <section class="section" style="padding-top:0">
      <div class="newsletter reveal">
        <h2>Join the list</h2>
        <p>Early access to drops, restocks and members-only pricing. No spam, ever.</p>

        <form class="nl-form" data-form="newsletter">
          <input type="email" required placeholder="you@email.com" />
          <button class="btn btn-mint" type="submit">Subscribe</button>
        </form>
      </div>
    </section>

  </div>
  `;
}


/* PAGE: SHOP */
function renderShop() {
  const filters = [
    { slug: 'all', name: 'All' },
    ...CATEGORIES.map(c => ({ slug: c.slug, name: c.name }))
  ];

  const list = state.shopFilter === 'all'
    ? PRODUCTS
    : productsByCat(state.shopFilter);

  return `
  <div class="page-wrap">
    ${crumbs([
      { label: 'Home', href: '#home' },
      { label: 'Shop' }
    ])}

    <section class="section" style="padding-top:26px">
      <div class="reveal">
        <div class="eyebrow">${PRODUCTS.length} products</div>
        <h1 class="page-title">Shop the collection</h1>

        <p class="section-sub">
          Filter by category, open any product for full details,
          then add to cart or buy instantly.
        </p>

        <div class="shop-filters">
          ${filters.map(f => `
            <button
              class="filter-btn ${state.shopFilter === f.slug ? 'active' : ''}"
              data-action="filter-shop"
              data-filter="${f.slug}">
              ${f.name}
            </button>
          `).join('')}
        </div>
      </div>

      ${productGrid(list)}
    </section>
  </div>
  `;
}


/* PAGE: CATEGORY */
function renderCategory(slug) {
  const c = catBySlug(slug);
  if (!c) return renderShop();

  const list = productsByCat(slug);
  const imgs = list.flatMap(p => p.images).slice(0, 9);
  const others = CATEGORIES.filter(x => x.slug !== slug).slice(0, 3);

  return `
  <div class="page-wrap">
    ${crumbs([
      { label: 'Home', href: '#home' },
      { label: 'Shop', href: '#shop' },
      { label: c.name }
    ])}

    <div class="cat-hero reveal">
      <img src="${c.image}" alt="${c.name}">

      <div>
        <div class="eyebrow">${list.length} products</div>
        <h1>${c.name}</h1>

        <p>
          ${c.tagline} — curated pieces from the LUMEN &amp; CO.
          collection, photographed in our studio.
        </p>

        <a href="#shop" class="btn btn-ghost btn-small" style="margin-top:18px">
          ← All products
        </a>
      </div>
    </div>

    <section class="section">
      <div class="reveal">
        <div class="eyebrow">Shop ${c.name}</div>
        <h2 class="section-title">${c.name} products</h2>
      </div>

      ${productGrid(list)}
    </section>

    <section class="section" style="padding-top:0">
      <div class="reveal">
        <div class="eyebrow">More images</div>
        <h2 class="section-title">${c.name} gallery</h2>
        <p class="section-sub">Click any image to view it full size.</p>
      </div>

      <div class="gallery-grid">
        ${imgs.map(src => `
          <button class="gallery-item" data-action="lightbox" data-src="${src}">
            <img src="${src}" alt="${c.name}" loading="lazy">
            <span>${c.name}</span>
          </button>
        `).join('')}
      </div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="reveal">
        <div class="eyebrow">Keep exploring</div>
        <h2 class="section-title">Other categories</h2>
      </div>

      <div class="category-grid">
        ${others.map(categoryCard).join('')}
      </div>
    </section>
  </div>
  `;
}


/* PAGE: GALLERY */
function renderGallery() {
  const filters = [
    { slug: 'all', name: 'All' },
    ...CATEGORIES.map(c => ({ slug: c.slug, name: c.name }))
  ];

  const list = state.galleryFilter === 'all'
    ? GALLERY
    : GALLERY.filter(g => g.cat === state.galleryFilter);

  return `
  <div class="page-wrap">
    ${crumbs([
      { label: 'Home', href: '#home' },
      { label: 'Gallery' }
    ])}

    <section class="section" style="padding-top:26px">
      <div class="reveal">
        <div class="eyebrow">Lookbook</div>
        <h1 class="page-title">Gallery</h1>

        <p class="section-sub">
          Every product shot, studio image and detail photo in one place.
          Click to enlarge.
        </p>

        <div class="shop-filters">
          ${filters.map(f => `
            <button
              class="filter-btn ${state.galleryFilter === f.slug ? 'active' : ''}"
              data-action="filter-gallery"
              data-filter="${f.slug}">
              ${f.name}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="gallery-grid">
        ${list.map(g => `
          <button class="gallery-item" data-action="lightbox" data-src="${g.src}">
            <img src="${g.src}" alt="${g.label}" loading="lazy">
            <span>${g.label}</span>
          </button>
        `).join('')}
      </div>
    </section>
  </div>
  `;
}


/* PAGE: PRODUCT DETAIL */
let pdQty = 1;

function renderProduct(id) {
  const p = productById(id);

  if (!p) {
    return `
      <div class="page-wrap">
        <div class="empty-box" style="margin-top:160px">
          Product not found.
          <a href="#shop" style="color:var(--brand2)">Back to shop →</a>
        </div>
      </div>
    `;
  }

  pdQty = 1;

  const related = PRODUCTS
    .filter(x => x.category === p.category && x.id !== p.id)
    .slice(0, 3);

  const fallback = PRODUCTS
    .filter(x => x.id !== p.id)
    .slice(0, 3);

  const rel = related.length ? related : fallback;

  return `
  <div class="page-wrap">

    ${crumbs([
      { label: 'Home', href: '#home' },
      { label: 'Shop', href: '#shop' },
      { label: catName(p.category), href: `#category/${p.category}` },
      { label: p.name }
    ])}

    <div class="product-detail">

      <div>
        <div class="gallery-main">
          <img id="pdMain" src="${p.images[0]}" alt="${p.name}">
        </div>

        <div class="gallery-thumbs" id="pdThumbs">
          ${p.images.map((src, i) => `
            <button class="${i === 0 ? 'active' : ''}"
              data-action="thumb"
              data-src="${src}">
              <img src="${src}" alt="${p.name} view ${i + 1}">
            </button>
          `).join('')}
        </div>
      </div>

      <div class="pd-info">

        ${p.badge ? `<div class="pd-badge">${p.badge}</div>` : ''}

        <h1>${p.name}</h1>

        <div class="pd-rating">
          <b>★ ${p.rating}</b>
          <span>${p.reviews} reviews</span>
          <span>· ${catName(p.category)}</span>
          <span>· ${p.stock} in stock</span>
        </div>

        <div class="pd-price">
          ${money(p.price)}
          ${p.oldPrice ? `<small>${money(p.oldPrice)}</small>` : ''}
        </div>

        <p class="pd-desc">${p.desc}</p>

        <ul class="pd-features">
          ${p.features.map(f => `<li>${f}</li>`).join('')}
        </ul>

        ${Object.entries(p.variants).map(([name, values]) => `
          <div class="variant-group">
            <label>${name}</label>

            <select data-variant="${name}">
              ${values.map(v => `<option value="${v}">${v}</option>`).join('')}
            </select>
          </div>
        `).join('')}

        <div class="pd-actions">

          <div class="qty-box">
            <button data-action="pd-dec">−</button>
            <span id="pdQty">1</span>
            <button data-action="pd-inc">+</button>
          </div>

          <button class="btn btn-primary"
            data-action="pd-add"
            data-id="${p.id}">
            Add to cart — ${money(p.price)}
          </button>

          <button class="btn btn-mint"
            data-action="pd-buy"
            data-id="${p.id}">
            Buy now →
          </button>

        </div>

        <div class="pd-trust">
          <div><b>✓</b> Free shipping over $75</div>
          <div><b>✓</b> 30-day returns</div>
          <div><b>✓</b> Secure checkout</div>
        </div>

      </div>
    </div>

    <section class="section" style="padding-top:0">
      <div class="reveal">
        <div class="eyebrow">More images</div>
        <h2 class="section-title">${p.name} gallery</h2>
      </div>

      <div class="gallery-grid">
        ${p.images.map(src => `
          <button class="gallery-item" data-action="lightbox" data-src="${src}">
            <img src="${src}" alt="${p.name}" loading="lazy">
            <span>${catName(p.category)}</span>
          </button>
        `).join('')}
      </div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="reveal">
        <div class="eyebrow">You may also like</div>
        <h2 class="section-title">Related products</h2>
      </div>

      ${productGrid(rel)}
    </section>

  </div>
  `;
}


/* PAGE: CART */
function renderCart() {
  const items = [...state.cart.values()];
  const t = totals();

  const listHTML = items.length
    ? `
      <div class="cart-list">
        ${items.map(i => `
          <div class="cart-row">

            <img src="${i.image}" alt="${i.name}" loading="lazy">

            <div>
              <h4>
                <a href="#product/${i.productId}">${i.name}</a>
              </h4>

              <p>${i.variantLabel} · ${money(i.price)} each</p>

              <div class="ci-qty">
                <button data-action="qty-dec" data-key="${i.key}">−</button>
                <span>${i.qty}</span>
                <button data-action="qty-inc" data-key="${i.key}">+</button>
                <button class="rm" data-action="qty-remove" data-key="${i.key}">
                  Remove
                </button>
              </div>
            </div>

            <div class="price">${money(i.price * i.qty)}</div>

          </div>
        `).join('')}
      </div>
    `
    : `
      <div class="empty-box">
        <p>Your cart is empty — nothing to check out yet.</p>
        <a href="#shop" class="btn btn-primary">Shop products →</a>
      </div>
    `;

  return `
  <div class="page-wrap">

    ${crumbs([
      { label: 'Home', href: '#home' },
      { label: 'Cart' }
    ])}

    <section class="section" style="padding-top:26px;padding-bottom:0">
      <div class="reveal">
        <div class="eyebrow">${t.count} item${t.count !== 1 ? 's' : ''}</div>
        <h1 class="page-title">Your cart</h1>
        <p class="section-sub">
          Review your items, adjust quantities, then continue to checkout.
        </p>
      </div>
    </section>

    <div class="cart-layout">

      ${listHTML}

      <div class="cart-summary">
        <h3>Order summary</h3>

        <div class="summary-line">
          <span>Subtotal</span>
          <span>${money(t.subtotal)}</span>
        </div>

        ${t.discount > 0
          ? `<div class="summary-line">
              <span>Discount (${state.promo.code})</span>
              <span class="ok">−${money(t.discount)}</span>
            </div>`
          : ''}

        <div class="summary-line">
          <span>Shipping</span>
          <span>${t.shipping === 0
            ? '<span class="ok">Free</span>'
            : money(t.shipping)}</span>
        </div>

        <div class="summary-line total">
          <span>Total</span>
          <span>${money(t.total)}</span>
        </div>

        <div class="promo-box">
          <input id="promoInput" placeholder="Promo code (LUMEN10)" />
          <button class="btn btn-ghost btn-small" data-action="apply-promo">
            Apply
          </button>
        </div>

        <button class="btn btn-primary w-full"
          data-action="go-checkout"
          ${items.length ? '' : 'disabled style="opacity:.45"'}>
          Checkout →
        </button>

        <a href="#shop" class="btn btn-ghost w-full" style="margin-top:10px">
          Continue shopping
        </a>
      </div>

    </div>
  </div>
  `;
}


/* PAGE: CHECKOUT */
function renderCheckout() {
  const items = [...state.cart.values()];
  const t = totals();

  if (!items.length) {
    return `
      <div class="page-wrap">
        ${crumbs([
          { label: 'Home', href: '#home' },
          { label: 'Checkout' }
        ])}

        <div class="empty-box" style="margin:60px 0 120px">
          <p>Your cart is empty — add a product before checking out.</p>
          <a href="#shop" class="btn btn-primary">Shop products →</a>
        </div>
      </div>
    `;
  }

  return `
  <div class="page-wrap">

    ${crumbs([
      { label: 'Home', href: '#home' },
      { label: 'Cart', href: '#cart' },
      { label: 'Checkout' }
    ])}

    <section class="section" style="padding-top:26px;padding-bottom:0">
      <div class="reveal">
        <div class="eyebrow">Secure checkout</div>
        <h1 class="page-title">Complete your order</h1>
        <p class="section-sub">Demo checkout — no real payment is processed.</p>
      </div>
    </section>

    <div class="checkout-grid">

      <form class="form-card" id="checkoutForm">

        <h3>Shipping details</h3>

        <div class="form-grid">

          <div class="field">
            <label>First name</label>
            <input name="first" required placeholder="Alex">
          </div>

          <div class="field">
            <label>Last name</label>
            <input name="last" required placeholder="Rivera">
          </div>

          <div class="field full">
            <label>Email</label>
            <input name="email" type="email" required placeholder="alex@email.com">
          </div>

          <div class="field full">
            <label>Address</label>
            <input name="address" required placeholder="123 Main Street">
          </div>

          <div class="field">
            <label>City</label>
            <input name="city" required placeholder="Brooklyn">
          </div>

          <div class="field">
            <label>ZIP / Postal</label>
            <input name="zip" required placeholder="11201">
          </div>

          <div class="field full">
            <label>Country</label>

            <select name="country" required>
              <option>United States</option>
              <option>Canada</option>
              <option>United Kingdom</option>
              <option>Germany</option>
              <option>Australia</option>
              <option>Pakistan</option>
            </select>
          </div>

        </div>

        <h3 style="margin-top:26px">Payment</h3>

        <div class="form-grid">

          <div class="field full">
            <label>Card number</label>
            <input name="card" required placeholder="4242 4242 4242 4242">
          </div>

          <div class="field">
            <label>Expiry</label>
            <input name="exp" required placeholder="12/28">
          </div>

          <div class="field">
            <label>CVC</label>
            <input name="cvc" required placeholder="123">
          </div>

        </div>

        <button class="btn btn-primary w-full"
          type="submit"
          style="margin-top:22px">
          Place order — ${money(t.total)}
        </button>

        <a href="#cart" class="btn btn-ghost w-full" style="margin-top:10px">
          ← Back to cart
        </a>

      </form>

      <div class="order-summary">

        <h3>Your order</h3>

        ${items.map(i => `
          <div class="os-item">
            <span>
              ${i.name} × ${i.qty}<br>
              <small>${i.variantLabel}</small>
            </span>
            <span>${money(i.price * i.qty)}</span>
          </div>
        `).join('')}

        <div class="summary-line">
          <span>Subtotal</span>
          <span>${money(t.subtotal)}</span>
        </div>

        ${t.discount > 0
          ? `<div class="summary-line">
              <span>Discount</span>
              <span class="ok">−${money(t.discount)}</span>
            </div>`
          : ''}

        <div class="summary-line">
          <span>Shipping</span>
          <span>${t.shipping === 0
            ? '<span class="ok">Free</span>'
            : money(t.shipping)}</span>
        </div>

        <div class="summary-line total">
          <span>Total</span>
          <span>${money(t.total)}</span>
        </div>

      </div>

    </div>
  </div>
  `;
}


/* PAGE: SUCCESS */
function renderSuccess() {
  const o = state.lastOrder;

  if (!o) {
    return `
      <div class="page-wrap">
        <div class="success-box">
          <div class="success-icon">✓</div>
          <h1>Order confirmed</h1>
          <p>Your order has been placed.</p>
          <a href="#shop" class="btn btn-primary">Continue shopping →</a>
        </div>
      </div>
    `;
  }

  return `
  <div class="page-wrap">

    <div class="success-box">

      <div class="success-icon">✓</div>
      <h1>Order confirmed</h1>

      <p>
        Thanks for shopping with LUMEN &amp; CO.
        A confirmation email is on its way to <b>${o.email}</b>.
      </p>

      <div class="order-card">

        <div class="summary-line">
          <span>Order number</span>
          <span style="color:var(--text);font-weight:600">${o.number}</span>
        </div>

        <div class="summary-line">
          <span>Items</span>
          <span>${o.count}</span>
        </div>

        <div class="summary-line">
          <span>Shipping to</span>
          <span>${o.city}, ${o.country}</span>
        </div>

        <div class="summary-line total">
          <span>Total paid</span>
          <span>${money(o.total)}</span>
        </div>

      </div>

      <a href="#shop" class="btn btn-primary">Continue shopping →</a>
      <a href="#home" class="btn btn-ghost" style="margin-left:10px">Back home</a>

    </div>
  </div>
  `;
}


/* PAGE: ABOUT */
function renderAbout() {
  return `
  <div class="page-wrap">

    ${crumbs([
      { label: 'Home', href: '#home' },
      { label: 'About' }
    ])}

    <section class="section" style="padding-top:26px;padding-bottom:0">
      <div class="reveal">
        <div class="eyebrow">Our story</div>
        <h1 class="page-title">Built for people who notice details.</h1>
        <p class="section-sub">
          A small independent store, six categories,
          and a lot of care about how things are made.
        </p>
      </div>
    </section>

    <div class="about-grid">

      <div class="about-text reveal">
        <p>
          LUMEN &amp; CO. started in 2021 with a single heavyweight tee
          and a stubborn idea: everyday objects should feel considered,
          not disposable.
        </p>

        <p>
          We work directly with small makers and family-run factories,
          then photograph everything ourselves in our Brooklyn studio.
          No stock photos, no drop-shipped mystery.
        </p>

        <p>
          We ship worldwide, offer 30-day returns, and answer every email
          personally. If something isn't right, we fix it.
        </p>

        <a href="#shop" class="btn btn-primary" style="margin-top:12px">
          Shop the collection →
        </a>
      </div>

      <div class="about-img reveal">
        <img src="${IMG('1441984904996-e0b6ba687e04', 1200)}" alt="LUMEN studio">
      </div>

    </div>

    <section class="section" style="padding-top:20px">
      <div class="reveal">
        <div class="eyebrow">What we care about</div>
        <h2 class="section-title">Our values</h2>
      </div>

      <div class="values">

        <div class="value-card reveal">
          <div class="ico">🌱</div>
          <h3>Better materials</h3>
          <p>Organic cotton, recycled shells, refillable glass. Small changes, compounded across every product.</p>
        </div>

        <div class="value-card reveal">
          <div class="ico">🛠️</div>
          <h3>Made to last</h3>
          <p>We test everything for at least three months before it goes live. If it doesn't hold up, it doesn't ship.</p>
        </div>

        <div class="value-card reveal">
          <div class="ico">📦</div>
          <h3>Honest pricing</h3>
          <p>No fake countdowns or inflated "was" prices. Just a fair margin and occasional real sales.</p>
        </div>

        <div class="value-card reveal">
          <div class="ico">✉️</div>
          <h3>Real support</h3>
          <p>Email us and a human replies — usually within one business day, often much faster.</p>
        </div>

      </div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="newsletter reveal">
        <h2>Stay in the loop</h2>
        <p>New drops, restocks and the occasional discount. One email a month, max.</p>

        <form class="nl-form" data-form="newsletter">
          <input type="email" required placeholder="you@email.com" />
          <button class="btn btn-mint" type="submit">Subscribe</button>
        </form>
      </div>
    </section>

  </div>
  `;
}


/* PAGE: CONTACT */
function renderContact() {
  return `
  <div class="page-wrap">

    ${crumbs([
      { label: 'Home', href: '#home' },
      { label: 'Contact' }
    ])}

    <section class="section" style="padding-top:26px;padding-bottom:0">
      <div class="reveal">
        <div class="eyebrow">Contact</div>
        <h1 class="page-title">Questions? We answer fast.</h1>
        <p class="section-sub">
          Order help, product questions, wholesale — send a message
          and we'll get back within one business day.
        </p>
      </div>
    </section>

    <div class="contact-grid">

      <div class="contact-info">

        <div class="info-card reveal">
          <div class="ico">✉️</div>
          <div>
            <b>Email</b>
            <span>hello@lumenandco.com<br>Replies within 1 business day</span>
          </div>
        </div>

        <div class="info-card reveal">
          <div class="ico">📞</div>
          <div>
            <b>Phone</b>
            <span>+1 (555) 019-4422<br>Mon–Fri, 9am–6pm ET</span>
          </div>
        </div>

        <div class="info-card reveal">
          <div class="ico">📍</div>
          <div>
            <b>Studio</b>
            <span>148 Wythe Ave, Brooklyn<br>New York, NY 11249</span>
          </div>
        </div>

        <div class="info-card reveal">
          <div class="ico">↩️</div>
          <div>
            <b>Returns</b>
            <span>30 days, free within the US. Start a return from your order email.</span>
          </div>
        </div>

      </div>

      <form class="form-card" data-form="contact">

        <h3>Send a message</h3>

        <div class="form-grid">

          <div class="field">
            <label>Name</label>
            <input name="name" required placeholder="Alex Rivera">
          </div>

          <div class="field">
            <label>Email</label>
            <input name="email" type="email" required placeholder="alex@email.com">
          </div>

          <div class="field full">
            <label>Subject</label>

            <select name="subject">
              <option>Order help</option>
              <option>Product question</option>
              <option>Returns</option>
              <option>Wholesale</option>
              <option>Something else</option>
            </select>
          </div>

          <div class="field full">
            <label>Message</label>
            <textarea name="message" rows="6" required placeholder="How can we help?"></textarea>
          </div>

        </div>

        <button class="btn btn-primary w-full"
          type="submit"
          style="margin-top:20px">
          Send message →
        </button>

      </form>

    </div>
  </div>
  `;
}


/* ROUTER */
function parseHash() {
  const raw = location.hash.replace(/^#/, '') || 'home';
  const parts = raw.split('/');

  return {
    page: parts[0] || 'home',
    param: parts[1] || null
  };
}

let currentPage = '';

function navigate() {
  const { page, param } = parseHash();
  const view = $('#view');

  let html = '';

  switch (page) {
    case 'shop':
      html = renderShop();
      break;

    case 'category':
      html = renderCategory(param);
      break;

    case 'gallery':
      html = renderGallery();
      break;

    case 'product':
      html = renderProduct(param);
      break;

    case 'cart':
      html = renderCart();
      break;

    case 'checkout':
      html = renderCheckout();
      break;

    case 'success':
      html = renderSuccess();
      break;

    case 'about':
      html = renderAbout();
      break;

    case 'contact':
      html = renderContact();
      break;

    default:
      html = renderHome();
      break;
  }

  view.innerHTML = html;
  currentPage = page;

  /* NAV ACTIVE STATE */
  document.querySelectorAll('[data-nav]').forEach(a => {
    a.classList.toggle('active', a.dataset.nav === page);
  });

  /* CLOSE MOBILE MENU + DRAWER */
  $('#navLinks').classList.remove('open');
  closeDrawer();
  closeLightbox();

  window.scrollTo({
    top: 0,
    behavior: 'instant' in window ? 'instant' : 'auto'
  });

  initReveals();
  initCounters();
  bindCursorHover();
  syncCartUI();
}


/* REVEALS / COUNTERS */
let revealIO;

function initReveals() {
  if (revealIO) revealIO.disconnect();

  revealIO = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('in'), i * 70);
        revealIO.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal:not(.in)').forEach(el => {
    revealIO.observe(el);
  });
}

let counterIO;

function initCounters() {
  if (counterIO) counterIO.disconnect();

  counterIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const el = entry.target;
      const end = +el.dataset.count;
      const start = performance.now();
      const dur = 1300;

      function step(now) {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);

        el.textContent =
          Math.round(end * eased) + (p === 1 ? '+' : '');

        if (p < 1) requestAnimationFrame(step);
      }

      requestAnimationFrame(step);
      counterIO.unobserve(el);
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-count]').forEach(el => {
    counterIO.observe(el);
  });
}


/* GLOBAL CLICK HANDLER */
document.addEventListener('click', (e) => {

  /* NAV LINKS CLOSE MOBILE MENU */
  const burger = e.target.closest('#burger');

  if (burger) {
    $('#navLinks').classList.toggle('open');
    return;
  }

  const el = e.target.closest('[data-action]');
  if (!el) return;

  const action = el.dataset.action;

  switch (action) {

    /* CART DRAWER */
    case 'open-cart':
      openDrawer();
      break;

    case 'close-cart':
      closeDrawer();
      break;

    case 'go-checkout':
      closeDrawer();
      location.hash = '#checkout';
      break;


    /* ADD / BUY */
    case 'add': {
      addToCart(el.dataset.id, 1);

      el.textContent = 'Added ✓';
      el.classList.add('added');

      setTimeout(() => {
        el.textContent = 'Add';
        el.classList.remove('added');
      }, 1100);

      break;
    }


    /* PRODUCT DETAIL */
    case 'pd-inc': {
      pdQty = Math.min(99, pdQty + 1);

      const q = $('#pdQty');
      if (q) q.textContent = pdQty;

      break;
    }

    case 'pd-dec': {
      pdQty = Math.max(1, pdQty - 1);

      const q = $('#pdQty');
      if (q) q.textContent = pdQty;

      break;
    }

    case 'pd-add': {
      const p = productById(el.dataset.id);
      if (!p) break;

      const variant = {};

      document.querySelectorAll('[data-variant]').forEach(sel => {
        variant[sel.dataset.variant] = sel.value;
      });

      addToCart(p.id, pdQty, variant);
      break;
    }

    case 'pd-buy': {
      const p = productById(el.dataset.id);
      if (!p) break;

      const variant = {};

      document.querySelectorAll('[data-variant]').forEach(sel => {
        variant[sel.dataset.variant] = sel.value;
      });

      addToCart(p.id, pdQty, variant);
      closeDrawer();

      location.hash = '#checkout';
      break;
    }

    case 'thumb': {
      const main = $('#pdMain');

      if (main) main.src = el.dataset.src;

      document.querySelectorAll('#pdThumbs button').forEach(b => {
        b.classList.remove('active');
      });

      el.classList.add('active');
      break;
    }


    /* CART QUANTITIES */
    case 'qty-inc': {
      const it = state.cart.get(el.dataset.key);

      if (it) {
        it.qty++;
        syncCartUI();

        if (currentPage === 'cart') navigate();
      }

      break;
    }

    case 'qty-dec': {
      const it = state.cart.get(el.dataset.key);

      if (it) {
        it.qty--;

        if (it.qty <= 0) {
          state.cart.delete(el.dataset.key);
        }

        syncCartUI();

        if (currentPage === 'cart') navigate();
      }

      break;
    }

    case 'qty-remove': {
      state.cart.delete(el.dataset.key);

      syncCartUI();

      if (currentPage === 'cart') navigate();

      showToast('Item removed');
      break;
    }


    /* FILTERS */
    case 'filter-shop':
      state.shopFilter = el.dataset.filter;
      navigate();
      break;

    case 'filter-gallery':
      state.galleryFilter = el.dataset.filter;
      navigate();
      break;


    /* PROMO */
    case 'apply-promo': {
      const input = $('#promoInput');
      const code = (input ? input.value : '').trim().toUpperCase();

      if (!code) {
        showToast('Enter a promo code');
        break;
      }

      if (code === 'LUMEN10') {
        state.promo = {
          code: 'LUMEN10',
          percent: 10
        };

        showToast('✓ Promo applied — 10% off');

      } else if (code === 'WELCOME15') {
        state.promo = {
          code: 'WELCOME15',
          percent: 15
        };

        showToast('✓ Promo applied — 15% off');

      } else {
        state.promo = null;
        showToast('✕ Invalid promo code');
      }

      syncCartUI();

      if (currentPage === 'cart' || currentPage === 'checkout') {
        navigate();
      }

      break;
    }


    /* LIGHTBOX */
    case 'lightbox':
      openLightbox(el.dataset.src);
      break;

    case 'close-lightbox':
      closeLightbox();
      break;

  }
});


/* FORM SUBMITS */
document.addEventListener('submit', (e) => {
  const form = e.target;

  /* NEWSLETTER */
  if (form.dataset.form === 'newsletter') {
    e.preventDefault();

    const input = form.querySelector('input');

    if (input && input.value) {
      showToast('✓ Subscribed — welcome to LUMEN');
      form.reset();
    }

    return;
  }


  /* CONTACT */
  if (form.dataset.form === 'contact') {
    e.preventDefault();

    showToast('✓ Message sent — we\'ll reply within 1 business day');
    form.reset();

    return;
  }


  /* CHECKOUT */
  if (form.id === 'checkoutForm') {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const data = new FormData(form);
    const t = totals();

    state.lastOrder = {
      number: '#LM-' + Math.floor(1000 + Math.random() * 9000),
      email: data.get('email'),
      city: data.get('city'),
      country: data.get('country'),
      count: t.count,
      total: t.total
    };

    state.cart.clear();
    state.promo = null;

    syncCartUI();

    showToast('✓ Order placed successfully');
    location.hash = '#success';

    return;
  }
});


/* LIGHTBOX BACKDROP */
$('#lightbox').addEventListener('click', (e) => {
  if (e.target.id === 'lightbox') {
    closeLightbox();
  }
});


/* KEYBOARD */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeDrawer();
    closeLightbox();
    $('#navLinks').classList.remove('open');
  }
});


/* CUSTOM CURSOR */
(function cursor() {
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');

  if (!dot || window.matchMedia('(hover:none)').matches) return;

  let mx = innerWidth / 2;
  let my = innerHeight / 2;

  let rx = mx;
  let ry = my;

  window.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;

    dot.style.transform =
      `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
  });

  (function loop() {
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;

    ring.style.transform =
      `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;

    requestAnimationFrame(loop);
  })();
})();


let cursorObserver;

function bindCursorHover() {
  const ring = document.getElementById('cursorRing');
  if (!ring) return;

  if (!cursorObserver) {
    cursorObserver = new MutationObserver(() => attach());

    cursorObserver.observe(document.getElementById('view'), {
      childList: true,
      subtree: true
    });
  }

  function attach() {
    document.querySelectorAll(
      'a, button, .product-card, .category-card, .gallery-item, .testi'
    ).forEach((el) => {

      if (el.dataset.cb) return;

      el.dataset.cb = '1';

      el.addEventListener('mouseenter', () => {
        ring.classList.add('hover');
      });

      el.addEventListener('mouseleave', () => {
        ring.classList.remove('hover');
      });

    });
  }

  attach();
}


/* BOOT */
window.addEventListener('hashchange', navigate);

window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('done');
  }, 800);
});

setTimeout(() => {
  document.getElementById('loader').classList.add('done');
}, 2600);

syncCartUI();
navigate();