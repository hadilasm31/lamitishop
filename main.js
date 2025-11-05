// LAMITI SHOP - Main JavaScript
class LamitiShop {
    constructor() {
        this.products = [];
        this.cart = JSON.parse(localStorage.getItem('lamiti-cart')) || [];
        this.orders = JSON.parse(localStorage.getItem('lamiti-orders')) || [];
        this.currentUser = JSON.parse(localStorage.getItem('lamiti-user')) || null;
        this.isAdmin = false;
        
        this.init();
    }

    init() {
        this.loadProducts();
        this.initializeAnimations();
        this.bindEvents();
        this.updateCartBadge();
        this.initializeAdmin();
    }

    // Product Management
    loadProducts() {
        const defaultProducts = [
            {
                id: 'prod1',
                name: 'Sac en Cuir Noir',
                category: 'accessoires',
                subcategory: 'sacs',
                price: 129000,
                originalPrice: 159000,
                images: ['resources/product-bag1.jpg'],
                description: 'Sac en cuir véritable avec finitions impeccables. Parfait pour un usage quotidien.',
                sizes: ['Unique'],
                colors: ['Noir', 'Marron'],
                stock: 15,
                featured: true,
                onSale: true,
                active: true
            },
            {
                id: 'prod2',
                name: 'Blazer Femme Élégant',
                category: 'femmes',
                subcategory: 'vestes',
                price: 89000,
                originalPrice: 89000,
                images: ['resources/product-blazer1.jpg'],
                description: 'Blazer tailleur parfait pour le bureau ou les occasions spéciales.',
                sizes: ['XS', 'S', 'M', 'L', 'XL'],
                colors: ['Beige', 'Noir', 'Gris'],
                stock: 25,
                featured: true,
                onSale: false,
                active: true
            },
            {
                id: 'prod3',
                name: 'Montre de Luxe',
                category: 'accessoires',
                subcategory: 'montres',
                price: 299000,
                originalPrice: 350000,
                images: ['resources/product-watch1.jpg'],
                description: 'Montre suisse avec mouvement automatique et bracelet en cuir.',
                sizes: ['Unique'],
                colors: ['Or', 'Argent'],
                stock: 8,
                featured: false,
                onSale: true,
                active: true
            },
            {
                id: 'prod4',
                name: 'Lunettes de Soleil Design',
                category: 'accessoires',
                subcategory: 'lunettes',
                price: 45000,
                originalPrice: 45000,
                images: ['resources/product-sunglasses1.jpg'],
                description: 'Lunettes UV400 avec design moderne et protection maximale.',
                sizes: ['Unique'],
                colors: ['Noir', 'Marron', 'Or'],
                stock: 30,
                featured: false,
                onSale: false,
                active: true
            }
        ];

        const savedProducts = localStorage.getItem('lamiti-products');
        this.products = savedProducts ? JSON.parse(savedProducts) : defaultProducts;
        
        if (!savedProducts) {
            localStorage.setItem('lamiti-products', JSON.stringify(this.products));
        }
    }

    saveProducts() {
        localStorage.setItem('lamiti-products', JSON.stringify(this.products));
    }

    // Cart Management
    addToCart(productId, quantity = 1, size = null, color = null) {
        const product = this.products.find(p => p.id === productId);
        if (!product || product.stock < quantity) {
            this.showNotification('Stock insuffisant!', 'error');
            return false;
        }

        const existingItem = this.cart.find(item => 
            item.productId === productId && 
            item.size === size && 
            item.color === color
        );

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.cart.push({
                productId,
                quantity,
                size,
                color,
                addedAt: new Date().toISOString()
            });
        }

