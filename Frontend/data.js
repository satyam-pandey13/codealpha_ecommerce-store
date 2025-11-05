// Sample product data
const products = [
    {
        id: 1,
        name: "Wireless Headphones",
        price: 99.99,
        description: "Premium wireless headphones with noise cancellation and 30-hour battery life. Experience crystal-clear audio quality.",
        image: "🎧",
        category: "Electronics",
        stock: 50,
        rating: 4.8,
        reviews: 342
    },
    {
        id: 2,
        name: "Smart Watch",
        price: 299.99,
        description: "Advanced smartwatch with health monitoring, GPS, and 7-day battery life. Stay connected and track your fitness goals.",
        image: "⌚",
        category: "Electronics",
        stock: 30,
        rating: 4.6,
        reviews: 128
    },
    {
        id: 3,
        name: "Laptop Backpack",
        price: 59.99,
        description: "Durable laptop backpack with anti-theft design and USB charging port. Perfect for work and travel.",
        image: "🎒",
        category: "Accessories",
        stock: 75,
        rating: 4.7,
        reviews: 89
    },
    {
        id: 4,
        name: "Bluetooth Speaker",
        price: 79.99,
        description: "Portable Bluetooth speaker with 360-degree sound and waterproof design. Perfect for outdoor adventures.",
        image: "🔊",
        category: "Electronics",
        stock: 45,
        rating: 4.5,
        reviews: 203
    },
    {
        id: 5,
        name: "Gaming Mouse",
        price: 49.99,
        description: "High-precision gaming mouse with RGB lighting and programmable buttons. Enhance your gaming performance.",
        image: "🖱️",
        category: "Gaming",
        stock: 60,
        rating: 4.9,
        reviews: 156
    },
    {
        id: 6,
        name: "Phone Case",
        price: 24.99,
        description: "Protective phone case with shock absorption and wireless charging compatibility. Keep your phone safe in style.",
        image: "📱",
        category: "Accessories",
        stock: 100,
        rating: 4.3,
        reviews: 67
    },
    {
        id: 7,
        name: "Coffee Maker",
        price: 149.99,
        description: "Programmable coffee maker with built-in grinder and thermal carafe. Start your day with perfect coffee.",
        image: "☕",
        category: "Kitchen",
        stock: 25,
        rating: 4.6,
        reviews: 94
    },
    {
        id: 8,
        name: "Yoga Mat",
        price: 39.99,
        description: "Premium non-slip yoga mat with alignment lines and carrying strap. Perfect for all types of yoga practice.",
        image: "🧘",
        category: "Fitness",
        stock: 40,
        rating: 4.8,
        reviews: 112
    }
];

// Sample user data (in a real app, this would be handled by the backend)
let users = [
    {
        id: 1,
        name: "John Doe",
        email: "john@example.com",
        password: "password123", // In reality, this would be hashed
        address: "123 Main St, City, State 12345",
        orders: []
    }
];

// Application configuration
const config = {
    appName: "TechStore",
    currency: "USD",
    currencySymbol: "$",
    taxRate: 0.08, // 8% tax
    shippingCost: 9.99,
    freeShippingThreshold: 100,
    maxCartItems: 99,
    
    // API endpoints (for future backend integration)
    api: {
        baseUrl: "/api",
        endpoints: {
            products: "/products",
            users: "/users",
            orders: "/orders",
            auth: "/auth"
        }
    },
    
    // Validation rules
    validation: {
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        password: {
            minLength: 6,
            requireNumbers: false,
            requireSpecialChars: false
        },
        phone: /^\(\d{3}\)\s\d{3}-\d{4}$/,
        zipCode: /^\d{5}(-\d{4})?$/
    },
    
    // UI settings
    ui: {
        animationDuration: 300,
        toastDuration: 3000,
        modalFadeTime: 200
    }
};

// Utility functions
const utils = {
    // Format currency
    formatCurrency: (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: config.currency
        }).format(amount);
    },
    
    // Generate random ID
    generateId: () => {
        return Date.now() + Math.random().toString(36).substr(2, 9);
    },
    
    // Generate order ID
    generateOrderId: () => {
        return 'ORD-' + Date.now().toString(36).toUpperCase();
    },
    
    // Validate email
    isValidEmail: (email) => {
        return config.validation.email.test(email);
    },
    
    // Validate password
    isValidPassword: (password) => {
        if (password.length < config.validation.password.minLength) {
            return false;
        }
        if (config.validation.password.requireNumbers && !/\d/.test(password)) {
            return false;
        }
        if (config.validation.password.requireSpecialChars && !/[!@#$%^&*]/.test(password)) {
            return false;
        }
        return true;
    },
    
    // Debounce function
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    // Format date
    formatDate: (date) => {
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(new Date(date));
    },
    
    // Calculate shipping cost
    calculateShipping: (total) => {
        return total >= config.freeShippingThreshold ? 0 : config.shippingCost;
    },
    
    // Calculate tax
    calculateTax: (subtotal) => {
        return subtotal * config.taxRate;
    },
    
    // Show toast notification
    showToast: (message, type = 'info') => {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        
        const toastStyles = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: ${type === 'success' ? '#00b894' : type === 'error' ? '#ff4757' : '#667eea'};
            color: white;
            border-radius: 10px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            z-index: 10000;
            animation: slideInRight 0.3s ease-out, slideOutRight 0.3s ease-in ${config.ui.toastDuration - 300}ms;
            font-weight: 500;
        `;
        
        toast.style.cssText = toastStyles;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, config.ui.toastDuration);
    },
    
    // Local storage helpers
    storage: {
        get: (key, defaultValue = null) => {
            try {
                const item = localStorage.getItem(key);
                return item ? JSON.parse(item) : defaultValue;
            } catch (error) {
                console.error('Error reading from localStorage:', error);
                return defaultValue;
            }
        },
        
        set: (key, value) => {
            try {
                localStorage.setItem(key, JSON.stringify(value));
                return true;
            } catch (error) {
                console.error('Error writing to localStorage:', error);
                return false;
            }
        },
        
        remove: (key) => {
            try {
                localStorage.removeItem(key);
                return true;
            } catch (error) {
                console.error('Error removing from localStorage:', error);
                return false;
            }
        }
    }
};

// Add toast animation styles to the page
const toastStyles = document.createElement('style');
toastStyles.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(toastStyles);

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { products, users, config, utils };
}