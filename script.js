// Shopping Mart - Complete Working JavaScript
// Cart management
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// ==========================================
// GLOBAL FILTER FUNCTION - WORKS IMMEDIATELY
// ==========================================
function filterCategory(category) {
    console.log('🖱️ ONCLICK Filter clicked:', category);
    
    // Update button styles
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => {
        if (btn.getAttribute('data-category') === category) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    // Show/hide categories
    const groups = document.querySelectorAll('.category-group');
    groups.forEach(group => {
        const groupCat = group.getAttribute('data-category');
        if (category === 'all') {
            group.style.display = 'block';
        } else {
            group.style.display = (groupCat === category) ? 'block' : 'none';
        }
    });
    
    // Scroll to products
    const productsSection = document.getElementById('products');
    if (productsSection) {
        productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    
    console.log('✅ Filter applied successfully!');
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Page loaded - Shopping Mart initialized');
    updateCartCounter();
    initializeModals();
    initializeAuth();
    initializeCategoryFilters();
    initializeAddToCartButtons();
    initializeNewsletterForm();
    initializeContactForm();
});

// Update cart counter
function updateCartCounter() {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
}

// Add to cart
function addToCart(product) {
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCounter();
    showNotification('Item added to cart!');
    renderCart();
}

// Remove from cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCounter();
    renderCart();
    showNotification('Item removed from cart');
}

// Update quantity
function updateQuantity(productId, newQuantity) {
    const item = cart.find(item => item.id === productId);
    
    if (item) {
        item.quantity = parseInt(newQuantity);
        
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            localStorage.setItem('cart', JSON.stringify(cart));
            renderCart();
            updateCartCounter();
        }
    }
}

