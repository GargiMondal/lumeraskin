const fs = require('fs');

const jsContent = `
document.addEventListener('DOMContentLoaded', () => {
    
    // ==================================================
    // STATE
    // ==================================================
    let cart = JSON.parse(localStorage.getItem('lumera_cart')) || [];
    let wishlist = JSON.parse(localStorage.getItem('lumera_wishlist')) || [];
    let wishlistProducts = [];

    // ==================================================
    // ELEMENTS
    // ==================================================
    const els = {
        grid: document.getElementById('wishlistGrid'),
        emptyState: document.getElementById('wishlistEmptyState'),
        countDisplay: document.getElementById('wishlistCountDisplay'),
        moveAllBtn: document.getElementById('moveAllToCartBtn'),
        cartBadges: document.querySelectorAll('.cart-badge'),
        wishlistBadges: document.querySelectorAll('.wishlist-badge')
    };

    if (!els.grid) return; // Exit if not on wishlist page

    // ==================================================
    // INIT
    // ==================================================
    function init() {
        updateCartCount();
        renderWishlist();
        bindGlobalEvents();
    }

    // ==================================================
    // RENDER LOGIC
    // ==================================================
    function renderWishlist() {
        // Map localStorage IDs to actual product objects
        wishlistProducts = wishlist.map(id => products.find(p => p.id === id)).filter(p => p !== undefined);

        updateWishlistCount();

        if (wishlistProducts.length === 0) {
            // Empty State
            els.grid.classList.add('d-none');
            els.moveAllBtn.classList.add('d-none');
            els.emptyState.classList.remove('d-none');
            els.grid.innerHTML = '';
        } else {
            // Grid State
            els.emptyState.classList.add('d-none');
            els.grid.classList.remove('d-none');
            els.moveAllBtn.classList.remove('d-none');
            
            els.grid.innerHTML = '';
            wishlistProducts.forEach(product => {
                els.grid.innerHTML += createProductCard(product);
            });
            
            feather.replace();
            bindCardEvents();
        }
    }

    function createProductCard(product) {
        let badgeHTML = '';
        if (product.isSale) badgeHTML = \`<span class="badge bg-danger position-absolute z-2 text-uppercase tracking-wider" style="top: 15px; left: 15px;">Sale</span>\`;
        else if (product.isNew) badgeHTML = \`<span class="badge bg-dark position-absolute z-2 text-uppercase tracking-wider" style="top: 15px; left: 15px;">New</span>\`;

        let starsHTML = '';
        for (let i = 0; i < 5; i++) {
            starsHTML += \`<i data-feather="star" style="width: 14px; height: 14px; fill: \${i < Math.floor(product.rating) ? 'currentColor' : 'none'};"></i>\`;
        }

        const priceHTML = product.isSale && product.originalPrice 
            ? \`<span class="text-muted text-decoration-line-through me-2 small">$\${product.originalPrice.toFixed(2)}</span><span class="fw-bold" style="color: var(--text-color); font-size: 1.1rem;">$\${product.price.toFixed(2)}</span>\`
            : \`<span class="fw-bold" style="color: var(--text-color); font-size: 1.1rem;">$\${product.price.toFixed(2)}</span>\`;

        return \`
        <div class="col wishlist-item" data-id="\${product.id}">
            <div class="card h-100 product-card border-0 rounded-4 overflow-hidden position-relative">
                
                \${badgeHTML}

                <!-- Remove Button -->
                <button class="btn btn-light rounded-circle position-absolute z-2 shadow-sm remove-wishlist-btn text-muted hover-danger" data-id="\${product.id}" style="top: 15px; right: 15px; width: 36px; height: 36px; opacity: 0.9; padding: 0; display:flex; align-items:center; justify-content:center; transition: all 0.3s ease;">
                    <i data-feather="x" style="width: 18px; height: 18px;"></i>
                </button>

                <!-- Image Wrapper -->
                <a href="product-details.html?id=\${product.id}" class="text-decoration-none">
                    <div class="product-img-wrapper position-relative overflow-hidden bg-light" style="padding-top: 100%;">
                        <img src="\${product.images[0]}" class="position-absolute top-0 start-0 w-100 h-100 object-fit-contain p-4 product-img-main" alt="\${product.name}">
                    </div>
                </a>

                <!-- Card Body -->
                <div class="card-body p-4 text-center d-flex flex-column">
                    <span class="text-uppercase tracking-wider small mb-2 d-block" style="color: var(--primary-color); font-size: 0.75rem; font-weight: 600;">\${product.category}</span>
                    <a href="product-details.html?id=\${product.id}" class="text-decoration-none text-dark hover-primary transition-colors">
                        <h5 class="card-title font-playfair mb-2" style="font-size: 1.1rem; line-height: 1.4;">\${product.name}</h5>
                    </a>
                    
                    <div class="d-flex justify-content-center align-items-center mb-3">
                        <div class="star-rating d-flex me-2" style="color: var(--primary-color);">
                            \${starsHTML}
                        </div>
                        <span class="text-muted small">(\${product.rating})</span>
                    </div>

                    <div class="price-wrap mb-4">
                        \${priceHTML}
                    </div>
                    
                    <div class="mt-auto">
                        <button class="btn btn-outline-dark w-100 rounded-pill tracking-wider small fw-bold add-cart-btn" data-id="\${product.id}">Add to Cart</button>
                    </div>
                </div>
            </div>
        </div>
        \`;
    }

    // ==================================================
    // ACTIONS
    // ==================================================
    function removeFromWishlist(id) {
        const index = wishlist.indexOf(id);
        if (index > -1) {
            wishlist.splice(index, 1);
            localStorage.setItem('lumera_wishlist', JSON.stringify(wishlist));
            
            const product = products.find(p => p.id === id);
            if (product) showToast(\`Removed \${product.name} from wishlist.\`);
            
            renderWishlist(); // Re-render triggers badge updates and removes card
        }
    }

    function addWishlistItemToCart(id, btnElement) {
        const product = products.find(p => p.id === id);
        if (!product) return;

        const existing = cart.find(item => item.id === id);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ id: id, quantity: 1 });
        }
        
        localStorage.setItem('lumera_cart', JSON.stringify(cart));
        updateCartCount();
        showToast(\`Added \${product.name} to cart.\`);

        // Temporary button state
        const origText = btnElement.textContent;
        btnElement.innerHTML = '<i data-feather="check" style="width:16px;"></i> Added';
        btnElement.classList.replace('btn-outline-dark', 'btn-success');
        btnElement.classList.add('text-white', 'border-success');
        feather.replace();
        
        setTimeout(() => {
            btnElement.textContent = origText;
            btnElement.classList.replace('btn-success', 'btn-outline-dark');
            btnElement.classList.remove('text-white', 'border-success');
        }, 2000);
    }

    function moveAllToCart() {
        if (wishlistProducts.length === 0) return;

        let addedCount = 0;
        wishlistProducts.forEach(product => {
            const existing = cart.find(item => item.id === product.id);
            if (existing) {
                existing.quantity += 1;
            } else {
                cart.push({ id: product.id, quantity: 1 });
            }
            addedCount++;
        });

        localStorage.setItem('lumera_cart', JSON.stringify(cart));
        updateCartCount();
        showToast(\`Successfully added \${addedCount} items to your cart.\`);
    }

    // ==================================================
    // BINDINGS
    // ==================================================
    function bindGlobalEvents() {
        if (els.moveAllBtn) {
            els.moveAllBtn.addEventListener('click', () => {
                moveAllToCart();
            });
        }
    }

    function bindCardEvents() {
        // We use delegation on the grid container for better performance
        els.grid.removeEventListener('click', gridClickHandler); // ensure single bind
        els.grid.addEventListener('click', gridClickHandler);
    }

    function gridClickHandler(e) {
        const removeBtn = e.target.closest('.remove-wishlist-btn');
        const cartBtn = e.target.closest('.add-cart-btn');

        if (removeBtn) {
            const id = removeBtn.getAttribute('data-id');
            removeFromWishlist(id);
        } else if (cartBtn) {
            const id = cartBtn.getAttribute('data-id');
            addWishlistItemToCart(id, cartBtn);
        }
    }

    // ==================================================
    // UTILS
    // ==================================================
    function updateWishlistCount() {
        const count = wishlist.length;
        if (els.countDisplay) {
            els.countDisplay.textContent = \`\${count} Item\${count !== 1 ? 's' : ''}\`;
        }

        els.wishlistBadges.forEach(badge => {
            badge.textContent = count;
            if (count === 0) badge.classList.add('d-none');
            else badge.classList.remove('d-none');
        });
    }

    function updateCartCount() {
        const count = cart.reduce((sum, item) => sum + item.quantity, 0);
        els.cartBadges.forEach(badge => {
            badge.textContent = count;
            if (count === 0) badge.classList.add('d-none');
            else badge.classList.remove('d-none');
        });
    }

    function showToast(message) {
        const toastEl = document.getElementById('wlToast');
        const msgEl = document.getElementById('wlToastMessage');
        if (toastEl && msgEl) {
            msgEl.textContent = message;
            const toast = new bootstrap.Toast(toastEl, { delay: 3000 });
            toast.show();
        }
    }

    // Initialize
    init();
});
`;

fs.writeFileSync('assets/js/wishlist.js', jsContent);
console.log("wishlist.js generated.");
