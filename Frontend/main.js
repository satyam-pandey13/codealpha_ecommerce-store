// Main Application Logic and Global Functions

// Application initialization
document.addEventListener('DOMContentLoaded', function() {
    console.log('TechStore E-commerce Application Initialized');
    
    // Initialize all components
    initializeApp();
    
    // Load initial data
    loadInitialData();
    
    // Setup global event listeners
    setupGlobalEventListeners();
    
    // Show welcome message for first-time visitors
    showWelcomeMessage();
});

// Initialize the application
function initializeApp() {
    // Check browser compatibility
    checkBrowserCompatibility();
    
    // Setup service worker for PWA features (if needed)
    setupServiceWorker();
    
    // Initialize responsive image loading
    initializeLazyLoading();
    
    // Setup keyboard navigation
    setupKeyboardNavigation();
}

// Load initial application data
function loadInitialData() {
    // Load cart from storage
    cart.loadFromStorage();
    
    // Load user session
    auth.loadCurrentUser();
    
    // Render initial products
    productManager.renderProducts();
    
    // Load user preferences
    loadUserPreferences();
}

// Setup global event listeners
function setupGlobalEventListeners() {
    // Close modals when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            const modal = event.target;
            closeModal(modal.id);
        }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', function(event) {
        // ESC to close modals
        if (event.key === 'Escape') {
            const openModal = document.querySelector('.modal[style*="display: block"]');
            if (openModal) {
                closeModal(openModal.id);
            }
        }
        
        // Ctrl+K to focus search
        if (event.ctrlKey && event.key === 'k') {
            event.preventDefault();
            const searchInput = document.getElementById('searchInput');
            if (searchInput) {
                searchInput.focus();
                searchInput.select();
            }
        }
    });

    // Handle browser back button
    window.addEventListener('popstate', function(event) {
        // Close any open modals
        const openModals = document.querySelectorAll('.modal[style*="display: block"]');
        openModals.forEach(modal => closeModal(modal.id));
    });

    // Handle online/offline status
    window.addEventListener('online', function() {
        utils.showToast('Connection restored', 'success');
    });

    window.addEventListener('offline', function() {
        utils.showToast('You are currently offline', 'info');
    });

    // Smooth scrolling for anchor links
    document.addEventListener('click', function(event) {
        if (event.target.matches('a[href^="#"]')) {
            event.preventDefault();
            const targetId = event.target.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        }
    });
}

// Modal management functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
        
        // Focus first input field
        const firstInput = modal.querySelector('input, textarea, select');
        if (firstInput) {
            setTimeout(() => firstInput.focus(), 100);
        }
        
        // Add to browser history for back button support
        history.pushState({ modalOpen: modalId }, '', '');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = ''; // Restore scrolling
        
        // Clear any form data if needed
        clearModalForms(modal);
    }
}

// Clear form data in modals
function clearModalForms(modal) {
    const forms = modal.querySelectorAll('form');
    forms.forEach(form => {
        // Don't clear checkout form as user might want to retry
        if (!form.id.includes('checkout')) {
            const inputs = form.querySelectorAll('input:not([type="submit"]), textarea, select');
            inputs.forEach(input => {
                input.value = '';
                input.style.borderColor = '';
            });
            
            // Remove validation messages
            const validationElements = form.querySelectorAll('.validation-error, .validation-success');
            validationElements.forEach(el => el.remove());
        }
    });
}

// Check browser compatibility
function checkBrowserCompatibility() {
    const requiredFeatures = [
        'localStorage',
        'JSON',
        'addEventListener'
    ];
    
    const unsupportedFeatures = requiredFeatures.filter(feature => {
        return !(feature in window) && !(feature in window[feature]);
    });
    
    if (unsupportedFeatures.length > 0) {
        console.warn('Some features may not work in this browser:', unsupportedFeatures);
        utils.showToast('Some features may not work properly in your browser', 'error');
    }
}

// Setup service worker for PWA features
function setupServiceWorker() {
    if ('serviceWorker' in navigator) {
        // In a real application, you would register a service worker here
        console.log('Service Worker support detected');
    }
}