// Render cart modal
function renderCart() {
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    
    if (!cartItems) return;
    
    cartItems.innerHTML = '';
    let total = 0;
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">Your cart is empty</p>';
        if (cartTotal) cartTotal.textContent = '0';
        return;
    }
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const itemElement = document.createElement('div');
        itemElement.className = 'cart-item';
        itemElement.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <p>Price: ₹${item.price.toLocaleString('en-IN')}</p>
                <div class="quantity-controls">
                    <button onclick="updateQuantity('${item.id}', ${item.quantity - 1})">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateQuantity('${item.id}', ${item.quantity + 1})">+</button>
                </div>
                <p><strong>Subtotal: ₹${itemTotal.toLocaleString('en-IN')}</strong></p>
            </div>
            <button class="remove-btn" onclick="removeFromCart('${item.id}')">
                <i class="fas fa-trash"></i>
            </button>
        `;
        cartItems.appendChild(itemElement);
    });
    
    if (cartTotal) {
        cartTotal.textContent = total.toLocaleString('en-IN');
    }
}

// Initialize modals
function initializeModals() {
    // Cart modal
    const cartIcon = document.getElementById('cart-icon');
    const cartModal = document.getElementById('cart-modal');
    const closeCart = document.getElementById('close-cart');
    
    if (cartIcon && cartModal) {
        cartIcon.addEventListener('click', function(e) {
            e.preventDefault();
            renderCart();
            cartModal.style.display = 'block';
        });
    }
    
    if (closeCart && cartModal) {
        closeCart.addEventListener('click', function() {
            cartModal.style.display = 'none';
        });
    }
    
    // Login modal
    const loginIcon = document.getElementById('login-icon');
    const loginModal = document.getElementById('login-modal');
    const closeLogin = document.getElementById('close-login');
    
    if (loginIcon && loginModal) {
        loginIcon.addEventListener('click', function(e) {
            e.preventDefault();
            loginModal.style.display = 'block';
        });
    }
    
    if (closeLogin && loginModal) {
        closeLogin.addEventListener('click', function() {
            loginModal.style.display = 'none';
        });
    }
    
    // Close modals when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target === cartModal) {
            cartModal.style.display = 'none';
        }
        if (e.target === loginModal) {
            loginModal.style.display = 'none';
        }
    });
    
    // Checkout button
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function() {
            if (cart.length === 0) {
                showNotification('Your cart is empty!');
                return;
            }
            
            if (!currentUser) {
                showNotification('Please login to checkout');
                if (cartModal) cartModal.style.display = 'none';
                if (loginModal) loginModal.style.display = 'block';
                return;
            }
            
            showNotification('Order placed successfully! Thank you for shopping with us.');
            cart = [];
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartCounter();
            renderCart();
            if (cartModal) cartModal.style.display = 'none';
        });
    }
}

// Initialize authentication
function initializeAuth() {
    const loginForm = document.getElementById('login-form');
    const userInfo = document.getElementById('user-info');
    const displayName = document.getElementById('display-name');
    const logoutBtn = document.getElementById('logout-btn');
    
    // Update UI based on login status
    function updateAuthUI() {
        if (currentUser) {
            if (loginForm) loginForm.style.display = 'none';
            if (userInfo) userInfo.style.display = 'block';
            if (displayName) displayName.textContent = currentUser.name;
        } else {
            if (loginForm) loginForm.style.display = 'block';
            if (userInfo) userInfo.style.display = 'none';
        }
    }
    
    updateAuthUI();
    
    // Login form submission
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const nameInput = document.getElementById('user-name');
            const emailInput = document.getElementById('user-email');
            
            if (!nameInput || !emailInput) return;
            
            const name = nameInput.value.trim();
            const email = emailInput.value.trim();
            
            if (name && email) {
                currentUser = { name, email };
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                updateAuthUI();
                showNotification(`Welcome, ${name}!`);
                
                const loginModal = document.getElementById('login-modal');
                if (loginModal) {
                    loginModal.style.display = 'none';
                }
                
                // Reset form
                nameInput.value = '';
                emailInput.value = '';
            }
        });
    }
    
    // Logout button
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            currentUser = null;
            localStorage.removeItem('currentUser');
            updateAuthUI();
            showNotification('Logged out successfully');
            
            const loginModal = document.getElementById('login-modal');
            if (loginModal) {
                loginModal.style.display = 'none';
            }
        });
    }
}

// Show notification
function showNotification(message) {
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Category filters - EVENT LISTENER VERSION (BACKUP)
function initializeCategoryFilters() {
    console.log('🔧 Initializing category filters...');
    const filterButtons = document.querySelectorAll('.filter-btn');
    console.log('✅ Found', filterButtons.length, 'filter buttons');
    const categoryGroups = document.querySelectorAll('.category-group');
    console.log('✅ Found', categoryGroups.length, 'category groups');
    
    if (filterButtons.length === 0) {
        console.log('⚠️ No filter buttons found');
        return;
    }
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const category = this.getAttribute('data-category');
            console.log('🖱️ EVENT LISTENER - Clicked filter:', category);
            
            // Update active button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Filter category groups
            if (category === 'all') {
                categoryGroups.forEach(group => {
                    group.style.display = 'block';
                });
            } else {
                categoryGroups.forEach(group => {
                    const groupCategory = group.getAttribute('data-category');
                    if (groupCategory === category) {
                        group.style.display = 'block';
                    } else {
                        group.style.display = 'none';
                    }
                });
            }
            
            // Smooth scroll to products section
            const productsSection = document.getElementById('products');
            if (productsSection) {
                productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
    
    console.log('✅ Category filters initialized successfully!');
}

// Initialize add to cart buttons
function initializeAddToCartButtons() {
    const addToCartButtons = document.querySelectorAll('.btn-cart, .btn-primary');
    
    addToCartButtons.forEach(button => {
        // Remove existing listeners to prevent duplicates
        const newButton = button.cloneNode(true);
        button.parentNode.replaceChild(newButton, button);
        
        newButton.addEventListener('click', function(e) {
            e.preventDefault();
            
            const productCard = this.closest('.product-card');
            
            if (productCard) {
                const productId = productCard.getAttribute('data-id') || 'product-' + Date.now();
                const productName = productCard.querySelector('h3, h4')?.textContent || 'Unknown Product';
                const priceElement = productCard.querySelector('.price');
                const priceText = priceElement?.textContent || '0';
                const productPrice = parseInt(priceText.replace(/[^0-9]/g, '')) || 0;
                const productImage = productCard.querySelector('img')?.src || 'https://via.placeholder.com/300x300?text=Product';
                
                const product = {
                    id: productId,
                    name: productName,
                    price: productPrice,
                    image: productImage
                };
                
                addToCart(product);
            }
        });
    });
}

// Newsletter form
function initializeNewsletterForm() {
    const newsletterForm = document.getElementById('newsletter-form');
    
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const emailInput = this.querySelector('input[type="email"]');
            
            if (emailInput && emailInput.value) {
                showNotification('Thank you for subscribing to our newsletter!');
                emailInput.value = '';
            }
        });
    }
}

// Contact form
function initializeContactForm() {
    const contactForm = document.getElementById('contact-form');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('contact-name')?.value;
            const email = document.getElementById('contact-email')?.value;
            const message = document.getElementById('contact-message')?.value;
            
            if (name && email && message) {
                showNotification('Thank you for your message! We will get back to you soon.');
                this.reset();
            }
        });
    }
}

console.log('✅ Shopping Mart JavaScript loaded successfully!');