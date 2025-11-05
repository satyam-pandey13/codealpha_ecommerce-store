// Authentication System
class AuthSystem {
    constructor() {
        this.currentUser = null;
        this.loadCurrentUser();
        this.initializeEventListeners();
    }

    // Load current user from localStorage
    loadCurrentUser() {
        const savedUser = utils.storage.get('currentUser');
        if (savedUser) {
            this.currentUser = savedUser;
            this.updateUIForLoggedInUser();
        }
    }

    // Save current user to localStorage
    saveCurrentUser() {
        if (this.currentUser) {
            utils.storage.set('currentUser', this.currentUser);
        } else {
            utils.storage.remove('currentUser');
        }
    }

    // Initialize event listeners
    initializeEventListeners() {
        // Login form submission
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin(e);
            });
        }

        // Registration form submission
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegistration(e);
            });
        }
    }

    // Handle login form submission
    async handleLogin(event) {
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        // Basic validation
        if (!email || !password) {
            utils.showToast('Please fill in all fields', 'error');
            return;
        }

        if (!utils.isValidEmail(email)) {
            utils.showToast('Please enter a valid email', 'error');
            return;
        }

        try {
            // Simulate API call delay
            await this.simulateApiDelay();

            // In a real application, this would be an API call to your backend
            const user = this.authenticateUser(email, password);
            
            if (user) {
                this.loginUser(user);
                closeModal('loginModal');
                utils.showToast(`Welcome back, ${user.name}!`, 'success');
            } else {
                utils.showToast('Invalid email or password', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            utils.showToast('Login failed. Please try again.', 'error');
        }
    }

    // Handle registration form submission
    async handleRegistration(event) {
        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('registerConfirmPassword').value;

        // Validation
        if (!name || !email || !password || !confirmPassword) {
            utils.showToast('Please fill in all fields', 'error');
            return;
        }

        if (!utils.isValidEmail(email)) {
            utils.showToast('Please enter a valid email', 'error');
            return;
        }

        if (!utils.isValidPassword(password)) {
            utils.showToast(`Password must be at least ${config.validation.password.minLength} characters long`, 'error');
            return;
        }

        if (password !== confirmPassword) {
            utils.showToast('Passwords do not match', 'error');
            return;
        }

        // Check if user already exists
        const existingUser = users.find(u => u.email === email);
        if (existingUser) {
            utils.showToast('An account with this email already exists', 'error');
            return;
        }

        try {
            // Simulate API call delay
            await this.simulateApiDelay();

            // Create new user
            const newUser = {
                id: utils.generateId(),
                name: name.trim(),
                email: email.toLowerCase().trim(),
                password: password, // In reality, this would be hashed
                createdAt: new Date().toISOString(),
                orders: []
            };

            // Add to users array (in real app, this would be saved to database)
            users.push(newUser);

            // Log in the new user
            this.loginUser(newUser);
            closeModal('registerModal');
            utils.showToast(`Account created successfully! Welcome, ${newUser.name}!`, 'success');

        } catch (error) {
            console.error('Registration error:', error);
            utils.showToast('Registration failed. Please try again.', 'error');
        }
    }

    // Authenticate user (simulate backend authentication)
    authenticateUser(email, password) {
        // In a real application, this would be handled by your backend
        const user = users.find(u => 
            u.email === email.toLowerCase() && u.password === password
        );
        
        if (user) {
            // Remove password from returned user object for security
            const { password, ...userWithoutPassword } = user;
            return userWithoutPassword;
        }
        
        return null;
    }

    // Login user
    loginUser(user) {
        this.currentUser = user;
        this.saveCurrentUser();
        this.updateUIForLoggedInUser();
        
        // Clear form fields
        this.clearLoginForm();
        this.clearRegistrationForm();
    }

    // Logout user
    logout() {
        this.currentUser = null;
        this.saveCurrentUser();
        this.updateUIForLoggedOutUser();
        utils.showToast('You have been logged out', 'info');
    }

    // Check if user is logged in
    isLoggedIn() {
        return this.currentUser !== null;
    }

    // Get current user
    getCurrentUser() {
        return this.currentUser;
    }

    // Update UI for logged in user
    updateUIForLoggedInUser() {
        const navLinks = document.querySelector('.nav-links');
        if (!navLinks) return;

        // Replace login/register links with user menu
        const loginLink = navLinks.querySelector('a[onclick*="loginModal"]');
        const registerLink = navLinks.querySelector('a[onclick*="registerModal"]');
        
        if (loginLink && registerLink) {
            // Create user dropdown
            const userMenu = document.createElement('li');
            userMenu.innerHTML = `
                <div class="user-menu" style="position: relative;">
                    <a href="#" onclick="toggleUserDropdown()" style="display: flex; align-items: center; gap: 0.5rem;">
                        👤 ${this.currentUser.name}
                    </a>
                    <div class="user-dropdown" id="userDropdown" style="display: none; position: absolute; top: 100%; right: 0; background: white; border-radius: 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); min-width: 200px; z-index: 1001;">
                        <a href="#" onclick="showUserProfile()" style="display: block; padding: 0.75rem 1rem; color: #333; text-decoration: none; border-bottom: 1px solid #eee;">Profile</a>
                        <a href="#" onclick="showUserOrders()" style="display: block; padding: 0.75rem 1rem; color: #333; text-decoration: none; border-bottom: 1px solid #eee;">My Orders</a>
                        <a href="#" onclick="auth.logout()" style="display: block; padding: 0.75rem 1rem; color: #ff4757; text-decoration: none;">Logout</a>
                    </div>
                </div>
            `;

            // Replace login and register links
            loginLink.parentElement.style.display = 'none';
            registerLink.parentElement.style.display = 'none';
            navLinks.insertBefore(userMenu, loginLink.parentElement);
        }
    }

    // Update UI for logged out user
    updateUIForLoggedOutUser() {
        const navLinks = document.querySelector('.nav-links');
        if (!navLinks) return;

        // Remove user menu and show login/register links
        const userMenu = navLinks.querySelector('.user-menu');
        const loginLink = navLinks.querySelector('a[onclick*="loginModal"]');
        const registerLink = navLinks.querySelector('a[onclick*="registerModal"]');

        if (userMenu) {
            userMenu.parentElement.remove();
        }

        if (loginLink && registerLink) {
            loginLink.parentElement.style.display = 'block';
            registerLink.parentElement.style.display = 'block';
        }
    }

    // Clear login form
    clearLoginForm() {
        const emailField = document.getElementById('loginEmail');
        const passwordField = document.getElementById('loginPassword');
        
        if (emailField) emailField.value = '';
        if (passwordField) passwordField.value = '';
    }

    // Clear registration form
    clearRegistrationForm() {
        const nameField = document.getElementById('registerName');
        const emailField = document.getElementById('registerEmail');
        const passwordField = document.getElementById('registerPassword');
        const confirmPasswordField = document.getElementById('registerConfirmPassword');
        
        if (nameField) nameField.value = '';
        if (emailField) emailField.value = '';
        if (passwordField) passwordField.value = '';
        if (confirmPasswordField) confirmPasswordField.value = '';
    }

    // Simulate API delay for demonstration
    simulateApiDelay() {
        return new Promise(resolve => setTimeout(resolve, 1000));
    }

    // Get user orders
    getUserOrders() {
        if (!this.currentUser) return [];
        
        // In a real app, this would fetch from the backend
        return this.currentUser.orders || [];
    }

    // Add order to user
    addOrderToUser(order) {
        if (!this.currentUser) return false;
        
        if (!this.currentUser.orders) {
            this.currentUser.orders = [];
        }
        
        this.currentUser.orders.unshift(order); // Add to beginning of array
        this.saveCurrentUser();
        
        // In a real app, this would also update the backend
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);
        if (userIndex !== -1) {
            users[userIndex] = { ...this.currentUser };
        }
        
        return true;
    }

    // Update user profile
    updateProfile(profileData) {
        if (!this.currentUser) return false;
        
        // Validate profile data
        if (profileData.name && profileData.name.trim().length < 2) {
            utils.showToast('Name must be at least 2 characters long', 'error');
            return false;
        }
        
        if (profileData.email && !utils.isValidEmail(profileData.email)) {
            utils.showToast('Please enter a valid email', 'error');
            return false;
        }
        
        // Check if email is already taken by another user
        if (profileData.email && profileData.email !== this.currentUser.email) {
            const existingUser = users.find(u => u.email === profileData.email && u.id !== this.currentUser.id);
            if (existingUser) {
                utils.showToast('This email is already taken', 'error');
                return false;
            }
        }
        
        // Update user data
        Object.assign(this.currentUser, {
            ...profileData,
            updatedAt: new Date().toISOString()
        });
        
        this.saveCurrentUser();
        
        // Update in users array
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);
        if (userIndex !== -1) {
            users[userIndex] = { ...this.currentUser };
        }
        
        utils.showToast('Profile updated successfully', 'success');
        return true;
    }

    // Change password
    changePassword(currentPassword, newPassword, confirmPassword) {
        if (!this.currentUser) return false;
        
        // Find user with password for verification
        const userWithPassword = users.find(u => u.id === this.currentUser.id);
        if (!userWithPassword || userWithPassword.password !== currentPassword) {
            utils.showToast('Current password is incorrect', 'error');
            return false;
        }
        
        if (!utils.isValidPassword(newPassword)) {
            utils.showToast(`Password must be at least ${config.validation.password.minLength} characters long`, 'error');
            return false;
        }
        
        if (newPassword !== confirmPassword) {
            utils.showToast('New passwords do not match', 'error');
            return false;
        }
        
        // Update password
        userWithPassword.password = newPassword;
        userWithPassword.updatedAt = new Date().toISOString();
        
        utils.showToast('Password changed successfully', 'success');
        return true;
    }

    // Check authentication for protected actions
    requireAuth(action = 'perform this action') {
        if (!this.isLoggedIn()) {
            utils.showToast(`Please log in to ${action}`, 'error');
            openModal('loginModal');
            return false;
        }
        return true;
    }
}