// Initialize lazy loading for images
function initializeLazyLoading() {
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.classList.add('loaded');
                        imageObserver.unobserve(img);
                    }
                }
            });
        });

        // Observe all images with data-src
        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
}

// Setup keyboard navigation
function setupKeyboardNavigation() {
    // Add keyboard navigation for product grid
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach((card, index) => {
        card.setAttribute('tabindex', '0');
        card.addEventListener('keydown', function(event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                const productId = parseInt(card.dataset.productId);
                showProductDetails(productId);
            }
        });
    });
}

// Load user preferences
function loadUserPreferences() {
    const preferences = utils.storage.get('userPreferences', {
        theme: 'light',
        currency: 'USD',
        language: 'en',
        notifications: true
    });
    
    // Apply preferences
    applyUserPreferences(preferences);
}

// Apply user preferences
function applyUserPreferences(preferences) {
    // Theme
    if (preferences.theme === 'dark') {
        document.body.classList.add('dark-theme');
    }
    
    // Currency (already handled in utils)
    config.currency = preferences.currency || 'USD';
    
    // Language (placeholder for i18n)
    document.documentElement.lang = preferences.language || 'en';
}

// Show welcome message for first-time visitors
function showWelcomeMessage() {
    const hasVisited = utils.storage.get('hasVisited', false);
    
    if (!hasVisited) {
        setTimeout(() => {
            utils.showToast('Welcome to TechStore! 🛍️ Discover amazing products at great prices!', 'success');
            utils.storage.set('hasVisited', true);
        }, 2000);
    }
}

// Search functionality
function initializeGlobalSearch() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        // Add search suggestions
        const searchSuggestions = document.createElement('div');
        searchSuggestions.id = 'searchSuggestions';
        searchSuggestions.className = 'search-suggestions';
        searchSuggestions.style.cssText = `
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: white;
            border: 1px solid #e1e8ed;
            border-radius: 10px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
            max-height: 300px;
            overflow-y: auto;
            z-index: 1000;
            display: none;
        `;
        
        searchInput.parentNode.style.position = 'relative';
        searchInput.parentNode.appendChild(searchSuggestions);
        
        // Show suggestions on focus
        searchInput.addEventListener('focus', () => {
            if (searchInput.value.trim()) {
                showSearchSuggestions(searchInput.value);
            }
        });
        
        // Hide suggestions when clicking outside
        document.addEventListener('click', (e) => {
            if (!searchInput.contains(e.target) && !searchSuggestions.contains(e.target)) {
                searchSuggestions.style.display = 'none';
            }
        });
    }
}

// Show search suggestions
function showSearchSuggestions(query) {
    const suggestions = document.getElementById('searchSuggestions');
    if (!suggestions || query.length < 2) return;
    
    // Get matching products
    const matches = products.filter(product => 
        product.name.toLowerCase().includes(query.toLowerCase()) ||
        product.category.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 5);
    
    if (matches.length === 0) {
        suggestions.style.display = 'none';
        return;
    }
    
    suggestions.innerHTML = matches.map(product => `
        <div class="suggestion-item" style="padding: 0.75rem; cursor: pointer; border-bottom: 1px solid #eee; display: flex; align-items: center; gap: 1rem;"
             onclick="selectSuggestion('${product.name}', ${product.id})">
            <span style="font-size: 1.5rem;">${product.image}</span>
            <div>
                <div style="font-weight: 500;">${product.name}</div>
                <div style="font-size: 0.9rem; color: #666;">${utils.formatCurrency(product.price)} • ${product.category}</div>
            </div>
        </div>
    `).join('');
    
    suggestions.style.display = 'block';
}

// Select search suggestion
function selectSuggestion(productName, productId) {
    const searchInput = document.getElementById('searchInput');
    const suggestions = document.getElementById('searchSuggestions');
    
    if (searchInput) {
        searchInput.value = productName;
    }
    
    if (suggestions) {
        suggestions.style.display = 'none';
    }
    
    // Show product details
    showProductDetails(productId);
}

