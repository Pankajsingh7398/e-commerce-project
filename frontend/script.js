// ==========================================
// BACKEND API CONFIGURATION
// ==========================================
const API_BASE = 'http://localhost:5001/api';

// Helper: fetch with error handling
async function apiFetch(path) {
  try {
    const res = await fetch(API_BASE + path);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn(`[QuickBasket API] Failed to fetch ${path}:`, err.message);
    return null;
  }
}

// ==========================================
// HEADER USER SYNC — runs on every page
// ==========================================
function syncHeaderUser() {
  try {
    const stored = localStorage.getItem('user');
    const token  = localStorage.getItem('token');

    // Find header elements (present on every page)
    const nameEls   = document.querySelectorAll('.user-name');
    const avatarEls = document.querySelectorAll('.user-avatar');

    if (stored && token) {
      const user = JSON.parse(stored);
      const name     = user.name || 'Account';
      const initials = name.trim().split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();

      nameEls.forEach(el   => { el.textContent = name.split(' ')[0]; });
      avatarEls.forEach(el => { el.textContent = initials; });
    } else {
      // Not logged in — show "Sign In"
      nameEls.forEach(el   => { el.textContent = 'Sign In'; });
      avatarEls.forEach(el => { el.textContent = '?'; });
    }
  } catch (e) {
    // ignore parse errors
  }
}

// Helper to resolve page path prefix depending on path depth
function getPagePath(filename) {
  if (window.location.pathname.includes('/components/')) {
    return filename;
  }
  return 'components/' + filename;
}