// Global functions for UI interactions
function toggleUserDropdown() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) {
        dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
    }
}

function showUserProfile() {
    if (!auth.isLoggedIn()) return;
    
    const user = auth.getCurrentUser();
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <h2>User Profile</h2>
            <form id="profileForm">
                <div class="form-group">
                    <label for="profileName">Name:</label>
                    <input type="text" id="profileName" value="${user.name}" required>
                </div>
                <div class="form-group">
                    <label for="profileEmail">Email:</label>
                    <input type="email" id="profileEmail" value="${user.email}" required>
                </div>
                <div class="form-group">
                    <label for="profileAddress">Address:</label>
                    <textarea id="profileAddress" rows="3">${user.address || ''}</textarea>
                </div>
                <button type="submit" class="btn">Update Profile</button>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Handle form submission
    document.getElementById('profileForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('profileName').value;
        const email = document.getElementById('profileEmail').value;
        const address = document.getElementById('profileAddress').value;
        
        if (auth.updateProfile({ name, email, address })) {
            modal.remove();
            auth.updateUIForLoggedInUser(); // Refresh UI with new name
        }
    });
    
    // Close dropdown
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) dropdown.style.display = 'none';
}

function showUserOrders() {
    if (!auth.isLoggedIn()) return;
    
    const orders = auth.getUserOrders();
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content">
            <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
            <h2>My Orders</h2>
            <div id="ordersContent">
                ${orders.length === 0 ? 
                    '<p class="text-center" style="color: #666; font-style: italic; padding: 2rem;">No orders yet</p>' :
                    orders.map(order => `
                        <div class="order-item" style="border: 1px solid #eee; border-radius: 10px; padding: 1rem; margin-bottom: 1rem;">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                                <strong>Order #${order.id}</strong>
                                <span style="color: #667eea; font-weight: bold;">${utils.formatCurrency(order.total)}</span>
                            </div>
                            <div style="font-size: 0.9rem; color: #666; margin-bottom: 0.5rem;">
                                ${utils.formatDate(order.createdAt)} • ${order.items.length} item(s)
                            </div>
                            <div style="font-size: 0.9rem;">
                                Status: <span style="color: #00b894; font-weight: 500;">${order.status || 'Processing'}</span>
                            </div>
                        </div>
                    `).join('')
                }
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close dropdown
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) dropdown.style.display = 'none';
}

// Close user dropdown when clicking outside
document.addEventListener('click', (e) => {
    const userMenu = e.target.closest('.user-menu');
    const dropdown = document.getElementById('userDropdown');
    
    if (!userMenu && dropdown) {
        dropdown.style.display = 'none';
    }
});

// Initialize authentication system
const auth = new AuthSystem();

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthSystem;
}