// Performance monitoring
function initializePerformanceMonitoring() {
    // Monitor page load performance
    window.addEventListener('load', () => {
        const loadTime = performance.now();
        console.log(`Page loaded in ${loadTime.toFixed(2)}ms`);
        
        // Track large images
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            if (img.naturalWidth > 1000 || img.naturalHeight > 1000) {
                console.warn('Large image detected:', img.src);
            }
        });
    });
    
    // Monitor memory usage (if available)
    if ('memory' in performance) {
        setInterval(() => {
            const memory = performance.memory;
            if (memory.usedJSHeapSize > 50 * 1024 * 1024) { // 50MB
                console.warn('High memory usage detected');
            }
        }, 60000); // Check every minute
    }
}

// Error handling
function setupGlobalErrorHandling() {
    // Catch JavaScript errors
    window.addEventListener('error', (event) => {
        console.error('Global error:', event.error);
        utils.showToast('Something went wrong. Please refresh the page.', 'error');
    });
    
    // Catch unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
        console.error('Unhandled promise rejection:', event.reason);
        event.preventDefault(); // Prevent default browser behavior
    });
    
    // Catch network errors
    window.addEventListener('offline', () => {
        utils.showToast('You are currently offline. Some features may not work.', 'info');
    });
}

// Accessibility enhancements
function enhanceAccessibility() {
    // Add skip to main content link
    const skipLink = document.createElement('a');
    skipLink.href = '#main';
    skipLink.textContent = 'Skip to main content';
    skipLink.className = 'skip-link';
    skipLink.style.cssText = `
        position: absolute;
        top: -100px;
        left: 0;
        background: #667eea;
        color: white;
        padding: 0.5rem 1rem;
        text-decoration: none;
        z-index: 10000;
        transition: top 0.3s;
    `;
    
    skipLink.addEventListener('focus', () => {
        skipLink.style.top = '0';
    });
    
    skipLink.addEventListener('blur', () => {
        skipLink.style.top = '-100px';
    });
    
    document.body.insertBefore(skipLink, document.body.firstChild);
    
    // Add ARIA labels to interactive elements
    const cartIcon = document.querySelector('.cart-icon');
    if (cartIcon) {
        cartIcon.setAttribute('aria-label', 'Shopping cart');
        cartIcon.setAttribute('role', 'button');
    }
    
    // Add focus indicators
    const focusStyle = document.createElement('style');
    focusStyle.textContent = `
        .product-card:focus,
        .btn:focus,
        input:focus,
        textarea:focus,
        select:focus {
            outline: 3px solid #667eea;
            outline-offset: 2px;
        }
        
        @media (prefers-reduced-motion: reduce) {
            * {
                transition: none !important;
                animation: none !important;
            }
        }
    `;
    document.head.appendChild(focusStyle);
}

// Analytics tracking (placeholder)
function initializeAnalytics() {
    // In a real application, you would initialize Google Analytics, 
    // Adobe Analytics, or similar service here
    console.log('Analytics initialized (placeholder)');
    
    // Track page views
    trackPageView(window.location.pathname);
    
    // Track user interactions
    trackUserInteractions();
}

// Track page view
function trackPageView(page) {
    console.log('Page view tracked:', page);
    // In reality: gtag('config', 'GA_MEASUREMENT_ID', { page_path: page });
}

// Track user interactions
function trackUserInteractions() {
    // Track button clicks
    document.addEventListener('click', (event) => {
        if (event.target.matches('.btn, .product-card, .nav-links a')) {
            const elementText = event.target.textContent || event.target.getAttribute('aria-label');
            console.log('Interaction tracked:', elementText);
            // In reality: gtag('event', 'click', { event_label: elementText });
        }
    });
    
    // Track search queries
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', utils.debounce((event) => {
            if (event.target.value.length > 2) {
                console.log('Search tracked:', event.target.value);
                // In reality: gtag('event', 'search', { search_term: event.target.value });
            }
        }, 1000));
    }
}

