const fs = require('fs');

const jsContent = `
document.addEventListener('DOMContentLoaded', () => {
    
    // ==================================================
    // STATE
    // ==================================================
    let cart = JSON.parse(localStorage.getItem('lumera_cart')) || [];
    let wishlist = JSON.parse(localStorage.getItem('lumera_wishlist')) || [];
    let appliedPromo = JSON.parse(localStorage.getItem('lumera_promo')) || null;
    
    // Constants
    const FREE_SHIPPING_THRESHOLD = 2000;
    const STANDARD_SHIPPING = 99;
    const TAX_RATE = 0.08; // 8% tax

    // Promos
    const PROMOS = {
        'LUMERA10': { discount: 0.10, minAmount: 0 },
        'WELCOME15': { discount: 0.15, minAmount: 1000 } // Example: requires 1000 minimum
    };

    // ==================================================
    // ELEMENTS
    // ==================================================
    const els = {
        emptyState: document.getElementById('cartEmptyState'),
        contentState: document.getElementById('cartContent'),
        countDisplay: document.getElementById('cartItemCountDisplay'),
        itemsContainer: document.getElementById('cartItemsContainer'),
        
        // Summary
        subtotal: document.getElementById('summarySubtotal'),
        discountRow: document.getElementById('summaryDiscountRow'),
        discountLabel: document.getElementById('summaryDiscountLabel'),
        discountAmount: document.getElementById('summaryDiscountAmount'),
        shipping: document.getElementById('summaryShipping'),
        tax: document.getElementById('summaryTax'),
        total: document.getElementById('summaryTotal'),
        checkoutBtn: document.getElementById('checkoutBtn'),
        
        // Shipping Bar
        shippingMsg: document.getElementById('shippingMessageText'),
        shippingBar: document.getElementById('shippingProgressBar'),
        
        // Promo
        promoInputGroup: document.getElementById('promoInputGroup'),
        promoInput: document.getElementById('promoCodeInput'),
        applyPromoBtn: document.getElementById('applyPromoBtn'),
        appliedPromoContainer: document.getElementById('appliedPromoContainer'),
        appliedPromoText: document.getElementById('appliedPromoText'),
        removePromoBtn: document.getElementById('removePromoBtn'),
        promoError: document.getElementById('promoErrorMsg'),
        
        // Badges
        cartBadges: document.querySelectorAll('.cart-badge'),
        wishlistBadges: document.querySelectorAll('.wishlist-badge')
    };

    if (!els.itemsContainer) return; // Exit if not on cart page

    // ==================================================
    // INIT
    // ==================================================
    function init() {
        renderCart();
        bindGlobalEvents();
        updateHeaderBadges();
        
        if (appliedPromo) {
            renderAppliedPromoState();
        }
    }

    // ==================================================
    // RENDER LOGIC
    // ==================================================
    function renderCart() {
        if (cart.length === 0) {
            els.contentState.classList.add('d-none');
            els.emptyState.classList.remove('d-none');
            els.countDisplay.textContent = '0 Items';
            // Clear promo if cart is empty
            if (appliedPromo) removePromo();
            return;
        }

        els.emptyState.classList.add('d-none');
        els.contentState.classList.remove('d-none');
        
        els.itemsContainer.innerHTML = '';
        
        let totalItems = 0;
        
        cart.forEach((cartItem, index) => {
            const product = products.find(p => p.id === cartItem.id);
            if (!product) return;
            
            totalItems += cartItem.quantity;
            
            const isLast = index === cart.length - 1;
            const borderClass = isLast ? '' : 'border-bottom pb-4';
            const subtotal = product.price * cartItem.quantity;
            
            els.itemsContainer.innerHTML += \`
                <div class="row align-items-center cart-item-row \${borderClass}">
                    <!-- Product Info (Col 1) -->
                    <div class="col-12 col-md-6 mb-3 mb-md-0">
                        <div class="d-flex align-items-center gap-3">
                            <a href="product-details.html?id=\${product.id}">
                                <div class="bg-light rounded-3 p-2 border" style="width: 100px; height: 100px; flex-shrink: 0;">
                                    <img src="\${product.images[0]}" class="w-100 h-100 object-fit-contain mix-blend-multiply" alt="\${product.name}">
                                </div>
                            </a>
                            <div>
                                <span class="small text-uppercase tracking-wider fw-bold text-muted d-block mb-1" style="font-size: 0.65rem;">\${product.category}</span>
                                <a href="product-details.html?id=\${product.id}" class="text-decoration-none text-dark hover-primary transition-colors">
                                    <h6 class="font-playfair fw-bold mb-2" style="font-size: 1.1rem; line-height: 1.3;">\${product.name}</h6>
                                </a>
                                <div class="d-flex gap-3 mt-2">
                                    <button class="btn btn-link px-0 text-muted small text-decoration-none hover-danger remove-item-btn p-0 shadow-none d-flex align-items-center gap-1" data-id="\${product.id}">
                                        <i data-feather="trash-2" style="width: 14px; height: 14px;"></i> Remove
                                    </button>
                                    <button class="btn btn-link px-0 text-muted small text-decoration-none hover-primary move-wishlist-btn p-0 shadow-none d-flex align-items-center gap-1" data-id="\${product.id}">
                                        <i data-feather="heart" style="width: 14px; height: 14px;"></i> Move to Wishlist
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Price (Col 2) -->
                    <div class="col-4 col-md-2 text-md-center">
                        <span class="d-md-none small text-muted d-block mb-1">Price</span>
                        <span class="fw-bold">$\${product.price.toFixed(2)}</span>
                    </div>
                    
                    <!-- Quantity (Col 3) -->
                    <div class="col-4 col-md-2 d-flex justify-content-md-center">
                        <div class="d-md-none small text-muted d-block mb-1 d-none">Quantity</div>
                        <div class="quantity-selector d-flex align-items-center border rounded-pill px-2 py-1 bg-white" style="width: 100px;">
                            <button type="button" class="btn shadow-none p-0 border-0 text-dark flex-grow-1 qty-minus-btn" data-id="\${product.id}"><i data-feather="minus" style="width: 14px; height: 14px;"></i></button>
                            <input type="number" class="form-control shadow-none border-0 text-center fw-bold bg-transparent p-0 flex-grow-1" style="width: 30px; font-size: 0.9rem;" value="\${cartItem.quantity}" readonly>
                            <button type="button" class="btn shadow-none p-0 border-0 text-dark flex-grow-1 qty-plus-btn" data-id="\${product.id}"><i data-feather="plus" style="width: 14px; height: 14px;"></i></button>
                        </div>
                    </div>
                    
                    <!-- Subtotal (Col 4) -->
                    <div class="col-4 col-md-2 text-end">
                        <span class="d-md-none small text-muted d-block mb-1">Total</span>
                        <span class="fw-bold fs-6">$\${subtotal.toFixed(2)}</span>
                    </div>
                </div>
            \`;
        });
        
        els.countDisplay.textContent = \`\${totalItems} Item\${totalItems !== 1 ? 's' : ''}\`;
        
        feather.replace();
        bindItemEvents();
        calculateTotals();
    }

    // ==================================================
    // CALCULATIONS
    // ==================================================
    function calculateTotals() {
        let rawSubtotal = 0;
        
        cart.forEach(item => {
            const product = products.find(p => p.id === item.id);
            if (product) rawSubtotal += (product.price * item.quantity);
        });

        // Validation for promo minAmount
        if (appliedPromo) {
            const promoData = PROMOS[appliedPromo];
            if (promoData && rawSubtotal < promoData.minAmount) {
                removePromo(); // Removes promo if subtotal drops below minimum
                showToast("Promo code removed: minimum cart value not met.");
            }
        }

        // Discount
        let discountAmount = 0;
        if (appliedPromo && PROMOS[appliedPromo]) {
            discountAmount = rawSubtotal * PROMOS[appliedPromo].discount;
            els.discountRow.classList.remove('d-none');
            els.discountLabel.textContent = appliedPromo;
            els.discountAmount.textContent = \`-$\${discountAmount.toFixed(2)}\`;
        } else {
            els.discountRow.classList.add('d-none');
        }

        const subtotalAfterDiscount = rawSubtotal - discountAmount;

        // Shipping
        let shippingAmount = STANDARD_SHIPPING;
        const amountToFree = FREE_SHIPPING_THRESHOLD - subtotalAfterDiscount;
        
        if (subtotalAfterDiscount >= FREE_SHIPPING_THRESHOLD || cart.length === 0) {
            shippingAmount = 0;
            els.shippingMsg.innerHTML = \`Congratulations! You qualify for <span class="text-success fw-bold">Free Shipping</span>.\`;
            els.shippingBar.style.width = '100%';
            els.shippingBar.classList.add('bg-success');
            els.shippingBar.classList.remove('bg-dark');
        } else {
            els.shippingMsg.innerHTML = \`Add <span class="text-primary fw-bold">$\${amountToFree.toFixed(2)}</span> more to unlock free shipping.\`;
            const pct = (subtotalAfterDiscount / FREE_SHIPPING_THRESHOLD) * 100;
            els.shippingBar.style.width = \`\${pct}%\`;
            els.shippingBar.classList.remove('bg-success');
            els.shippingBar.classList.add('bg-dark');
        }

        // Tax
        const taxAmount = subtotalAfterDiscount * TAX_RATE;

        // Grand Total
        const grandTotal = subtotalAfterDiscount + shippingAmount + taxAmount;

        // Update DOM
        els.subtotal.textContent = \`$\${rawSubtotal.toFixed(2)}\`;
        els.shipping.textContent = shippingAmount === 0 ? 'Free' : \`$\${shippingAmount.toFixed(2)}\`;
        els.tax.textContent = \`$\${taxAmount.toFixed(2)}\`;
        els.total.textContent = \`$\${grandTotal.toFixed(2)}\`;
    }

    // ==================================================
    // ACTIONS
    // ==================================================
    function updateQuantity(id, change) {
        const item = cart.find(i => i.id === id);
        const product = products.find(p => p.id === id);
        
        if (item && product) {
            const newQty = item.quantity + change;
            if (newQty >= 1 && newQty <= product.stock && newQty <= 10) {
                item.quantity = newQty;
                localStorage.setItem('lumera_cart', JSON.stringify(cart));
                updateHeaderBadges();
                renderCart(); // Re-render for new subtotals
            }
        }
    }

    function removeCartItem(id) {
        cart = cart.filter(item => item.id !== id);
        localStorage.setItem('lumera_cart', JSON.stringify(cart));
        
        const product = products.find(p => p.id === id);
        if (product) showToast(\`Removed \${product.name} from cart.\`);
        
        updateHeaderBadges();
        renderCart();
    }

    function moveToWishlist(id) {
        // Remove from cart
        cart = cart.filter(item => item.id !== id);
        localStorage.setItem('lumera_cart', JSON.stringify(cart));
        
        // Add to wishlist
        if (!wishlist.includes(id)) {
            wishlist.push(id);
            localStorage.setItem('lumera_wishlist', JSON.stringify(wishlist));
        }

        const product = products.find(p => p.id === id);
        if (product) showToast(\`Moved \${product.name} to wishlist.\`);

        updateHeaderBadges();
        renderCart();
    }

    // ==================================================
    // PROMO CODES
    // ==================================================
    function applyPromo() {
        const code = els.promoInput.value.trim().toUpperCase();
        els.promoError.classList.add('d-none');
        
        if (!code) return;

        if (PROMOS[code]) {
            // Check minimum
            let rawSubtotal = cart.reduce((sum, item) => {
                const product = products.find(p => p.id === item.id);
                return sum + (product ? product.price * item.quantity : 0);
            }, 0);

            if (rawSubtotal >= PROMOS[code].minAmount) {
                appliedPromo = code;
                localStorage.setItem('lumera_promo', JSON.stringify(appliedPromo));
                renderAppliedPromoState();
                calculateTotals();
                els.promoInput.value = '';
                showToast(\`Promo code \${code} applied successfully!\`);
            } else {
                els.promoError.textContent = \`This code requires a minimum purchase of $\${PROMOS[code].minAmount}.\`;
                els.promoError.classList.remove('d-none');
            }
        } else {
            els.promoError.textContent = 'Invalid promo code.';
            els.promoError.classList.remove('d-none');
        }
    }

    function removePromo() {
        appliedPromo = null;
        localStorage.removeItem('lumera_promo');
        els.promoInputGroup.classList.remove('d-none');
        els.appliedPromoContainer.classList.add('d-none');
        calculateTotals();
    }

    function renderAppliedPromoState() {
        els.promoInputGroup.classList.add('d-none');
        els.appliedPromoContainer.classList.remove('d-none');
        els.appliedPromoText.textContent = \`CODE APPLIED: \${appliedPromo}\`;
    }

    // ==================================================
    // BINDINGS
    // ==================================================
    function bindGlobalEvents() {
        // Promo
        els.applyPromoBtn.addEventListener('click', applyPromo);
        els.promoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') applyPromo();
        });
        els.removePromoBtn.addEventListener('click', removePromo);

        // Checkout
        els.checkoutBtn.addEventListener('click', () => {
            if (cart.length > 0) {
                window.location.href = 'checkout.html';
            }
        });
    }

    function bindItemEvents() {
        // Delegation for cart items
        els.itemsContainer.removeEventListener('click', cartClickHandler); // ensure single bind
        els.itemsContainer.addEventListener('click', cartClickHandler);
    }

    function cartClickHandler(e) {
        const minusBtn = e.target.closest('.qty-minus-btn');
        const plusBtn = e.target.closest('.qty-plus-btn');
        const removeBtn = e.target.closest('.remove-item-btn');
        const wishBtn = e.target.closest('.move-wishlist-btn');

        if (minusBtn) {
            updateQuantity(minusBtn.getAttribute('data-id'), -1);
        } else if (plusBtn) {
            updateQuantity(plusBtn.getAttribute('data-id'), 1);
        } else if (removeBtn) {
            removeCartItem(removeBtn.getAttribute('data-id'));
        } else if (wishBtn) {
            moveToWishlist(wishBtn.getAttribute('data-id'));
        }
    }

    // ==================================================
    // UTILS
    // ==================================================
    function updateHeaderBadges() {
        const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        const wishCount = wishlist.length;

        els.cartBadges.forEach(badge => {
            badge.textContent = cartCount;
            if (cartCount === 0) badge.classList.add('d-none');
            else badge.classList.remove('d-none');
        });

        els.wishlistBadges.forEach(badge => {
            badge.textContent = wishCount;
            if (wishCount === 0) badge.classList.add('d-none');
            else badge.classList.remove('d-none');
        });
    }

    function showToast(message) {
        const toastEl = document.getElementById('cartToast');
        const msgEl = document.getElementById('cartToastMessage');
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

fs.writeFileSync('assets/js/cart.js', jsContent);
console.log("cart.js generated.");
