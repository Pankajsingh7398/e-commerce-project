const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Brand = require('../models/Brand');

dotenv.config();

const productsData = [
  // Flash Deals
  {
    id: 'fs1',
    name: 'Sony WH-1000XM4 Wireless Noise Cancelling Headphones',
    description: 'Industry-leading noise cancelling headphones with 30-hour battery, LDAC support for high-res audio, Speak-to-Chat technology, and multi-device pairing. Wear Detection auto-pauses music when headphones are removed.',
    category: 'Audio & Sound',
    brand: 'Sony',
    price: 18990,
    originalPrice: 29990,
    stock: 12,
    rating: 4.2,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    isFeatured: true,
    isFlashDeal: true,
    features: ['Industry-Leading Noise Cancellation','30-Hour Battery','LDAC Hi-Res Audio','Speak-to-Chat Technology','Wear Detection','Multi-Device Pairing','Touch Sensor Controls'],
    seller: 'Sony Official Store',
    specs: [
      ['Driver Unit', '40mm dome type'],
      ['Frequency Response', '4 Hz–40,000 Hz'],
      ['Battery Life', 'Up to 30 hours (NC on)'],
      ['Connectivity', 'Bluetooth 5.0, 3.5mm jack'],
      ['Noise Cancellation', 'Dual Noise Sensor Technology'],
      ['Weight', '254g'],
      ['Microphone', 'Built-in (4 mics)'],
      ['Water Resistance', 'No'],
      ['Warranty', '1 Year Manufacturer Warranty'],
    ],
    offers: [
      { icon: 'fa-tag', title: 'Bank Offer', desc: '10% instant discount on HDFC Bank Credit Cards (min. ₹3000)' },
      { icon: 'fa-shield-alt', title: '2-Year Extended Warranty', desc: 'Available at ₹499 with purchase' },
      { icon: 'fa-exchange-alt', title: 'No Cost EMI', desc: '₹1,899/month for 12 months on eligible cards' },
    ],
    reviews: [
      { name: 'Rahul Sharma', date: '14 Jun 2026', score: 5, text: 'Absolutely incredible noise cancellation. The battery lasts way longer than my old headphones. Build quality feels premium.', likes: 128, certified: true },
      { name: 'Priya Mehta', date: '8 Jun 2026', score: 4, text: 'Great sound and ANC. Slightly tight for long sessions but you get used to it. Very happy with the purchase.', likes: 74, certified: true },
      { name: 'Arjun V', date: '1 Jun 2026', score: 5, text: 'Best headphones I have ever owned. The Speak-to-Chat is a game changer for daily commute.', likes: 52, certified: false },
    ]
  },
  {
    id: 'fs2',
    name: 'Polaroid Instant Vintage Camera with Built-in Flash',
    description: "Capture life's moments instantly with this retro-inspired Polaroid camera. Features built-in flash, auto-exposure, and a classic viewfinder. Compatible with Polaroid i-Type and 600 film.",
    category: 'Cameras',
    brand: 'Polaroid',
    price: 4499,
    originalPrice: 5999,
    stock: 25,
    rating: 5.0,
    image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    isFeatured: true,
    isFlashDeal: true,
    features: ['Instant Print','Built-in Flash','Auto Exposure','i-Type Film Compatible','Retro Design','Compact & Portable'],
    seller: 'Polaroid Originals India',
    specs: [
      ['Film Type', 'Polaroid i-Type / 600'],
      ['Lens', '106mm, f/14'],
      ['Viewfinder', 'Optical real image'],
      ['Flash', 'Built-in automatic'],
      ['Auto Exposure', 'Yes'],
      ['Dimensions', '105 × 100 × 62mm'],
      ['Weight', '430g (without film)'],
      ['Warranty', '1 Year'],
    ],
    offers: [
      { icon: 'fa-tag', title: 'Bank Offer', desc: '5% cashback on SBI Credit Cards' },
      { icon: 'fa-gift', title: 'Free Film Pack', desc: 'Get 1 free film pack (8 shots) with purchase' },
    ],
    reviews: [
      { name: 'Sneha Joshi', date: '10 Jun 2026', score: 5, text: 'Such a fun camera! Photos come out instantly and look amazing. Perfect gift idea.', likes: 95, certified: true },
      { name: 'Dev Patel', date: '5 Jun 2026', score: 5, text: 'Loved it. Great conversation starter at parties. Film is a bit pricey but totally worth it.', likes: 60, certified: true },
    ]
  },
  {
    id: 'fs3',
    name: 'Nike Air Max 270 React Running Shoes',
    description: "The Nike Air Max 270 React combines two of Nike's most innovative cushioning technologies. The Air unit in the heel provides maximum cushion, while React foam in the midsole delivers lightweight responsiveness.",
    category: 'Footwear',
    brand: 'Nike',
    price: 12500,
    originalPrice: 14995,
    stock: 18,
    rating: 4.5,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    isFeatured: true,
    isFlashDeal: true,
    features: ['Air Max 270 Unit','React Foam Midsole','Engineered Mesh Upper','Waffle Rubber Outsole','Lightweight Design'],
    seller: 'Nike India Official',
    specs: [
      ['Upper Material', 'Engineered Mesh'],
      ['Midsole', 'React foam + Air Max 270 unit'],
      ['Outsole', 'Rubber waffle pattern'],
      ['Closure', 'Lace-up'],
      ['Activity', 'Running, Training'],
      ['Warranty', '6 Months'],
    ],
    offers: [
      { icon: 'fa-tag', title: 'Bank Offer', desc: '10% off on Axis Bank Cards (min. ₹2000)' },
      { icon: 'fa-exchange-alt', title: 'Easy EMI', desc: 'Starting ₹1,042/month on 12-month EMI' },
    ],
    reviews: [
      { name: 'Vikas Gupta', date: '18 Jun 2026', score: 5, text: 'Super comfortable from day one. Great for long runs and also looks stylish for casual wear.', likes: 200, certified: true },
      { name: 'Anjali Singh', date: '12 Jun 2026', score: 4, text: 'Fits true to size. The Air Max cushioning is excellent. Only wish there were more color options.', likes: 88, certified: true },
    ]
  },
  {
    id: 'fs4',
    name: 'Apple Watch Series 8 GPS + Cellular — Midnight Aluminium',
    description: 'Apple Watch Series 8 features advanced health monitoring including body temperature sensing for cycle tracking, crash detection, and emergency SOS via satellite. Available in GPS + Cellular for always-connected use.',
    category: 'Wearables',
    brand: 'Apple',
    price: 34900,
    originalPrice: 69800,
    stock: 0,
    rating: 5.0,
    image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    isFeatured: true,
    isFlashDeal: true,
    features: ['Crash Detection','Emergency SOS via Satellite','Temperature Sensing','ECG App','Always-On Retina Display','50m Water Resistant'],
    seller: 'Apple India Official',
    specs: [
      ['Case Material', 'Aluminium'],
      ['Display', 'Always-On Retina LTPO2'],
      ['Health Sensors', 'ECG, Blood Oxygen, Temp'],
      ['GPS', 'Built-in (L1)'],
      ['Connectivity', 'Wi-Fi, Bluetooth 5.3, Cellular'],
      ['Battery', 'Up to 18 hours'],
      ['Water Resistance', '50m WR'],
      ['Warranty', '1 Year Apple Warranty'],
    ],
    offers: [
      { icon: 'fa-bell', title: 'Notify Me', desc: 'Get an alert when this product is back in stock' },
    ],
    reviews: [
      { name: 'Karan Kapoor', date: '3 Jun 2026', score: 5, text: 'Absolute beast of a smartwatch. Health features are incredibly accurate. Miss it when it went out of stock!', likes: 320, certified: true },
    ]
  },
  // Recommended
  {
    id: 'r1',
    name: 'Premium Wireless Earbuds Pro Active ANC',
    description: 'Crystal-clear sound with Active Noise Cancellation. Up to 8 hours playback + 24 hours with case. IPX5 water resistant. Touch controls. Wireless charging case.',
    category: 'Audio & Sound',
    brand: 'Soundcore',
    price: 2499,
    originalPrice: 4999,
    stock: 30,
    rating: 4.0,
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    isFeatured: true,
    isFlashDeal: false,
    features: ['Active Noise Cancellation','8+24hr Battery','IPX5 Water Resistant','Wireless Charging Case','Touch Controls'],
    seller: 'Soundcore Official India',
    specs: [
      ['Driver', '11mm dynamic'],
      ['Frequency', '20Hz - 20kHz'],
      ['Battery (Buds)', '8 hours'],
      ['Battery (Case)', '24 hours total'],
      ['Connectivity', 'Bluetooth 5.2'],
      ['Codec', 'AAC, SBC'],
      ['Water Resistance', 'IPX5'],
      ['Warranty', '1 Year'],
    ]
  },
  {
    id: 'r2',
    name: 'Mechanical Backlit Gaming Keyboard (Brown Switches)',
    description: 'Compact tenkeyless mechanical keyboard with tactile Brown switches, per-key RGB backlighting, and aluminum frame. Dual-mode USB/Wireless (BT 5.1) for seamless multi-device switching.',
    category: 'Accessories',
    brand: 'Keychron',
    price: 4999,
    originalPrice: 5899,
    stock: 5,
    rating: 5.0,
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    isFeatured: true,
    isFlashDeal: false,
    features: ['Tactile Brown Switches','Per-Key RGB','Dual Mode USB/BT','Aluminum Frame','Hot-Swappable']
  },
  {
    id: 'r3',
    name: 'Handcrafted Genuine Leather Bi-fold Wallet',
    description: 'Premium full-grain leather wallet with RFID blocking technology. Slim bi-fold design with 8 card slots, 2 bill compartments, and ID window. Handstitched for durability.',
    category: 'Fashion',
    brand: 'Leathercroft',
    price: 1299,
    originalPrice: 2499,
    stock: 45,
    rating: 4.0,
    image: 'https://images.unsplash.com/photo-1627124718515-47f9931b3997?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    isFeatured: true,
    isFlashDeal: false,
    features: ['RFID Blocking','Full-Grain Leather','8 Card Slots','Slim Bi-fold','Handstitched']
  },
  {
    id: 'r4',
    name: 'Programmable Drip Coffee Maker & Espresso Center',
    description: '10-cup programmable coffee maker with 24-hour programmability, brew-pause feature, and keep-warm plate. Stainless steel thermal carafe keeps coffee hot for hours.',
    category: 'Home Appliances',
    brand: 'Morphy Richards',
    price: 7490,
    originalPrice: 9990,
    stock: 15,
    rating: 4.5,
    image: 'https://images.unsplash.com/photo-1517256064527-09c53b2d0c6b?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    isFeatured: true,
    isFlashDeal: false,
    features: ['10-Cup Capacity','24-Hr Programmable','Brew-Pause','Keep-Warm Plate','Removable Filter Basket']
  },
  // Best Sellers
  {
    id: 'b1',
    name: 'Fitness Tracker Band with 24/7 Heart Rate Monitor',
    description: 'Slim fitness tracker with 1.47" AMOLED display, 24/7 heart rate monitoring, SpO2, sleep tracking, stress monitoring, and 14-day battery. Water resistant to 5ATM.',
    category: 'Wearables',
    brand: 'Xiaomi',
    price: 2999,
    originalPrice: 4999,
    stock: 80,
    rating: 5.0,
    image: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    isFeatured: true,
    isFlashDeal: false,
    features: ['24/7 Heart Rate','SpO2 Monitoring','14-Day Battery','5ATM Water Resistant','Stress Tracking','Sleep Tracking']
  },
  {
    id: 'b2',
    name: 'Multiport USB-C Hub 8-in-1 Adapter',
    description: '8-in-1 USB-C hub with 4K HDMI, 100W Power Delivery, SD/TF card reader, 3 USB 3.0 ports, and Ethernet. Compact aluminum design, plug-and-play.',
    category: 'Electronics',
    brand: 'Anker',
    price: 1499,
    originalPrice: 2999,
    stock: 100,
    rating: 4.0,
    image: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    isFeatured: true,
    isFlashDeal: false,
    features: ['8-in-1','4K HDMI','100W PD','SD Card Reader','Gigabit Ethernet','Plug & Play']
  },
  {
    id: 'b3',
    name: 'Ergonomic Office Chair with High Back Mesh Support',
    description: 'Premium ergonomic chair with lumbar support, adjustable armrests, and breathable mesh back. Suitable for 8+ hour work sessions. Heavy duty base with smooth 360° swivel casters.',
    category: 'Home & Furniture',
    brand: 'Featherlite',
    price: 15900,
    originalPrice: 22900,
    stock: 8,
    rating: 4.5,
    image: 'https://images.unsplash.com/photo-1505797149-43b0069ec26b?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    isFeatured: true,
    isFlashDeal: false,
    features: ['Breathable Mesh','Adjustable Tilt','High Back Support','Metal Star Base']
  },
  {
    id: 'b4',
    name: 'Vacuum Insulated Stainless Steel Water Bottle',
    description: 'Double-walled steel flasks preserving ice-cold temperature for 24 hours. High grade rust-resistant steel construction with leak-proof cap.',
    category: 'Kitchen & Dining',
    brand: 'Hydro Flask',
    price: 999,
    originalPrice: 1999,
    stock: 50,
    rating: 4.0,
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    isFeatured: true,
    isFlashDeal: false,
    features: ['Vacuum Insulation','Double Walled','Rust-resistant','Leak Proof Cap']
  },
  // New Arrivals
  {
    id: 'n1',
    name: 'Ultra Wireless RGB Gaming Mouse (16k DPI)',
    description: 'Flawless optical tracking with lightweight ergonomic layout. High precision tracking sensors designed for professional gamers.',
    category: 'Gaming',
    brand: 'Logitech',
    price: 3999,
    originalPrice: 4999,
    stock: 40,
    rating: 4.0,
    image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    isFeatured: true,
    isFlashDeal: false,
    features: ['16k DPI Sensor','Wireless Connection','RGB Lighting','Ultralight Design']
  },
  {
    id: 'n2',
    name: 'WiFi RGB Smart Table Lamp (Alexa & Google Support)',
    description: 'Paint bedrooms with millions of rich colors via smooth app-controls or simple voice commands with Alexa or Google Assistant.',
    category: 'Smart Home',
    brand: 'Philips Hue',
    price: 3499,
    originalPrice: 4499,
    stock: 22,
    rating: 4.0,
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    isFeatured: true,
    isFlashDeal: false,
    features: ['Smart Integration','RGB Color Palette','App & Voice Control','Schedule Triggers']
  },
  {
    id: 'n3',
    name: 'Waterproof Anti-Theft Travel Backpack',
    description: 'Slash-proof travel bag with hidden zippers and integrated USB chargers. Made of premium high-durability waterproof fabrics.',
    category: 'Travel & Accessories',
    brand: 'Tigernu',
    price: 2499,
    originalPrice: 4500,
    stock: 18,
    rating: 4.5,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    isFeatured: true,
    isFlashDeal: false,
    features: ['Anti-Theft Zippers','USB Charging Port','Waterproof Shell','Shock-resistant Laptop Compartment']
  },
  {
    id: 'n4',
    name: 'Essential Oils Ultrasonic Mist Diffuser',
    description: 'Relaxing mist generator with dynamic color moods. Features automatic shut-off triggers and silent humidifying operations.',
    category: 'Smart Home',
    brand: 'SpaRoom',
    price: 1899,
    originalPrice: 2999,
    stock: 35,
    rating: 4.0,
    image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    isFeatured: true,
    isFlashDeal: false,
    features: ['Ultrasonic Mist','Quiet Humidifier','Ambient Lights','Auto shut-off safety']
  }
];