// SEO enhancements
function enhanceSEO() {
    // Update page title dynamically
    document.title = 'TechStore - Premium Electronics & Accessories';
    
    // Add meta description
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
        metaDescription = document.createElement('meta');
        metaDescription.name = 'description';
        metaDescription.content = 'Shop the latest electronics, accessories, and tech gadgets at TechStore. Premium quality products with fast shipping and excellent customer service.';
        document.head.appendChild(metaDescription);
    }
    
    // Add structured data (JSON-LD)
    const structuredData = {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "name": "TechStore",
        "url": window.location.origin,
        "description": "Premium electronics and accessories store",
        "potentialAction": {
            "@type": "SearchAction",
            "target": window.location.origin + "?search={search_term_string}",
            "query-input": "required name=search_term_string"
        }
    };
    
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(structuredData);
    document.head.appendChild(script);
}

// Initialize all features
function initializeAdvancedFeatures() {
    initializeGlobalSearch();
    initializePerformanceMonitoring();
    setupGlobalErrorHandling();
    enhanceAccessibility();
    initializeAnalytics();
    enhanceSEO();
}

// Newsletter subscription (placeholder)
function subscribeToNewsletter() {
    const email = prompt('Enter your email to subscribe to our newsletter:');
    if (email && utils.isValidEmail(email)) {
        // In a real app, this would make an API call
        utils.showToast('Thank you for subscribing! 📧', 'success');
        console.log('Newsletter subscription:', email);
    } else if (email) {
        utils.showToast('Please enter a valid email address', 'error');
    }
}

// Social sharing functions
function shareProduct(productId) {
    const product = productManager.getProductById(productId);
    if (!product) return;
    
    const shareData = {
        title: product.name,
        text: `Check out this amazing ${product.name} at TechStore!`,
        url: window.location.href + '?product=' + productId
    };
    
    if (navigator.share) {
        navigator.share(shareData).catch(console.error);
    } else {
        // Fallback to clipboard
        navigator.clipboard.writeText(shareData.url).then(() => {
            utils.showToast('Product link copied to clipboard!', 'success');
        }).catch(() => {
            utils.showToast('Unable to share product', 'error');
        });
    }
}

// Wishlist functionality (placeholder)
function toggleWishlist(productId) {
    if (!auth.requireAuth('add items to wishlist')) return;
    
    let wishlist = utils.storage.get('wishlist', []);
    const index = wishlist.indexOf(productId);
    
    if (index > -1) {
        wishlist.splice(index, 1);
        utils.showToast('Removed from wishlist', 'info');
    } else {
        wishlist.push(productId);
        utils.showToast('Added to wishlist ❤️', 'success');
    }
    
    utils.storage.set('wishlist', wishlist);
}

// Compare products functionality (placeholder)
function addToCompare(productId) {
    let compareList = utils.storage.get('compareList', []);
    
    if (compareList.length >= 4) {
        utils.showToast('You can compare up to 4 products', 'info');
        return;
    }
    
    if (compareList.includes(productId)) {
        utils.showToast('Product already in comparison', 'info');
        return;
    }
    
    compareList.push(productId);
    utils.storage.set('compareList', compareList);
    utils.showToast('Added to comparison', 'success');
}

// Initialize advanced features after DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Small delay to ensure all other scripts are loaded
    setTimeout(initializeAdvancedFeatures, 500);
});

// Export global functions for external use
window.TechStore = {
    cart: () => cart,
    auth: () => auth,
    products: () => productManager,
    checkout: () => checkoutManager,
    utils: () => utils,
    config: () => config
};

// Development helpers (only in development mode)
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    window.devHelpers = {
        clearAllData: () => {
            localStorage.clear();
            location.reload();
        },
        addTestProducts: () => {
            for (let i = 0; i < 5; i++) {
                cart.addItem(Math.floor(Math.random() * products.length) + 1);
            }
        },
        simulateSlowNetwork: () => {
            const originalFetch = window.fetch;
            window.fetch = (...args) => {
                return new Promise(resolve => {
                    setTimeout(() => resolve(originalFetch(...args)), 2000);
                });
            };
        }
    };
    
    console.log('Development helpers available: window.devHelpers');
}