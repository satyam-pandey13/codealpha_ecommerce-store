// Checkout and Order Processing System
class CheckoutManager {
    constructor() {
        this.currentStep = 1;
        this.orderData = {};
        this.initializeEventListeners();
    }

    // Initialize event listeners
    initializeEventListeners() {
        const checkoutForm = document.getElementById('checkoutForm');
        if (checkoutForm) {
            checkoutForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.processOrder();
            });
        }

        // Real-time form validation
        this.setupFormValidation();
    }

    // Setup real-time form validation
    setupFormValidation() {
        const inputs = [
            'shippingName', 'shippingAddress', 'shippingCity', 'shippingZip',
            'cardNumber', 'expiryDate', 'cvv'
        ];

        inputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                input.addEventListener('input', () => this.validateField(inputId));
                input.addEventListener('blur', () => this.validateField(inputId));
            }
        });
    }

    // Validate individual form fields
    validateField(fieldId) {
        const input = document.getElementById(fieldId);
        if (!input) return;

        let isValid = true;
        let errorMessage = '';

        switch (fieldId) {
            case 'shippingName':
                isValid = input.value.trim().length >= 2;
                errorMessage = 'Name must be at least 2 characters';
                break;

            case 'shippingAddress':
                isValid = input.value.trim().length >= 10;
                errorMessage = 'Please enter a complete address';
                break;

            case 'shippingCity':
                isValid = input.value.trim().length >= 2;
                errorMessage = 'Please enter a valid city';
                break;

            case 'shippingZip':
                isValid = /^\d{5}(-\d{4})?$/.test(input.value.trim());
                errorMessage = 'Please enter a valid ZIP code (e.g., 12345 or 12345-6789)';
                break;

            case 'cardNumber':
                const cardNumber = input.value.replace(/\s/g, '');
                isValid = /^\d{13,19}$/.test(cardNumber);
                errorMessage = 'Please enter a valid card number';
                // Format card number as user types
                input.value = this.formatCardNumber(input.value);
                break;

            case 'expiryDate':
                isValid = /^(0[1-9]|1[0-2])\/\d{2}$/.test(input.value);
                errorMessage = 'Please enter a valid expiry date (MM/YY)';
                // Format expiry date as user types
                input.value = this.formatExpiryDate(input.value);
                break;

            case 'cvv':
                isValid = /^\d{3,4}$/.test(input.value);
                errorMessage = 'Please enter a valid CVV (3 or 4 digits)';
                break;
        }

        this.showFieldValidation(input, isValid, errorMessage);
        return isValid;
    }

    // Show field validation feedback
    showFieldValidation(input, isValid, errorMessage) {
        // Remove existing validation elements
        const existingError = input.parentNode.querySelector('.validation-error');
        const existingSuccess = input.parentNode.querySelector('.validation-success');
        
        if (existingError) existingError.remove();
        if (existingSuccess) existingSuccess.remove();

        // Update input styling
        if (input.value.trim() === '') {
            input.style.borderColor = '#e1e8ed';
            return;
        }

        if (isValid) {
            input.style.borderColor = '#00b894';
            const successIcon = document.createElement('div');
            successIcon.className = 'validation-success';
            successIcon.innerHTML = '✓';
            successIcon.style.cssText = `
                position: absolute;
                right: 10px;
                top: 50%;
                transform: translateY(-50%);
                color: #00b894;
                font-weight: bold;
            `;
            input.parentNode.style.position = 'relative';
            input.parentNode.appendChild(successIcon);
        } else {
            input.style.borderColor = '#ff4757';
            const errorDiv = document.createElement('div');
            errorDiv.className = 'validation-error';
            errorDiv.textContent = errorMessage;
            errorDiv.style.cssText = `
                color: #ff4757;
                font-size: 0.85rem;
                margin-top: 0.25rem;
                display: flex;
                align-items: center;
            `;
            input.parentNode.appendChild(errorDiv);
        }
    }

    // Format card number with spaces
    formatCardNumber(value) {
        const cleaned = value.replace(/\s/g, '');
        const formatted = cleaned.replace(/(.{4})/g, '$1 ').trim();
        return formatted.substring(0, 19); // Limit to 16 digits + 3 spaces
    }

    // Format expiry date
    formatExpiryDate(value) {
        const cleaned = value.replace(/\D/g, '');
        if (cleaned.length >= 2) {
            return cleaned.substring(0, 2) + '/' + cleaned.substring(2, 4);
        }
        return cleaned;
    }

    // Validate entire form
    validateForm() {
        const fields = [
            'shippingName', 'shippingAddress', 'shippingCity', 'shippingZip',
            'cardNumber', 'expiryDate', 'cvv'
        ];

        let allValid = true;
        fields.forEach(fieldId => {
            if (!this.validateField(fieldId)) {
                allValid = false;
            }
        });

        return allValid;
    }

    // Process the order
    async processOrder() {
        // Check if user is logged in
        if (!auth.requireAuth('place an order')) {
            return;
        }

        // Validate cart
        if (!cart.validateCart()) {
            return;
        }

        // Validate form
        if (!this.validateForm()) {
            utils.showToast('Please correct the errors in the form', 'error');
            return;
        }

        // Show loading state
        const submitBtn = document.querySelector('#checkoutForm button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading"></span> Processing...';

        try {
            // Simulate API processing delay
            await this.simulatePaymentProcessing();

            // Collect order data
            const orderSummary = cart.getOrderSummary();
            const shippingInfo = this.collectShippingInfo();
            const paymentInfo = this.collectPaymentInfo();

            // Create order object
            const order = {
                id: utils.generateOrderId(),
                userId: auth.getCurrentUser().id,
                items: orderSummary.items.map(item => ({
                    productId: item.productId,
                    productName: item.product.name,
                    price: item.product.price,
                    quantity: item.quantity,
                    total: item.product.price * item.quantity
                })),
                subtotal: orderSummary.subtotal,
                shipping: orderSummary.shipping,
                tax: orderSummary.tax,
                total: orderSummary.total,
                shippingAddress: shippingInfo,
                paymentMethod: {
                    type: 'Credit Card',
                    lastFour: paymentInfo.cardNumber.slice(-4)
                },
                status: 'Processing',
                createdAt: new Date().toISOString(),
                estimatedDelivery: this.calculateDeliveryDate()
            };

            // Process payment (simulation)
            const paymentResult = await this.processPayment(paymentInfo, orderSummary.total);
            
            if (paymentResult.success) {
                // Add order to user's order history
                auth.addOrderToUser(order);

                // Update product stock (simulation)
                this.updateProductStock(orderSummary.items);

                // Clear cart
                cart.clear();

                // Show success
                this.showOrderSuccess(order);

                // Close checkout modal
                closeModal('checkoutModal');
            } else {
                throw new Error(paymentResult.error || 'Payment failed');
            }

        } catch (error) {
            console.error('Order processing error:', error);
            utils.showToast(error.message || 'Order processing failed. Please try again.', 'error');
        } finally {
            // Reset button
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    }

    // Collect shipping information from form
    collectShippingInfo() {
        return {
            name: document.getElementById('shippingName').value.trim(),
            address: document.getElementById('shippingAddress').value.trim(),
            city: document.getElementById('shippingCity').value.trim(),
            zipCode: document.getElementById('shippingZip').value.trim()
        };
    }

    // Collect payment information from form
    collectPaymentInfo() {
        return {
            cardNumber: document.getElementById('cardNumber').value.replace(/\s/g, ''),
            expiryDate: document.getElementById('expiryDate').value,
            cvv: document.getElementById('cvv').value
        };
    }

    // Simulate payment processing
    async simulatePaymentProcessing() {
        return new Promise((resolve) => {
            setTimeout(resolve, 2000 + Math.random() * 1000);
        });
    }

    // Process payment (simulation)
    async processPayment(paymentInfo, amount) {
        // In a real application, this would integrate with a payment processor
        // like Stripe, PayPal, or similar service
        
        // Simulate random payment failures for demonstration
        if (Math.random() < 0.05) { // 5% failure rate
            return {
                success: false,
                error: 'Payment declined. Please check your card details and try again.'
            };
        }

        // Simulate successful payment
        return {
            success: true,
            transactionId: 'txn_' + utils.generateId(),
            amount: amount,
            processorResponse: 'APPROVED'
        };
    }

    // Update product stock after purchase
    updateProductStock(items) {
        items.forEach(item => {
            const product = products.find(p => p.id === item.productId);
            if (product) {
                product.stock = Math.max(0, product.stock - item.quantity);
            }
        });
    }

    // Calculate estimated delivery date
    calculateDeliveryDate() {
        const days = 3 + Math.floor(Math.random() * 5); // 3-7 days
        const deliveryDate = new Date();
        deliveryDate.setDate(deliveryDate.getDate() + days);
        return deliveryDate.toISOString();
    }

    // Show order success
    showOrderSuccess(order) {
        const modal = document.getElementById('successModal');
        const orderIdElement = document.getElementById('orderId');
        
        if (modal && orderIdElement) {
            orderIdElement.textContent = order.id;
            modal.style.display = 'block';
            
            // Auto-close after 10 seconds
            setTimeout(() => {
                closeModal('successModal');
            }, 10000);
        }

        // Send confirmation email (simulation)
        this.sendConfirmationEmail(order);
    }

    // Send confirmation email (simulation)
    sendConfirmationEmail(order) {
        console.log('Sending confirmation email for order:', order.id);
        // In a real application, this would trigger an email service
        utils.showToast('Order confirmation email sent!', 'info');
    }

    // Pre-fill form with user data if logged in
    prefillUserData() {
        if (!auth.isLoggedIn()) return;

        const user = auth.getCurrentUser();
        if (user.address) {
            // Parse address if stored as string
            const addressParts = user.address.split(',');
            if (addressParts.length >= 3) {
                document.getElementById('shippingAddress').value = addressParts[0].trim();
                document.getElementById('shippingCity').value = addressParts[1].trim();
                // Try to extract ZIP from last part
                const lastPart = addressParts[addressParts.length - 1].trim();
                const zipMatch = lastPart.match(/\d{5}(-\d{4})?/);
                if (zipMatch) {
                    document.getElementById('shippingZip').value = zipMatch[0];
                }
            }
        }

        document.getElementById('shippingName').value = user.name;
    }

    // Generate order summary for checkout modal
    generateOrderSummary() {
        const orderSummary = cart.getOrderSummary();
        const summaryContainer = document.getElementById('orderSummary');
        
        if (!summaryContainer || orderSummary.items.length === 0) return;

        summaryContainer.innerHTML = `
            <h3>Order Summary</h3>
            <div class="order-items">
                ${orderSummary.items.map(item => `
                    <div class="order-item">
                        <div class="order-item-details">
                            <span class="order-item-name">${item.product.name}</span>
                            <span class="order-item-quantity">x${item.quantity}</span>
                        </div>
                        <span class="order-item-price">${utils.formatCurrency(item.product.price * item.quantity)}</span>
                    </div>
                `).join('')}
            </div>
            <div style="border-top: 1px solid #dee2e6; padding-top: 1rem; margin-top: 1rem;">
                <div class="order-item">
                    <span>Subtotal:</span>
                    <span>${utils.formatCurrency(orderSummary.subtotal)}</span>
                </div>
                <div class="order-item">
                    <span>Shipping:</span>
                    <span>${orderSummary.shipping === 0 ? 'FREE' : utils.formatCurrency(orderSummary.shipping)}</span>
                </div>
                <div class="order-item">
                    <span>Tax:</span>
                    <span>${utils.formatCurrency(orderSummary.tax)}</span>
                </div>
                <div class="order-item" style="font-weight: bold; font-size: 1.1rem; color: #667eea; border-top: 1px solid #dee2e6; padding-top: 0.5rem; margin-top: 0.5rem;">
                    <span>Total:</span>
                    <span>${utils.formatCurrency(orderSummary.total)}</span>
                </div>
            </div>
            ${orderSummary.shipping === 0 ? 
                '<div style="background: #e8f5e8; color: #2d5016; padding: 0.75rem; border-radius: 8px; margin-top: 1rem; text-align: center; font-weight: 500;">🚚 FREE Shipping on orders over ' + utils.formatCurrency(config.freeShippingThreshold) + '</div>' : 
                ''
            }
        `;
    }
}

// Global checkout function
function checkout() {
    if (!cart.validateCart()) {
        return;
    }

    if (!auth.requireAuth('checkout')) {
        return;
    }

    // Generate order summary
    checkoutManager.generateOrderSummary();
    
    // Pre-fill user data
    checkoutManager.prefillUserData();
    
    // Close cart modal and open checkout modal
    closeModal('cartModal');
    openModal('checkoutModal');
}

// Initialize checkout manager
const checkoutManager = new CheckoutManager();

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CheckoutManager;
}