        this.saveCart();
        this.updateCartBadge();
        this.showNotification('Article ajouté au panier!', 'success');
        this.animateAddToCart();
        return true;
    }

    removeFromCart(productId, size = null, color = null) {
        this.cart = this.cart.filter(item => 
            !(item.productId === productId && 
              item.size === size && 
              item.color === color)
        );
        this.saveCart();
        this.updateCartBadge();
        this.showNotification('Article retiré du panier', 'info');
    }

    updateCartQuantity(productId, quantity, size = null, color = null) {
        const item = this.cart.find(item => 
            item.productId === productId && 
            item.size === size && 
            item.color === color
        );
        
        if (item) {
            const product = this.products.find(p => p.id === productId);
            if (product && product.stock >= quantity) {
                item.quantity = quantity;
                this.saveCart();
                this.updateCartBadge();
                this.updateCartDisplay();
            } else {
                this.showNotification('Stock insuffisant!', 'error');
            }
        }
    }

    saveCart() {
        localStorage.setItem('lamiti-cart', JSON.stringify(this.cart));
    }

    updateCartBadge() {
        const badge = document.querySelector('.cart-badge');
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        if (badge) {
            badge.textContent = totalItems;
            badge.style.display = totalItems > 0 ? 'block' : 'none';
        }
    }

    // Order Management
    createOrder(customerInfo, shippingAddress, paymentMethod) {
        const orderId = 'ORD-' + Date.now();
        const order = {
            id: orderId,
            customer: customerInfo,
            items: [...this.cart],
            total: this.calculateTotal(),
            status: 'pending',
            orderDate: new Date().toISOString(),
            shippingAddress,
            paymentMethod
        };

        // Update stock
        this.cart.forEach(item => {
            const product = this.products.find(p => p.id === item.productId);
            if (product) {
                product.stock -= item.quantity;
            }
        });

        this.orders.push(order);
        localStorage.setItem('lamiti-orders', JSON.stringify(this.orders));
        this.saveProducts();
        
        // Clear cart
        this.cart = [];
        this.saveCart();
        this.updateCartBadge();

        // Send confirmation email simulation
        this.sendOrderConfirmation(order);

        return order;
    }

    calculateTotal() {
        return this.cart.reduce((total, item) => {
            const product = this.products.find(p => p.id === item.productId);
            return total + (product ? product.price * item.quantity : 0);
        }, 0);
    }

    // Admin Functions
    initializeAdmin() {
        const adminLogin = document.getElementById('admin-login');
        if (adminLogin) {
            adminLogin.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleAdminLogin();
            });
        }

        // Check if admin is already logged in
        const adminSession = localStorage.getItem('lamiti-admin');
        if (adminSession) {
            this.isAdmin = true;
            this.showAdminPanel();
        }
    }

    handleAdminLogin() {
        const username = document.getElementById('admin-username').value;
        const password = document.getElementById('admin-password').value;

        // Simple admin authentication (demo)
        if (username === 'admin' && password === 'lamiti2024') {
            this.isAdmin = true;
            localStorage.setItem('lamiti-admin', JSON.stringify({
                username,
                loginTime: new Date().toISOString()
            }));
            this.showAdminPanel();
            this.showNotification('Connexion admin réussie!', 'success');
        } else {
            this.showNotification('Identifiants incorrects!', 'error');
        }
    }

    showAdminPanel() {
        const adminSection = document.getElementById('admin-panel');
        if (adminSection) {
            adminSection.style.display = 'block';
            this.loadAdminDashboard();
        }
    }

    loadAdminDashboard() {
        this.loadAdminProducts();
        this.loadAdminOrders();
        this.loadAdminStats();
    }

    loadAdminStats() {
        const totalProducts = this.products.length;
        const totalOrders = this.orders.length;
        const totalRevenue = this.orders.reduce((sum, order) => sum + order.total, 0);
        const lowStockItems = this.products.filter(p => p.stock < 5).length;

        document.getElementById('total-products').textContent = totalProducts;
        document.getElementById('total-orders').textContent = totalOrders;
        document.getElementById('total-revenue').textContent = this.formatPrice(totalRevenue);
        document.getElementById('low-stock-items').textContent = lowStockItems;
    }

    // Product CRUD for Admin
    addProduct(productData) {
        const newProduct = {
            id: 'prod' + Date.now(),
            ...productData,
            active: true
        };
        this.products.push(newProduct);
        this.saveProducts();
        this.loadAdminProducts();
        this.showNotification('Produit ajouté avec succès!', 'success');
    }

    updateProduct(productId, updates) {
        const index = this.products.findIndex(p => p.id === productId);
        if (index !== -1) {
            this.products[index] = { ...this.products[index], ...updates };
            this.saveProducts();
            this.loadAdminProducts();
            this.showNotification('Produit mis à jour!', 'success');
        }
    }

    deleteProduct(productId) {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce produit?')) {
            this.products = this.products.filter(p => p.id !== productId);
            this.saveProducts();
            this.loadAdminProducts();
            this.showNotification('Produit supprimé!', 'info');
        }
    }

    // UI Functions
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-message">${message}</span>
                <button class="notification-close">&times;</button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    animateAddToCart() {
        const cartIcon = document.querySelector('.cart-icon');
        if (cartIcon) {
            cartIcon.classList.add('bounce');
            setTimeout(() => {
                cartIcon.classList.remove('bounce');
            }, 600);
        }
    }

    initializeAnimations() {
        // Initialize Anime.js animations
        if (typeof anime !== 'undefined') {
            // Hero text animation
            anime({
                targets: '.hero-title',
                translateY: [50, 0],
                opacity: [0, 1],
                duration: 1000,
                easing: 'easeOutExpo'
            });

            // Product cards animation
            anime({
                targets: '.product-card',
                translateY: [30, 0],
                opacity: [0, 1],
                duration: 800,
                delay: anime.stagger(100),
                easing: 'easeOutExpo'
            });
        }
    }

    bindEvents() {
        // Mobile menu toggle
        const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
        const mobileMenu = document.querySelector('.mobile-menu');
        
        if (mobileMenuBtn && mobileMenu) {
            mobileMenuBtn.addEventListener('click', () => {
                mobileMenu.classList.toggle('active');
            });
        }

        // Search functionality
        const searchInput = document.querySelector('.search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.handleSearch(e.target.value);
            });
        }

        // Category filters
        const categoryBtns = document.querySelectorAll('.category-btn');
        categoryBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const category = e.target.dataset.category;
                this.filterByCategory(category);
            });
        });

        // Cart toggle
        const cartToggle = document.querySelector('.cart-toggle');
        if (cartToggle) {
            cartToggle.addEventListener('click', () => {
                this.toggleCart();
            });
        }
    }

    handleSearch(query) {
        const filteredProducts = this.products.filter(product => 
            product.name.toLowerCase().includes(query.toLowerCase()) ||
            product.description.toLowerCase().includes(query.toLowerCase())
        );
        this.displayProducts(filteredProducts);
    }

    filterByCategory(category) {
        const filteredProducts = category === 'all' 
            ? this.products 
            : this.products.filter(product => product.category === category);
        this.displayProducts(filteredProducts);
    }

    displayProducts(products) {
        const container = document.querySelector('.products-grid');
        if (!container) return;

        container.innerHTML = products.map(product => `
            <div class="product-card" data-product-id="${product.id}">
                <div class="product-image">
                    <img src="${product.images[0]}" alt="${product.name}" loading="lazy">
                    ${product.onSale ? '<span class="sale-badge">SOLDES</span>' : ''}
                    <div class="product-overlay">
                        <button class="quick-view-btn" onclick="shop.quickView('${product.id}')">
                            Aperçu rapide
                        </button>
                    </div>
                </div>
                <div class="product-info">
                    <h3 class="product-name">${product.name}</h3>
                    <div class="product-price">
                        ${product.onSale 
                            ? `<span class="original-price">${this.formatPrice(product.originalPrice)}</span>
                               <span class="sale-price">${this.formatPrice(product.price)}</span>`
                            : `<span class="price">${this.formatPrice(product.price)}</span>`
                        }
                    </div>
                    <div class="product-stock">
                        Stock: ${product.stock > 0 ? product.stock : 'Rupture'}
                    </div>
                    <button class="add-to-cart-btn" 
                            onclick="shop.addToCart('${product.id}', 1)"
                            ${product.stock <= 0 ? 'disabled' : ''}>
                        ${product.stock > 0 ? 'Ajouter au panier' : 'Rupture de stock'}
                    </button>
                </div>
            </div>
        `).join('');
    }

    quickView(productId) {
        const product = this.products.find(p => p.id === productId);
        if (!product) return;

        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content quick-view-modal">
                <button class="modal-close">&times;</button>
                <div class="quick-view-content">
                    <div class="quick-view-image">
                        <img src="${product.images[0]}" alt="${product.name}">
                    </div>
                    <div class="quick-view-info">
                        <h2>${product.name}</h2>
                        <div class="price">
                            ${this.formatPrice(product.price)}
                        </div>
                        <p class="description">${product.description}</p>
                        <div class="options">
                            <div class="size-options">
                                <label>Taille:</label>
                                <select class="size-select">
                                    ${product.sizes.map(size => `<option value="${size}">${size}</option>`).join('')}
                                </select>
                            </div>
                            <div class="color-options">
                                <label>Couleur:</label>
                                <select class="color-select">
                                    ${product.colors.map(color => `<option value="${color}">${color}</option>`).join('')}
                                </select>
                            </div>
                        </div>
                        <button class="add-to-cart-btn" onclick="shop.addToCartFromQuickView('${product.id}')">
                            Ajouter au panier
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        setTimeout(() => modal.classList.add('active'), 10);

        modal.querySelector('.modal-close').addEventListener('click', () => {
            modal.classList.remove('active');
            setTimeout(() => document.body.removeChild(modal), 300);
        });
    }

    addToCartFromQuickView(productId) {
        const modal = document.querySelector('.quick-view-modal');
        const size = modal.querySelector('.size-select').value;
        const color = modal.querySelector('.color-select').value;
        
        if (this.addToCart(productId, 1, size, color)) {
            modal.closest('.modal-overlay').classList.remove('active');
            setTimeout(() => {
                const overlay = modal.closest('.modal-overlay');
                if (overlay) document.body.removeChild(overlay);
            }, 300);
        }
    }

    formatPrice(price) {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'XAF'
        }).format(price);
    }
}

// Initialize the shop when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.shop = new LamitiShop();
});

// Utility functions
function toggleModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.toggle('active');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}