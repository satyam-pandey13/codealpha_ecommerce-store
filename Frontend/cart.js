// Shopping Cart Management
class ShoppingCart {
    constructor() {
        this.items = [];
        this.loadFromStorage();
        this.updateCartDisplay();
    }

    // Load cart from localStorage
    loadFromStorage() {
        const savedCart = utils.storage.get('cart', []);
        this.items = savedCart;
    }

    // Save cart to localStorage
    saveToStorage() {
        utils.storage.set('cart', this.items);
    }

    // Add item to cart
    addItem(productId, quantity = 1) {
        const product = products.find(p => p.id === productId);
        if (!product) {
            utils.showToast('Product not found', 'error');
            return false;
        }

        // Check stock availability
        const currentQuantity = this.getItemQuantity(productId);
        if (currentQuantity + quantity > product.stock) {
            utils.showToast(`Only ${product.stock} items available in stock`, 'error');
            return false;
        }

        // Check cart limit
        const totalItems = this.getTotalItems();
        if (totalItems + quantity > config.maxCartItems) {
            utils.showToast(`Cart limit of ${config.maxCartItems} items reached`, 'error');
            return false;
        }

        const existingItem = this.items.find(item => item.productId === productId);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({
                productId,
                quantity,
                addedAt: new Date().toISOString()
            });
        }

        this.saveToStorage();
        this.updateCartDisplay();
        utils.showToast(`${product.name} added to cart`, 'success');
        return true;
    }

    // Remove item from cart
    removeItem(productId) {
        const product = products.find(p => p.id === productId);
        this.items = this.items.filter(item => item.productId !== productId);
        this.saveToStorage();
        this.updateCartDisplay();
        
        if (product) {
            utils.showToast(`${product.name} removed from cart`, 'info');
        }
    }

    // Update item quantity
    updateQuantity(productId, quantity) {
        if (quantity <= 0) {
            this.removeItem(productId);
            return;
        }

        const product = products.find(p => p.id === productId);
        if (!product) return;

        if (quantity > product.stock) {
            utils.showToast(`Only ${product.stock} items available`, 'error');
            return;
        }

        const item = this.items.find(item => item.productId === productId);
        if (item) {
            item.quantity = quantity;
            this.saveToStorage();
            this.updateCartDisplay();
        }
    }

    // Get item quantity
    getItemQuantity(productId) {
        const item = this.items.find(item => item.productId === productId);
        return item ? item.quantity : 0;
    }

    // Get total items count
    getTotalItems() {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    }

    // Get cart subtotal
    getSubtotal() {
        return this.items.reduce((total, item) => {
            const product = products.find(p => p.id === item.productId);
            return total + (product ? product.price * item.quantity : 0);
        }, 0);
    }

    // Get cart with product details
    getCartWithDetails() {
        return this.items.map(item => {
            const product = products.find(p => p.id === item.productId);
            return {
                ...item,
                product: product || null
            };
        }).filter(item => item.product !== null);
    }

    // Clear cart
    clear() {
        this.items = [];
        this.saveToStorage();
        this.updateCartDisplay();
        utils.showToast('Cart cleared', 'info');
    }

    // Check if cart is empty
    isEmpty() {
        return this.items.length === 0;
    }

    // Update cart display in UI
    updateCartDisplay() {
        const cartCount = document.getElementById('cartCount');
        const totalItems = this.getTotalItems();
        
        if (cartCount) {
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
        }
        
        this.renderCartItems();
    }

    // Render cart items in modal
    renderCartItems() {
        const cartItemsContainer = document.getElementById('cartItems');
        const cartTotal = document.getElementById('cartTotal');
        
        if (!cartItemsContainer) return;

        if (this.isEmpty()) {
            cartItemsContainer.innerHTML = `
                <div class="empty-cart">
                    <h3>Your cart is empty</h3>
                    <p>Add some products to get started!</p>
                </div>
            `;
            if (cartTotal) cartTotal.textContent = 'Total: $0.00';
            return;
        }

        const cartItems = this.getCartWithDetails();
        const subtotal = this.getSubtotal();
        const shipping = utils.calculateShipping(subtotal);
        const tax = utils.calculateTax(subtotal);
        const total = subtotal + shipping + tax;

        cartItemsContainer.innerHTML = cartItems.map(item => {
            const itemTotal = item.product.price * item.quantity;
            return `
                <div class="cart-item" data-product-id="${item.productId}">
                    <div class="cart-item-info">
                        <div class="cart-item-title">${item.product.name}</div>
                        <div class="cart-item-price">${utils.formatCurrency(item.product.price)} each</div>
                    </div>
                    <div class="cart-item-actions">
                        <div class="quantity-controls">
                            <button class="quantity-btn" onclick="cart.updateQuantity(${item.productId}, ${item.quantity - 1})">-</button>
                            <span class="quantity">${item.quantity}</span>
                            <button class="quantity-btn" onclick="cart.updateQuantity(${item.productId}, ${item.quantity + 1})">+</button>
                        </div>
                        <div class="item-total">${utils.formatCurrency(itemTotal)}</div>
                        <button class="remove-btn" onclick="cart.removeItem(${item.productId})">Remove</button>
                    </div>
                </div>
            `;
        }).join('');

        if (cartTotal) {
            cartTotal.innerHTML = `
                <div style="border-top: 1px solid #eee; padding-top: 1rem; margin-top: 1rem;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                        <span>Subtotal:</span>
                        <span>${utils.formatCurrency(subtotal)}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                        <span>Shipping:</span>
                        <span>${shipping === 0 ? 'FREE' : utils.formatCurrency(shipping)}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                        <span>Tax:</span>
                        <span>${utils.formatCurrency(tax)}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; font-size: 1.2rem; font-weight: bold; color: #667eea;">
                        <span>Total:</span>
                        <span>${utils.formatCurrency(total)}</span>
                    </div>
                </div>
            `;
        }
    }

    // Get order summary for checkout
    getOrderSummary() {
        const cartItems = this.getCartWithDetails();
        const subtotal = this.getSubtotal();
        const shipping = utils.calculateShipping(subtotal);
        const tax = utils.calculateTax(subtotal);
        const total = subtotal + shipping + tax;

        return {
            items: cartItems,
            subtotal,
            shipping,
            tax,
            total,
            itemCount: this.getTotalItems()
        };
    }

    // Validate cart before checkout
    validateCart() {
        if (this.isEmpty()) {
            utils.showToast('Your cart is empty', 'error');
            return false;
        }

        const cartItems = this.getCartWithDetails();
        
        // Check stock availability for all items
        for (const item of cartItems) {
            if (item.quantity > item.product.stock) {
                utils.showToast(`${item.product.name} is out of stock`, 'error');
                return false;
            }
        }

        return true;
    }

    // Apply discount code (placeholder for future implementation)
    applyDiscount(code) {
        // This would integrate with a backend discount system
        const discountCodes = {
            'SAVE10': { type: 'percentage', value: 0.1, description: '10% off' },
            'FREESHIP': { type: 'shipping', value: 0, description: 'Free shipping' },
            'WELCOME20': { type: 'percentage', value: 0.2, description: '20% off for new customers' }
        };

        const discount = discountCodes[code.toUpperCase()];
        if (discount) {
            utils.showToast(`Discount applied: ${discount.description}`, 'success');
            return discount;
        } else {
            utils.showToast('Invalid discount code', 'error');
            return null;
        }
    }
}

// Initialize cart
const cart = new ShoppingCart();

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ShoppingCart;
}