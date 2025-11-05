// Product Management System
class ProductManager {
    constructor() {
        this.currentPage = 1;
        this.itemsPerPage = 8;
        this.currentCategory = 'all';
        this.currentSort = 'default';
        this.searchQuery = '';
        this.init();
    }

    // Initialize product manager
    init() {
        this.renderProducts();
        this.initializeEventListeners();
    }

    // Initialize event listeners
    initializeEventListeners() {
        // Search functionality
        this.initializeSearch();
        
        // Filter and sort functionality
        this.initializeFilters();
    }

    // Initialize search functionality
    initializeSearch() {
        let searchInput = document.getElementById('searchInput');
        
        // Create search input if it doesn't exist
        if (!searchInput) {
            const searchContainer = document.createElement('div');
            searchContainer.className = 'search-container';
            searchContainer.style.cssText = `
                margin-bottom: 2rem;
                display: flex;
                gap: 1rem;
                align-items: center;
                flex-wrap: wrap;
                justify-content: center;
            `;
            
            searchContainer.innerHTML = `
                <input type="text" id="searchInput" placeholder="Search products..." 
                       style="padding: 0.75rem; border: 2px solid #e1e8ed; border-radius: 25px; width: 300px; font-size: 1rem;">
                <select id="categoryFilter" style="padding: 0.75rem; border: 2px solid #e1e8ed; border-radius: 25px;">
                    <option value="all">All Categories</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Gaming">Gaming</option>
                    <option value="Kitchen">Kitchen</option>
                    <option value="Fitness">Fitness</option>
                </select>
                <select id="sortSelect" style="padding: 0.75rem; border: 2px solid #e1e8ed; border-radius: 25px;">
                    <option value="default">Sort by Default</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="name">Name A-Z</option>
                    <option value="rating">Highest Rated</option>
                </select>
            `;
            
            const productsSection = document.querySelector('.products-section .container');
            if (productsSection) {
                productsSection.insertBefore(searchContainer, document.getElementById('productsGrid'));
            }
            
            searchInput = document.getElementById('searchInput');
        }

        // Add search event listeners
        if (searchInput) {
            searchInput.addEventListener('input', utils.debounce((e) => {
                this.searchQuery = e.target.value.toLowerCase().trim();
                this.currentPage = 1;
                this.renderProducts();
            }, 300));
        }
    }