const categoriesData = [
  {
    id: 'cat1',
    name: 'Next-Gen Gaming Consoles',
    image: 'https://images.unsplash.com/photo-1605901309584-818e25960b8f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
    description: 'Experience unmatched performance and graphics.'
  },
  {
    id: 'cat2',
    name: 'Smart Home Devices',
    image: 'https://images.unsplash.com/photo-1558089687-f282ffcbc126?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
    description: 'Control your environment with ease.'
  },
  {
    id: 'cat3',
    name: 'Fitness Equipment',
    image: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
    description: 'Stay healthy and active.'
  },
  {
    id: 'cat4',
    name: 'Designer Perfumes & Fragrances',
    image: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
    description: 'Exclusive scents from premium brands around the world.'
  }
];

const brandsData = [
  { id: 'apple', name: 'Apple', logo: '<i class="fab fa-apple"></i>', productCount: 620 },
  { id: 'samsung', name: 'Samsung', logo: 'SAMSUNG', productCount: 340 },
  { id: 'sony', name: 'Sony', logo: 'SONY', productCount: 230 },
  { id: 'nike', name: 'Nike', logo: '<i class="fab fa-kickstarter-k" style="transform: skewX(-15deg); font-weight: 900; font-style: italic;"></i>', productCount: 180 },
  { id: 'microsoft', name: 'Microsoft', logo: 'MICROSOFT', productCount: 320 },
  { id: 'dell', name: 'Dell', logo: 'DELL', productCount: 150 },
  { id: 'hp', name: 'HP', logo: 'hp', productCount: 180 },
  { id: 'adidas', name: 'Adidas', logo: 'ADIDAS', productCount: 210 }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/quickbasket');
    console.log('Connected to database to seed...');

    // Clear existing data
    await Product.deleteMany({});
    await Category.deleteMany({});
    await Brand.deleteMany({});

    // Insert seeds
    await Product.insertMany(productsData);
    await Category.insertMany(categoriesData);
    await Brand.insertMany(brandsData);

    console.log('Database Seeded Successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
};

seedDB();