document.addEventListener('DOMContentLoaded', async () => {

  // Sync header with real user data from localStorage immediately
  syncHeaderUser();

  // Sticky Header
  const header = document.getElementById('mainHeader');
  
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Scroll Animations (Intersection Observer)
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.animate-on-scroll').forEach((el) => {
    observer.observe(el);
  });

  // Hero Slider Logic
  const slider = document.getElementById('heroSlider');
  const slides = document.querySelectorAll('.slide');
  const dots = document.querySelectorAll('.slider-dot');
  let currentSlide = 0;
  const totalSlides = slides.length;
  let autoSlideInterval;

  function updateSlider() {
    slider.style.transform = `translateX(-${currentSlide * 100}%)`;
    
    // Update dots
    dots.forEach((dot, index) => {
      if (index === currentSlide) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });
  }

  // Exposed globally for inline onclick handlers
  window.moveSlider = function(direction) {
    currentSlide = (currentSlide + direction + totalSlides) % totalSlides;
    updateSlider();
    resetAutoSlide();
  };

  window.setSlide = function(index) {
    currentSlide = index;
    updateSlider();
    resetAutoSlide();
  };

  function startAutoSlide() {
    autoSlideInterval = setInterval(() => {
      moveSlider(1);
    }, 5000);
  }

  function resetAutoSlide() {
    clearInterval(autoSlideInterval);
    startAutoSlide();
  }

  // Start auto-slider
  if (totalSlides > 0) {
    startAutoSlide();
  }

  // Flash Deals Countdown Timer
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');
  
  // Set end time to 12 hours from now for demo
  let endTime = new Date().getTime() + (12 * 60 * 60 * 1000) + (45 * 60 * 1000) + (30 * 1000);

  function updateTimer() {
    if (!hoursEl) return;

    const now = new Date().getTime();
    const distance = endTime - now;

    if (distance < 0) {
      hoursEl.textContent = "00";
      minutesEl.textContent = "00";
      secondsEl.textContent = "00";
      return;
    }

    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    hoursEl.textContent = String(hours).padStart(2, '0');
    minutesEl.textContent = String(minutes).padStart(2, '0');
    secondsEl.textContent = String(seconds).padStart(2, '0');
  }

  // Update every second
  setInterval(updateTimer, 1000);
  updateTimer(); // Initial call

  // Seller Form Submit
  const sellerForm = document.getElementById('sellerForm');
  if(sellerForm) {
    sellerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      // Simulate form submission
      const btn = sellerForm.querySelector('button[type="submit"]');
      const originalText = btn.innerHTML;
      btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Submitting...';
      btn.disabled = true;
      
      setTimeout(() => {
        btn.innerHTML = '<i class="fas fa-check"></i> Registration Successful';
        btn.classList.replace('btn-primary', 'btn-secondary');
        btn.style.background = 'var(--gradient-secondary)';
        btn.style.color = 'white';
        sellerForm.reset();
        
        // Reset after 3 seconds
        setTimeout(() => {
          btn.innerHTML = originalText;
          btn.classList.replace('btn-secondary', 'btn-primary');
          btn.style.background = '';
          btn.disabled = false;
        }, 3000);
      }, 1500);
    });
  }

  // Horizontal Scroll with Mouse Drag (Optional enhancement)
  const scrollContainers = document.querySelectorAll('.scroll-container');
  scrollContainers.forEach(container => {
    let isDown = false;
    let startX;
    let scrollLeft;

    container.addEventListener('mousedown', (e) => {
      isDown = true;
      container.style.cursor = 'grabbing';
      startX = e.pageX - container.offsetLeft;
      scrollLeft = container.scrollLeft;
    });
    
    container.addEventListener('mouseleave', () => {
      isDown = false;
      container.style.cursor = 'auto';
    });
    
    container.addEventListener('mouseup', () => {
      isDown = false;
      container.style.cursor = 'auto';
    });
    
    container.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - container.offsetLeft;
      const walk = (x - startX) * 2; // Scroll-fast
      container.scrollLeft = scrollLeft - walk;
    });
  });

  // Auto Scroll Brands & Carousel Handlers
  const brandsScroll = document.getElementById('brandsScroll');
  if (brandsScroll) {
    let scrollSpeed = 0.8;
    let isHovered = false;
    let isDragging = false;
    let startX;
    let scrollLeftVal;

    // Clone all logo items to create a seamless infinite loop effect
    const originalChildren = Array.from(brandsScroll.children);
    originalChildren.forEach(item => {
      const clone = item.cloneNode(true);
      brandsScroll.appendChild(clone);
    });

    // Hover Pause
    brandsScroll.addEventListener('mouseenter', () => isHovered = true);
    brandsScroll.addEventListener('mouseleave', () => {
      isHovered = false;
      isDragging = false;
    });

    // Auto-scroll logic with seamless infinite reset
    setInterval(() => {
      if (!isHovered && !isDragging) {
        brandsScroll.scrollLeft += scrollSpeed;
        
        // Reset scroll position seamlessly when half-way (once original children are scrolled past)
        const halfScroll = brandsScroll.scrollWidth / 2;
        if (brandsScroll.scrollLeft >= halfScroll) {
          brandsScroll.scrollLeft = 0;
        }
      }
    }, 20);

    // Mouse Drag support
    brandsScroll.addEventListener('mousedown', (e) => {
      isDragging = true;
      startX = e.pageX - brandsScroll.offsetLeft;
      scrollLeftVal = brandsScroll.scrollLeft;
    });
    brandsScroll.addEventListener('mouseup', () => isDragging = false);
    brandsScroll.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      e.preventDefault();
      const x = e.pageX - brandsScroll.offsetLeft;
      const walk = (x - startX) * 1.5;
      brandsScroll.scrollLeft = scrollLeftVal - walk;
    });

    // Touch Swipe support
    brandsScroll.addEventListener('touchstart', (e) => {
      isDragging = true;
      startX = e.touches[0].pageX - brandsScroll.offsetLeft;
      scrollLeftVal = brandsScroll.scrollLeft;
    }, { passive: true });
    brandsScroll.addEventListener('touchend', () => isDragging = false, { passive: true });
    brandsScroll.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      const x = e.touches[0].pageX - brandsScroll.offsetLeft;
      const walk = (x - startX) * 1.5;
      brandsScroll.scrollLeft = scrollLeftVal - walk;
    }, { passive: true });

    // Arrow controls
    window.scrollBrands = function(direction) {
      const scrollAmt = 240 * direction;
      brandsScroll.scrollBy({ left: scrollAmt, behavior: 'smooth' });
    };
  }

  // Toast Notification System
  const toastContainer = document.createElement('div');
  toastContainer.style.position = 'fixed';
  toastContainer.style.bottom = '20px';
  toastContainer.style.right = '20px';
  toastContainer.style.zIndex = '9999';
  toastContainer.style.display = 'flex';
  toastContainer.style.flexDirection = 'column';
  toastContainer.style.gap = '10px';
  document.body.appendChild(toastContainer);

  window.showToast = function(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = 'glass-panel';
    toast.style.padding = '12px 24px';
    toast.style.borderRadius = 'var(--radius-md)';
    toast.style.color = '#fff';
    toast.style.fontSize = '0.9rem';
    toast.style.fontWeight = '500';
    toast.style.boxShadow = 'var(--shadow-lg)';
    toast.style.display = 'flex';
    toast.style.alignItems = 'center';
    toast.style.gap = '10px';
    toast.style.animation = 'slideIn 0.3s ease forwards';
    toast.style.backdropFilter = 'blur(10px)';

    if (type === 'success') {
      toast.style.background = 'linear-gradient(135deg, #10B981 0%, #059669 100%)';
      toast.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
    } else if (type === 'info') {
      toast.style.background = 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)';
      toast.innerHTML = `<i class="fas fa-info-circle"></i> ${message}`;
    } else {
      toast.style.background = 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)';
      toast.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
    }

    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'slideOut 0.3s ease forwards';
      setTimeout(() => {
        toast.remove();
      }, 3000);
    }, 3000);
  };

  // Inject animations for toast
  const styleSheet = document.createElement("style");
  styleSheet.innerText = `
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(100%); opacity: 0; }
    }
  `;
  document.head.appendChild(styleSheet);

  // Initialize LocalStorage Data
  if (!localStorage.getItem('cart')) localStorage.setItem('cart', JSON.stringify([]));
  if (!localStorage.getItem('wishlist')) localStorage.setItem('wishlist', JSON.stringify([]));
  if (!localStorage.getItem('compare')) localStorage.setItem('compare', JSON.stringify([]));

  // Sync Badges helper
  window.syncBadges = function() {
    try {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
      const compare = JSON.parse(localStorage.getItem('compare') || '[]');

      const cartCountEl = document.getElementById('cartCount');
      if (cartCountEl) cartCountEl.textContent = cart.length;

      const wishlistCountEl = document.getElementById('wishlistCount');
      if (wishlistCountEl) wishlistCountEl.textContent = wishlist.length;

      const compareCountEl = document.getElementById('compareCount');
      if (compareCountEl) compareCountEl.textContent = compare.length;
    } catch (e) {
      console.error(e);
    }
  };
  syncBadges();

  // Dark Mode Toggle
  const darkModeToggle = document.getElementById('darkModeToggle');
  if (darkModeToggle) {
    const isDark = localStorage.getItem('theme') === 'dark';
    if (isDark) {
      document.body.classList.add('dark-mode');
      darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }

    darkModeToggle.addEventListener('click', () => {
      const wasDark = document.body.classList.toggle('dark-mode');
      localStorage.setItem('theme', wasDark ? 'dark' : 'light');
      darkModeToggle.innerHTML = wasDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
      showToast(wasDark ? 'Dark mode activated' : 'Light mode activated', 'info');
    });
  }

  // Header Dropdowns Toggles
  const notificationBtn = document.getElementById('notificationBtn');
  const notificationsDropdown = document.getElementById('notificationsDropdown');
  const userMenuBtn = document.getElementById('userMenuBtn');
  const profileDropdown = document.getElementById('profileDropdown');

  if (notificationBtn && notificationsDropdown) {
    notificationBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      notificationsDropdown.style.display = notificationsDropdown.style.display === 'none' ? 'block' : 'none';
      if (profileDropdown) profileDropdown.style.display = 'none';
    });
  }

  if (userMenuBtn && profileDropdown) {
    userMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      profileDropdown.style.display = profileDropdown.style.display === 'none' ? 'block' : 'none';
      if (notificationsDropdown) notificationsDropdown.style.display = 'none';
    });
  }

  // Close dropdowns on window click
  window.addEventListener('click', () => {
    if (notificationsDropdown) notificationsDropdown.style.display = 'none';
    if (profileDropdown) profileDropdown.style.display = 'none';
    const searchSuggestions = document.getElementById('searchSuggestions');
    if (searchSuggestions) searchSuggestions.style.display = 'none';
  });

  // Search Suggestions Logic
  const searchInput = document.getElementById('searchInput');
  const searchSuggestions = document.getElementById('searchSuggestions');
  if (searchInput && searchSuggestions) {
    searchInput.addEventListener('click', (e) => {
      e.stopPropagation();
      searchSuggestions.style.display = 'block';
    });

    searchInput.addEventListener('input', () => {
      const query = searchInput.value.toLowerCase();
      const items = searchSuggestions.querySelectorAll('.suggestion-item');
      items.forEach(item => {
        if (item.textContent.toLowerCase().includes(query)) {
          item.style.display = 'block';
        } else {
          item.style.display = 'none';
        }
      });
    });

    searchSuggestions.querySelectorAll('.suggestion-item').forEach(item => {
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        searchInput.value = item.textContent;
        searchSuggestions.style.display = 'none';
        showToast(`Searching for: ${item.textContent}`, 'info');
      });
    });
  }

  // Voice Search Mock
  const voiceSearchBtn = document.getElementById('voiceSearchBtn');
  if (voiceSearchBtn) {
    voiceSearchBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      showToast('Voice Search listening... Speak now!', 'info');
      setTimeout(() => {
        showToast('Voice detected: "iPhone 14"', 'success');
        if (searchInput) {
          searchInput.value = 'iPhone 14';
          if (searchSuggestions) searchSuggestions.style.display = 'block';
        }
      }, 2000);
    });
  }

  // Backend Cart Sync Helpers
  function getCartId() {
    let cartId = localStorage.getItem('cartId');
    if (!cartId) {
      cartId = 'cart_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
      localStorage.setItem('cartId', cartId);
    }
    return cartId;
  }

  // Product helper action (Cart, Wishlist, Compare)
  window.addToCart = function(id, name, price, img) {
    // 1. Update localStorage immediately
    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    cart.push({ id, name, price, img });
    localStorage.setItem('cart', JSON.stringify(cart));
    syncBadges();
    showToast(`Added ${name} to your Cart!`, 'success');

    // 2. Sync to backend
    const cartId = getCartId();
    fetch(API_BASE + '/cart/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cartId, id, name, price, img, quantity: 1 })
    }).catch(err => console.warn('[Cart Sync]', err.message));
  };


  window.addToWishlist = function(id, name, price, img) {
    let wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    if (!wishlist.some(item => item.id === id)) {
      wishlist.push({ id, name, price, img });
      localStorage.setItem('wishlist', JSON.stringify(wishlist));
      syncBadges();
      showToast(`Added ${name} to Wishlist!`, 'success');
    } else {
      showToast(`${name} is already in Wishlist!`, 'info');
    }
  };

  window.addToCompare = function(id, name, price, img) {
    let compare = JSON.parse(localStorage.getItem('compare') || '[]');
    if (compare.length >= 4) {
      showToast('You can compare a maximum of 4 products.', 'error');
      return;
    }
    if (!compare.some(item => item.id === id)) {
      compare.push({ id, name, price, img });
      localStorage.setItem('compare', JSON.stringify(compare));
      syncBadges();
      showToast(`Added ${name} to Compare!`, 'success');
    } else {
      showToast(`${name} is already in Compare list!`, 'info');
    }
  };

  // Back to Top Button
  const backToTop = document.createElement('button');
  backToTop.innerHTML = '<i class="fas fa-chevron-up"></i>';
  backToTop.style.position = 'fixed';
  backToTop.style.bottom = '80px';
  backToTop.style.right = '20px';
  backToTop.style.width = '44px';
  backToTop.style.height = '44px';
  backToTop.style.borderRadius = '50%';
  backToTop.style.background = 'var(--gradient-primary)';
  backToTop.style.color = 'white';
  backToTop.style.border = 'none';
  backToTop.style.cursor = 'pointer';
  backToTop.style.boxShadow = 'var(--shadow-md)';
  backToTop.style.display = 'none';
  backToTop.style.zIndex = '999';
  backToTop.style.transition = 'all var(--transition-fast)';
  document.body.appendChild(backToTop);

  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      backToTop.style.display = 'block';
    } else {
      backToTop.style.display = 'none';
    }
  });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ==========================================
  // UNIFIED PRODUCT SHOWCASE (API-BACKED)
  // ==========================================

  // Map a backend product document to the shape used by renderShowcase
  function mapProduct(p, badge = '') {
    return {
      id: p.id || p._id,
      name: p.name,
      category: p.category,
      price: p.price,
      oldPrice: p.originalPrice,
      img: p.image,
      badge: badge,
      inStock: p.stock > 0,
      fewLeft: p.stock > 0 && p.stock <= 5,
      rating: p.rating || 4,
      reviews: 0,
      desc: p.description
    };
  }

  // Populated asynchronously from backend
  let showcaseProducts = {
    recommended: [],
    flashdeals: [],
    bestsellers: [],
    newarrivals: [],
    recentlyviewed: []
  };

  // Fetch all products from backend and sort into tabs
  async function loadProductsFromAPI() {
    const res = await apiFetch('/products');
    const allProducts = (res && Array.isArray(res)) ? res : (res && Array.isArray(res.products) ? res.products : null);

    if (allProducts && allProducts.length) {
      const flashDeals = allProducts.filter(p => p.isFlashDeal);
      const featured   = allProducts.filter(p => p.isFeatured && !p.isFlashDeal);

      const apiRecommended = featured.slice(0, 4).map(p => mapProduct(p, 'Recommended'));
      const apiFlashdeals  = flashDeals.map(p => mapProduct(p, p.originalPrice ? `-${Math.round((1 - p.price / p.originalPrice) * 100)}%` : 'Deal'));
      const apiBestsellers  = featured.slice(4, 8).map(p => mapProduct(p, ''));
      const apiNewarrivals  = featured.slice(8, 12).map(p => mapProduct(p, 'New'));
      const apiRecentlyviewed = flashDeals.slice(0, 4).map(p => mapProduct(p, 'Recently Viewed'));

      showcaseProducts = {
        recommended: [...apiRecommended, ...showcaseProductsFallback.recommended].slice(0, 8),
        flashdeals: [...apiFlashdeals, ...showcaseProductsFallback.flashdeals].slice(0, 8),
        bestsellers: [...apiBestsellers, ...showcaseProductsFallback.bestsellers].slice(0, 8),
        newarrivals: [...apiNewarrivals, ...showcaseProductsFallback.newarrivals].slice(0, 8),
        recentlyviewed: [...apiRecentlyviewed, ...showcaseProductsFallback.recentlyviewed].slice(0, 8)
      };
    } else {
      showcaseProducts = { ...showcaseProductsFallback };
    }
  }

  // Placeholder until API loads — keep original hardcoded data as fallback
  const showcaseProductsFallback = {
    recommended: [
      {
        id: 'r1',
        name: 'Premium Wireless Earbuds Pro Active ANC',
        category: 'Audio & Sound',
        price: 2499,
        oldPrice: 4999,
        img: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
        badge: 'Recommended',
        inStock: true,
        rating: 4,
        reviews: 912,
        desc: 'Enjoy pure high-fidelity sound and elite active noise cancellation.'
      },
      {
        id: 'r2',
        name: 'Mechanical Backlit Gaming Keyboard (Brown Switches)',
        category: 'Accessories',
        price: 4999,
        oldPrice: 5899,
        img: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
        badge: '-15%',
        inStock: true,
        fewLeft: true,
        rating: 5,
        reviews: 432,
        desc: 'Experience typewriter-style tactical clicks and dynamic RGB illumination.'
      },
      {
        id: 'r3',
        name: 'Handcrafted Genuine Leather Bi-fold Wallet',
        category: 'Fashion',
        price: 1299,
        oldPrice: 2499,
        img: 'https://images.unsplash.com/photo-1627124718515-47f9931b3997?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
        badge: '',
        inStock: true,
        rating: 4,
        reviews: 1200,
        desc: 'Premium stitched genuine leather wallet featuring multi-card slots.'
      },
      {
        id: 'r4',
        name: 'Programmable Drip Coffee Maker & Espresso Center',
        category: 'Home Appliances',
        price: 7490,
        oldPrice: 9990,
        img: 'https://images.unsplash.com/photo-1517256064527-09c53b2d0c6b?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
        badge: '',
        inStock: true,
        rating: 4.5,
        reviews: 89,
        desc: 'Brew premium morning coffees and rich espressos easily.'
      }
    ],
    flashdeals: [
      {
        id: 'fs1',
        name: 'Sony WH-1000XM4 Wireless Noise Cancelling Headphones',
        category: 'Audio & Sound',
        price: 18990,
        oldPrice: 29990,
        img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
        badge: '-40%',
        inStock: true,
        fewLeft: true,
        rating: 4,
        reviews: 4200,
        desc: 'Industry-leading noise canceling with Dual Noise Sensor technology.'
      },
      {
        id: 'fs2',
        name: 'Polaroid Instant Vintage Camera with Flash',
        category: 'Cameras',
        price: 4499,
        oldPrice: 5999,
        img: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
        badge: '-25%',
        inStock: true,
        rating: 5,
        reviews: 1800,
        desc: 'Point, shoot, and keep: the classic vintage polaroid style.'
      },
      {
        id: 'fs3',
        name: 'Nike Air Max 270 React Running Shoes',
        category: 'Footwear',
        price: 12500,
        oldPrice: 14995,
        img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
        badge: '-15%',
        inStock: true,
        rating: 4.5,
        reviews: 3500,
        desc: 'Elevated look meets modern technology for maximum responsiveness.'
      },
      {
        id: 'fs4',
        name: 'Apple Watch Series 8 GPS + Cellular',
        category: 'Wearables',
        price: 34900,
        oldPrice: 69800,
        img: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
        badge: '-50%',
        inStock: false,
        rating: 5,
        reviews: 8900,
        desc: 'Advanced sensors provide insights to help you better understand your health.'
      }
    ],
    bestsellers: [
      {
        id: 'b1',
        name: 'Fitness Tracker Band with 24/7 Heart Rate',
        category: 'Wearables',
        price: 2999,
        oldPrice: 4999,
        img: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
        badge: '#1 Seller',
        inStock: true,
        rating: 5,
        reviews: 10200,
        desc: 'Robust sport tracking with continuous heart rate and sleep logs.'
      },
      {
        id: 'b2',
        name: 'Multiport USB-C Hub 8-in-1 Adapter',
        category: 'Electronics',
        price: 1499,
        oldPrice: 2999,
        img: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
        badge: '',
        inStock: true,
        rating: 4,
        reviews: 3400,
        desc: 'Expand single ports into multiple HDMI, SD card, and USB connections.'
      },
      {
        id: 'b3',
        name: 'Ergonomic Office Chair with High Back Mesh Support',
        category: 'Home & Furniture',
        price: 15900,
        oldPrice: 22900,
        img: 'https://images.unsplash.com/photo-1505797149-43b0069ec26b?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
        badge: '',
        inStock: true,
        fewLeft: true,
        rating: 4.5,
        reviews: 815,
        desc: 'Premium lumbar-supporting high-back mesh office chair.'
      },
      {
        id: 'b4',
        name: 'Vacuum Insulated Stainless Steel Water Bottle',
        category: 'Kitchen & Dining',
        price: 999,
        oldPrice: 1999,
        img: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
        badge: '',
        inStock: true,
        rating: 4,
        reviews: 1400,
        desc: 'Double-walled steel flasks preserving ice-cold temperature for 24 hours.'
      }
    ],
    newarrivals: [
      {
        id: 'n1',
        name: 'Ultra Wireless RGB Gaming Mouse (16k DPI)',
        category: 'Gaming',
        price: 3999,
        oldPrice: 4999,
        img: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
        badge: 'New',
        inStock: true,
        rating: 4,
        reviews: 45,
        desc: 'Flawless optical tracking with lightweight ergonomic layout.'
      },
      {
        id: 'n2',
        name: 'WiFi RGB Smart Table Lamp (Alexa & Google Support)',
        category: 'Smart Home',
        price: 3499,
        oldPrice: 4499,
        img: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
        badge: 'New',
        inStock: true,
        rating: 4,
        reviews: 12,
        desc: 'Paint bedrooms with millions of rich colors via smooth app-controls.'
      },
      {
        id: 'n3',
        name: 'Waterproof Anti-Theft Travel Backpack',
        category: 'Travel & Accessories',
        price: 2499,
        oldPrice: 4500,
        img: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
        badge: 'New',
        inStock: true,
        rating: 4.5,
        reviews: 118,
        desc: 'Slash-proof travel bag with hidden zippers and integrated USB chargers.'
      },
      {
        id: 'n4',
        name: 'Essential Oils Ultrasonic Mist Diffuser',
        category: 'Smart Home',
        price: 1899,
        oldPrice: 2999,
        img: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
        badge: 'New',
        inStock: true,
        rating: 4,
        reviews: 89,
        desc: 'Relaxing mist generator with dynamic color moods.'
      }
    ],
    recentlyviewed: [
      {
        id: 'rv1',
        name: 'Sony WH-1000XM4 Wireless Noise Cancelling Headphones',
        category: 'Audio & Sound',
        price: 18990,
        oldPrice: 29990,
        img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
        badge: 'Recently Viewed',
        inStock: true,
        rating: 4,
        reviews: 4200,
        desc: 'Top-tier overhead headphones featuring auto NC optimizer.'
      },
      {
        id: 'rv2',
        name: 'Polaroid Instant Vintage Camera with Flash',
        category: 'Cameras',
        price: 4499,
        oldPrice: 5999,
        img: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
        badge: 'Recently Viewed',
        inStock: true,
        rating: 5,
        reviews: 1800,
        desc: 'Authentic retro instant print camera matching timeless vintage colors.'
      },
      {
        id: 'rv3',
        name: 'Nike Air Max 270 React Running Shoes',
        category: 'Footwear',
        price: 12500,
        oldPrice: 15999,
        img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
        badge: 'Recently Viewed',
        inStock: true,
        rating: 4.5,
        reviews: 3500,
        desc: 'Elite lifestyle sneaker design offering ultimate foot cushion support.'
      },
      {
        id: 'rv4',
        name: 'Apple Watch Series 8 GPS Smartwatch',
        category: 'Wearables',
        price: 34900,
        oldPrice: 45900,
        img: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80',
        badge: 'Recently Viewed',
        inStock: true,
        rating: 5,
        reviews: 2100,
        desc: 'Always-On retina screen display with advanced blood-oxygen tracking.'
      }
    ]
  };

  const showcaseGridEl = document.getElementById('showcaseGrid');

  function renderShowcase(category) {
    if (!showcaseGridEl) return;

    showcaseGridEl.classList.add('fade-out');

    setTimeout(() => {
      showcaseGridEl.innerHTML = '';
      const products = showcaseProducts[category] || [];

      products.forEach(p => {
        let starsHtml = '';
        const fullStars = Math.floor(p.rating);
        const hasHalf = p.rating % 1 !== 0;
        for (let i = 0; i < 5; i++) {
          if (i < fullStars) {
            starsHtml += '<i class="fas fa-star star"></i>';
          } else if (i === fullStars && hasHalf) {
            starsHtml += '<i class="fas fa-star-half-alt star"></i>';
          } else {
            starsHtml += '<i class="fas fa-star star empty"></i>';
          }
        }

        const stockLabel = p.inStock
          ? `<span style="color: #10B981; font-weight: 600; font-size: 0.8rem;">🟢 In Stock</span>`
          : `<span style="color: #EF4444; font-weight: 600; font-size: 0.8rem;">🔴 Out of Stock</span>`;

        const badgeHtml = p.badge
          ? `<div class="product-badges"><span class="product-badge badge-new">${p.badge}</span></div>`
          : '';

        const cartBtn = p.inStock
          ? `<button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart('${p.id}', '${p.name.replace(/'/g, "\\'")}', ${p.price}, '${p.img}')">
              <i class="fas fa-plus"></i>
            </button>`
          : `<button class="add-to-cart-btn" disabled style="background: var(--text-light); cursor: not-allowed;" title="Out of Stock">
              <i class="fas fa-ban"></i>
            </button>`;

        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
          ${badgeHtml}
          <div class="product-actions">
            <button class="p-action-btn favorite" onclick="event.stopPropagation(); addToWishlist('${p.id}', '${p.name.replace(/'/g, "\\'")}', ${p.price}, '${p.img}')" title="Add to Wishlist">
              <i class="far fa-heart"></i>
            </button>
            <button class="p-action-btn" onclick="event.stopPropagation(); addToCompare('${p.id}', '${p.name.replace(/'/g, "\\'")}', ${p.price}, '${p.img}')" title="Compare">
              <i class="fas fa-balance-scale"></i>
            </button>
            <button class="p-action-btn" onclick="event.stopPropagation(); openQuickView('${p.id}')" title="Quick View">
              <i class="far fa-eye"></i>
            </button>
          </div>
          <div class="product-img-wrapper" style="cursor: pointer;" onclick="window.location.href='${getPagePath('product.html')}?id=${p.id}'">
            <img class="product-img-zoom" src="${p.img}" alt="${p.name}">
          </div>
          <div class="product-category" style="display: flex; justify-content: space-between;">
            <span>${p.category}</span>
            ${p.fewLeft ? '<span style="color: #EC4899; font-weight: 600; font-size: 0.8rem;">🟠 Few Left</span>' : stockLabel}
          </div>
          <h3 class="product-title" style="cursor: pointer;" onclick="window.location.href='${getPagePath('product.html')}?id=${p.id}'">
            <a href="${getPagePath('product.html')}?id=${p.id}">${p.name}</a>
          </h3>
          <div class="product-rating">
            ${starsHtml}
            <span class="rating-count">(${p.reviews >= 1000 ? (p.reviews/1000).toFixed(1)+'k' : p.reviews} reviews)</span>
          </div>
          <div class="product-footer">
            <div class="price-wrap">
              <span class="current-price">₹${p.price.toLocaleString('en-IN')}</span>
              ${p.oldPrice ? `<span class="old-price">₹${p.oldPrice.toLocaleString('en-IN')}</span>` : ''}
            </div>
            ${cartBtn}
          </div>
        `;
        showcaseGridEl.appendChild(card);
      });

      showcaseGridEl.classList.remove('fade-out');
      showcaseGridEl.classList.add('fade-in');
    }, 300);
  }

  // Bind Showcase Tab button clicks
  document.querySelectorAll('.showcase-tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.showcase-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.getAttribute('data-category');
      renderShowcase(cat);
    });
  });

  // Global methods for Quick View modal
  window.openQuickView = function(productId) {
    let targetProd = null;
    for (const cat in showcaseProducts) {
      const found = showcaseProducts[cat].find(p => p.id === productId);
      if (found) {
        targetProd = found;
        break;
      }
    }

    if (!targetProd) return;

    const modalBody = document.getElementById('quickViewBody');
    if (!modalBody) return;

    let starsHtml = '';
    const fullStars = Math.floor(targetProd.rating);
    const hasHalf = targetProd.rating % 1 !== 0;
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        starsHtml += '<i class="fas fa-star star"></i>';
      } else if (i === fullStars && hasHalf) {
        starsHtml += '<i class="fas fa-star-half-alt star"></i>';
      } else {
        starsHtml += '<i class="fas fa-star star empty"></i>';
      }
    }

    modalBody.innerHTML = `
      <div class="quickview-img-section">
        <img src="${targetProd.img}" alt="${targetProd.name}">
      </div>
      <div class="quickview-info-section">
        <span class="pd-brand-tag" style="width: fit-content; margin-bottom: 5px;">${targetProd.category}</span>
        <h2 class="quickview-title">${targetProd.name}</h2>
        <div class="quickview-rating">
          ${starsHtml}
          <span>(${targetProd.reviews} reviews)</span>
        </div>
        <div class="quickview-price-row">
          <span class="current-price" style="font-size: 1.5rem;">₹${targetProd.price.toLocaleString('en-IN')}</span>
          ${targetProd.oldPrice ? `<span class="old-price" style="font-size: 1rem;">₹${targetProd.oldPrice.toLocaleString('en-IN')}</span>` : ''}
        </div>
        <p class="quickview-desc">${targetProd.desc || 'Premium selected item made with fine craftsmanship and components. Order yours today.'}</p>
        <div style="display: flex; gap: 10px; margin-top: 15px;">
          ${targetProd.inStock
            ? `<button class="btn btn-primary" onclick="addToCart('${targetProd.id}', '${targetProd.name.replace(/'/g, "\\'")}', ${targetProd.price}, '${targetProd.img}'); closeQuickView();" style="flex: 1;">Add to Cart <i class="fas fa-shopping-bag"></i></button>`
            : `<button class="btn btn-primary" disabled style="flex: 1; background: var(--text-light); cursor: not-allowed;"><i class="fas fa-ban"></i> Out of Stock</button>`
          }
          <button class="btn btn-secondary" onclick="addToWishlist('${targetProd.id}', '${targetProd.name.replace(/'/g, "\\'")}', ${targetProd.price}, '${targetProd.img}'); closeQuickView();" style="padding: 10px 15px;"><i class="far fa-heart"></i></button>
        </div>
      </div>
    `;

    document.getElementById('quickViewModal').classList.add('active');
  };

  window.closeQuickView = function() {
    const modal = document.getElementById('quickViewModal');
    if (modal) modal.classList.remove('active');
  };

  // Initial showcase render — fetch from backend first, then render
  loadProductsFromAPI().then(() => {
    renderShowcase('recommended');
  }).catch(() => {
    // Use fallback on API error
    showcaseProducts = showcaseProductsFallback;
    renderShowcase('recommended');
  });
});