    // Initialize filters
    initializeFilters() {
        const categoryFilter = document.getElementById('categoryFilter');
        const sortSelect = document.getElementById('sortSelect');

        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                this.currentCategory = e.target.value;
                this.currentPage = 1;
                this.renderProducts();
            });
        }

        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.currentSort = e.target.value;
                this.renderProducts();
            });
        }
    }

    // Filter products based on current filters
    getFilteredProducts() {
        let filtered = [...products];

        // Apply category filter
        if (this.currentCategory !== 'all') {
            filtered = filtered.filter(product => product.category === this.currentCategory);
        }

        // Apply search filter
        if (this.searchQuery) {
            filtered = filtered.filter(product =>
                product.name.toLowerCase().includes(this.searchQuery) ||
                product.description.toLowerCase().includes(this.searchQuery) ||
                product.category.toLowerCase().includes(this.searchQuery)
            );
        }

        // Apply sorting
        switch (this.currentSort) {
            case 'price-low':
                filtered.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                filtered.sort((a, b) => b.price - a.price);
                break;
            case 'name':
                filtered.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'rating':
                filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
                break;
            default:
                // Keep original order
                break;
        }

        return filtered;
    }

    // Render products in grid
    renderProducts() {
        const productsGrid = document.getElementById('productsGrid');
        if (!productsGrid) return;

        const filteredProducts = this.getFilteredProducts();
        
        if (filteredProducts.length === 0) {
            productsGrid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: #666;">
                    <h3>No products found</h3>
                    <p>Try adjusting your search or filter criteria.</p>
                </div>
            `;
            return;
        }

        // Calculate pagination
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

        // Render product cards
        productsGrid.innerHTML = paginatedProducts.map(product => 
            this.createProductCard(product)
        ).join('');

        // Add pagination
        this.renderPagination(filteredProducts.length);

        // Add animation to new cards
        this.animateProductCards();
    }

    // Create product card HTML
    createProductCard(product) {
        const isInCart = cart.getItemQuantity(product.id) > 0;
        const stockStatus = product.stock > 0 ? 'In Stock' : 'Out of Stock';
        const stockColor = product.stock > 0 ? '#00b894' : '#ff4757';
        
        return `
            <div class="product-card" data-product-id="${product.id}">
                <div class="product-image" style="background: linear-gradient(135deg, ${this.getRandomGradient()})"
                     onclick="showProductDetails(${product.id})">
                    ${product.image}
                    ${product.stock <= 10 && product.stock > 0 ? '<div class="low-stock-badge">Low Stock</div>' : ''}
                    ${product.stock === 0 ? '<div class="out-of-stock-badge">Out of Stock</div>' : ''}
                </div>
                <div class="product-info">
                    <div class="product-title">${product.name}</div>
                    <div class="product-price">${utils.formatCurrency(product.price)}</div>
                    <div class="product-description">${product.description.substring(0, 100)}...</div>
                    <div class="product-meta">
                        <div class="rating" style="color: #ffc107; margin-bottom: 0.5rem;">
                            ${'★'.repeat(Math.floor(product.rating || 0))}${'☆'.repeat(5 - Math.floor(product.rating || 0))}
                            <span style="color: #666; margin-left: 0.5rem;">(${product.reviews || 0})</span>
                        </div>
                        <div class="stock-status" style="color: ${stockColor}; font-size: 0.9rem; font-weight: 500;">
                            ${stockStatus}${product.stock > 0 && product.stock <= 10 ? ` (${product.stock} left)` : ''}
                        </div>
                    </div>
                    <div class="product-actions" style="margin-top: 1rem; display: flex; gap: 0.5rem;">
                        <button class="btn" onclick="addToCart(${product.id})" 
                                ${product.stock === 0 ? 'disabled style="opacity: 0.5; cursor: not-allowed;"' : ''}>
                            ${isInCart ? 'Added ✓' : 'Add to Cart'}
                        </button>
                        <button class="btn btn-secondary" onclick="showProductDetails(${product.id})">
                            Details
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // Generate random gradient for product images
    getRandomGradient() {
        const gradients = [
            '#f093fb 0%, #f5576c 100%',
            '#4facfe 0%, #00f2fe 100%',
            '#43e97b 0%, #38f9d7 100%',
            '#fa709a 0%, #fee140 100%',
            '#a8edea 0%, #fed6e3 100%',
            '#ff9a9e 0%, #fecfef 100%',
            '#667eea 0%, #764ba2 100%',
            '#f6d365 0%, #fda085 100%'
        ];
        return gradients[Math.floor(Math.random() * gradients.length)];
    }

    // Render pagination
    renderPagination(totalItems) {
        const totalPages = Math.ceil(totalItems / this.itemsPerPage);
        
        if (totalPages <= 1) return;

        let paginationContainer = document.getElementById('pagination');
        
        if (!paginationContainer) {
            paginationContainer = document.createElement('div');
            paginationContainer.id = 'pagination';
            paginationContainer.style.cssText = `
                display: flex;
                justify-content: center;
                align-items: center;
                margin-top: 2rem;
                gap: 0.5rem;
            `;
            
            const productsSection = document.querySelector('.products-section .container');
            if (productsSection) {
                productsSection.appendChild(paginationContainer);
            }
        }

        let paginationHTML = '';

        // Previous button
        paginationHTML += `
            <button class="pagination-btn ${this.currentPage === 1 ? 'disabled' : ''}" 
                    onclick="productManager.changePage(${this.currentPage - 1})"
                    ${this.currentPage === 1 ? 'disabled' : ''}>
                ‹ Prev
            </button>
        `;

        // Page numbers
        const startPage = Math.max(1, this.currentPage - 2);
        const endPage = Math.min(totalPages, this.currentPage + 2);

        if (startPage > 1) {
            paginationHTML += `<button class="pagination-btn" onclick="productManager.changePage(1)">1</button>`;
            if (startPage > 2) paginationHTML += `<span>...</span>`;
        }

        for (let i = startPage; i <= endPage; i++) {
            paginationHTML += `
                <button class="pagination-btn ${i === this.currentPage ? 'active' : ''}" 
                        onclick="productManager.changePage(${i})">
                    ${i}
                </button>
            `;
        }

        if (endPage < totalPages) {
            if (endPage < totalPages - 1) paginationHTML += `<span>...</span>`;
            paginationHTML += `<button class="pagination-btn" onclick="productManager.changePage(${totalPages})">${totalPages}</button>`;
        }

        // Next button
        paginationHTML += `
            <button class="pagination-btn ${this.currentPage === totalPages ? 'disabled' : ''}" 
                    onclick="productManager.changePage(${this.currentPage + 1})"
                    ${this.currentPage === totalPages ? 'disabled' : ''}>
                Next ›
            </button>
        `;

        paginationContainer.innerHTML = paginationHTML;

        // Add pagination styles
        if (!document.getElementById('pagination-styles')) {
            const paginationStyles = document.createElement('style');
            paginationStyles.id = 'pagination-styles';
            paginationStyles.textContent = `
                .pagination-btn {
                    padding: 0.5rem 1rem;
                    border: 2px solid #e1e8ed;
                    background: white;
                    color: #333;
                    border-radius: 8px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    font-weight: 500;
                }
                
                .pagination-btn:hover:not(.disabled) {
                    border-color: #667eea;
                    color: #667eea;
                    transform: translateY(-2px);
                }
                
                .pagination-btn.active {
                    background: #667eea;
                    color: white;
                    border-color: #667eea;
                }
                
                .pagination-btn.disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }
                
                .pagination span {
                    color: #666;
                    padding: 0 0.5rem;
                }
            `;
            document.head.appendChild(paginationStyles);
        }
    }

    // Change page
    changePage(page) {
        const filteredProducts = this.getFilteredProducts();
        const totalPages = Math.ceil(filteredProducts.length / this.itemsPerPage);
        
        if (page >= 1 && page <= totalPages) {
            this.currentPage = page;
            this.renderProducts();
            
            // Scroll to top of products section
            document.getElementById('products').scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
        }
    }

    // Animate product cards
    animateProductCards() {
        const cards = document.querySelectorAll('.product-card');
        cards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            
            setTimeout(() => {
                card.style.transition = 'all 0.6s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }

    // Get product by ID
    getProductById(id) {
        return products.find(product => product.id === id);
    }

    // Add low stock badges CSS
    addLowStockStyles() {
        if (!document.getElementById('stock-badges-styles')) {
            const stockStyles = document.createElement('style');
            stockStyles.id = 'stock-badges-styles';
            stockStyles.textContent = `
                .low-stock-badge,
                .out-of-stock-badge {
                    position: absolute;
                    top: 10px;
                    right: 10px;
                    padding: 0.25rem 0.5rem;
                    border-radius: 15px;
                    font-size: 0.8rem;
                    font-weight: bold;
                    color: white;
                    z-index: 1;
                }
                
                .low-stock-badge {
                    background: #f39c12;
                }
                
                .out-of-stock-badge {
                    background: #ff4757;
                }
            `;
            document.head.appendChild(stockStyles);
        }
    }
}

// Global functions for product interactions
function addToCart(productId) {
    const success = cart.addItem(productId);
    if (success) {
        // Update button text temporarily
        const buttons = document.querySelectorAll(`[data-product-id="${productId}"] .btn`);
        buttons.forEach(btn => {
            if (btn.textContent.includes('Add to Cart')) {
                const originalText = btn.textContent;
                btn.textContent = 'Added ✓';
                btn.style.background = '#00b894';
                
                setTimeout(() => {
                    btn.textContent = originalText;
                    btn.style.background = '';
                }, 2000);
            }
        });
    }
}

function showProductDetails(productId) {
    const product = productManager.getProductById(productId);
    if (!product) return;

    const modal = document.getElementById('productModal');
    const productDetails = document.getElementById('productDetails');
    
    if (!modal || !productDetails) return;

    const isInCart = cart.getItemQuantity(productId) > 0;
    const cartQuantity = cart.getItemQuantity(productId);

    productDetails.innerHTML = `
        <div class="product-detail-content">
            <div class="product-detail-image" 
                 style="background: linear-gradient(135deg, ${productManager.getRandomGradient()}); 
                        width: 100%; height: 300px; display: flex; align-items: center; justify-content: center; 
                        font-size: 4rem; color: white; border-radius: 15px; margin-bottom: 2rem;">
                ${product.image}
            </div>
            
            <div class="product-detail-info">
                <h2 style="margin-bottom: 1rem; color: #333;">${product.name}</h2>
                
                <div class="product-detail-price" style="font-size: 2rem; font-weight: bold; color: #667eea; margin-bottom: 1rem;">
                    ${utils.formatCurrency(product.price)}
                </div>
                
                <div class="product-detail-rating" style="margin-bottom: 1rem;">
                    <div style="color: #ffc107; font-size: 1.2rem; margin-bottom: 0.5rem;">
                        ${'★'.repeat(Math.floor(product.rating || 0))}${'☆'.repeat(5 - Math.floor(product.rating || 0))}
                        <span style="color: #666; margin-left: 0.5rem; font-size: 1rem;">${product.rating || 0}/5 (${product.reviews || 0} reviews)</span>
                    </div>
                </div>
                
                <div class="product-detail-description" style="margin-bottom: 1.5rem; line-height: 1.6; color: #555;">
                    ${product.description}
                </div>
                
                <div class="product-detail-meta" style="background: #f8f9fa; padding: 1rem; border-radius: 10px; margin-bottom: 1.5rem;">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; font-size: 0.9rem;">
                        <div><strong>Category:</strong> ${product.category}</div>
                        <div><strong>Stock:</strong> <span style="color: ${product.stock > 0 ? '#00b894' : '#ff4757'}">${product.stock > 0 ? `${product.stock} available` : 'Out of stock'}</span></div>
                        <div><strong>SKU:</strong> ${product.id}</div>
                        <div><strong>Rating:</strong> ${product.rating || 'N/A'}/5</div>
                    </div>
                </div>
                
                <div class="product-actions" style="display: flex; gap: 1rem; align-items: center; margin-bottom: 1rem;">
                    <div class="quantity-selector" style="display: flex; align-items: center; gap: 0.5rem;">
                        <label style="font-weight: 500;">Quantity:</label>
                        <div class="quantity-controls">
                            <button class="quantity-btn" onclick="updateDetailQuantity(${productId}, -1)">-</button>
                            <span class="quantity" id="detailQuantity">1</span>
                            <button class="quantity-btn" onclick="updateDetailQuantity(${productId}, 1)">+</button>
                        </div>
                    </div>
                    
                    <button class="btn" onclick="addMultipleToCart(${productId})" 
                            ${product.stock === 0 ? 'disabled style="opacity: 0.5; cursor: not-allowed;"' : ''}
                            style="flex-grow: 1;">
                        ${product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                </div>
                
                ${isInCart ? `
                    <div class="already-in-cart" style="background: #e8f5e8; color: #2d5016; padding: 1rem; border-radius: 10px; text-align: center; font-weight: 500;">
                        ✓ Already in cart (${cartQuantity} item${cartQuantity > 1 ? 's' : ''})
                    </div>
                ` : ''}
                
                <div class="product-features" style="margin-top: 2rem;">
                    <h3 style="margin-bottom: 1rem;">Product Features</h3>
                    <ul style="list-style: none; padding: 0;">
                        ${this.getProductFeatures(product).map(feature => 
                            `<li style="padding: 0.5rem 0; border-bottom: 1px solid #eee; display: flex; align-items: center;">
                                <span style="color: #00b894; margin-right: 0.5rem;">✓</span>
                                ${feature}
                            </li>`
                        ).join('')}
                    </ul>
                </div>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
}

// Get product features based on category
function getProductFeatures(product) {
    const features = {
        'Electronics': [
            'High-quality components',
            'Energy efficient design',
            'Long-lasting durability',
            'Modern connectivity options'
        ],
        'Gaming': [
            'High-performance specifications',
            'Ergonomic design',
            'Customizable settings',
            'Professional gaming quality'
        ],
        'Accessories': [
            'Universal compatibility',
            'Premium materials',
            'Compact and portable',
            'Easy to use'
        ],
        'Kitchen': [
            'Food-grade materials',
            'Easy to clean',
            'Space-saving design',
            'Multi-functional use'
        ],
        'Fitness': [
            'Non-slip surface',
            'Eco-friendly materials',
            'Lightweight and portable',
            'Professional quality'
        ]
    };
    
    return features[product.category] || [
        'High-quality construction',
        'Great value for money',
        'Satisfaction guaranteed',
        'Fast shipping available'
    ];
}

function updateDetailQuantity(productId, change) {
    const quantityElement = document.getElementById('detailQuantity');
    if (!quantityElement) return;
    
    let currentQuantity = parseInt(quantityElement.textContent);
    let newQuantity = currentQuantity + change;
    
    const product = productManager.getProductById(productId);
    if (!product) return;
    
    // Ensure quantity is within valid range
    newQuantity = Math.max(1, Math.min(newQuantity, product.stock));
    
    quantityElement.textContent = newQuantity;
}

function addMultipleToCart(productId) {
    const quantityElement = document.getElementById('detailQuantity');
    const quantity = quantityElement ? parseInt(quantityElement.textContent) : 1;
    
    const success = cart.addItem(productId, quantity);
    if (success) {
        closeModal('productModal');
    }
}

// Initialize product manager
const productManager = new ProductManager();

// Add styles for product features
document.addEventListener('DOMContentLoaded', () => {
    productManager.addLowStockStyles();
});

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ProductManager;
}