document.addEventListener('DOMContentLoaded', () => {
    // ==================================================
    // CART BADGE UPDATING
    // ==================================================
    const cartBadges = document.querySelectorAll('.cart-badge');
    
    function updateCartBadge() {
        let cart = JSON.parse(localStorage.getItem('lumera_cart')) || [];
        const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        
        cartBadges.forEach(badge => {
            badge.textContent = cartCount;
            if (cartCount === 0) badge.classList.add('d-none');
            else badge.classList.remove('d-none');
        });
    }

    // Call once to initialize
    updateCartBadge();

    // ==================================================
    // RENDER NEW ARRIVALS & BEST SELLERS
    // ==================================================
    const newArrivalsTrack = document.getElementById('newArrivalsTrack');
    if (newArrivalsTrack) {
        const newArrivals = products.filter(p => p.isNew).slice(0, 6);
        let html = '';
        newArrivals.forEach(product => {
            html += generateProductCardHTML(product, true);
        });
        newArrivalsTrack.innerHTML = html;
    }

    const bestSellersContainer = document.getElementById('bestSellersContainer');
    if (bestSellersContainer) {
        const bestSellers = products.filter(p => p.isBestSeller).slice(0, 4);
        let html = '';
        bestSellers.forEach(product => {
            html += `<div class="col">${generateProductCardHTML(product, false)}</div>`;
        });
        bestSellersContainer.innerHTML = html;
    }

    // ==================================================
    // ADD TO CART & WISHLIST LOGIC
    // ==================================================
    document.body.addEventListener('click', (e) => {
        // Add to Cart
        const addBtn = e.target.closest('.btn-add-cart');
        if (addBtn) {
            e.preventDefault();
            const card = addBtn.closest('.product-card');
            if (card) {
                const productId = card.dataset.id;
                const product = products.find(p => p.id === productId);
                if (product) {
                    let cart = JSON.parse(localStorage.getItem('lumera_cart')) || [];
                    const existing = cart.find(item => item.id === productId);
                    if (existing) {
                        existing.quantity += 1;
                    } else {
                        cart.push({
                            id: product.id,
                            name: product.name,
                            price: product.price,
                            image: product.images[0],
                            category: product.category,
                            quantity: 1
                        });
                    }
                    localStorage.setItem('lumera_cart', JSON.stringify(cart));
                    updateCartBadge();
                    
                    // Button Feedback
                    const originalText = addBtn.innerHTML;
                    addBtn.innerHTML = `<i data-feather="check" class="me-2" style="width: 16px; height: 16px;"></i> Added`;
                    if (window.feather) feather.replace();
                    setTimeout(() => {
                        addBtn.innerHTML = originalText;
                        if (window.feather) feather.replace();
                    }, 2000);
                }
            }
        }

        // Add to Wishlist
        const wishBtn = e.target.closest('.btn-wishlist');
        if (wishBtn) {
            e.preventDefault();
            const card = wishBtn.closest('.product-card');
            if (card) {
                const productId = card.dataset.id;
                let wishlist = JSON.parse(localStorage.getItem('lumera_wishlist')) || [];
                
                if (!wishlist.includes(productId)) {
                    wishlist.push(productId);
                    localStorage.setItem('lumera_wishlist', JSON.stringify(wishlist));
                    const icon = wishBtn.querySelector('i');
                    if(icon) icon.style.fill = 'currentColor';
                } else {
                    wishlist = wishlist.filter(id => id !== productId);
                    localStorage.setItem('lumera_wishlist', JSON.stringify(wishlist));
                    const icon = wishBtn.querySelector('i');
                    if(icon) icon.style.fill = 'none';
                }
            }
        }
    });

    // ==================================================
    // HTML GENERATOR
    // ==================================================
    function generateProductCardHTML(product, isCarouselItem) {
        let badgeHTML = '';
        if (product.isSale) badgeHTML = `<span class="badge bg-danger position-absolute z-2 text-uppercase tracking-wider" style="top: 15px; left: 15px;">Sale</span>`;
        else if (product.isNew) badgeHTML = `<span class="badge bg-dark position-absolute z-2 text-uppercase tracking-wider" style="top: 15px; left: 15px;">New</span>`;
        else if (product.isBestSeller) badgeHTML = `<span class="badge bg-warning text-dark position-absolute z-2 text-uppercase tracking-wider" style="top: 15px; left: 15px;">Best Seller</span>`;

        let wishlist = JSON.parse(localStorage.getItem('lumera_wishlist')) || [];
        const isWishlisted = wishlist.includes(product.id);
        const heartFill = isWishlisted ? 'currentColor' : 'none';

        const fullStars = Math.floor(product.rating);
        const hasHalfStar = product.rating % 1 !== 0;
        let starsHTML = '';
        for (let i = 0; i < 5; i++) {
            if (i < fullStars) starsHTML += `<i data-feather="star" style="width: 14px; height: 14px; fill: currentColor;"></i>`;
            else if (i === fullStars && hasHalfStar) starsHTML += `<i data-feather="star" style="width: 14px; height: 14px; fill: currentColor; opacity: 0.5;"></i>`;
            else starsHTML += `<i data-feather="star" style="width: 14px; height: 14px;"></i>`;
        }
        
        let priceHTML = `<span class="price-current fw-bold" style="color: var(--text-color);">$${product.price.toFixed(2)}</span>`;
        if (product.isSale && product.originalPrice) {
            priceHTML = `<span class="price-current fw-bold me-2" style="color: var(--text-color);">$${product.price.toFixed(2)}</span>
                         <span class="price-original text-muted text-decoration-line-through small">$${product.originalPrice.toFixed(2)}</span>`;
        }

        const cardContent = `
            <div class="product-card position-relative bg-white rounded overflow-hidden shadow-sm h-100" data-id="${product.id}">
                ${badgeHTML}
                <div class="product-img-wrapper position-relative overflow-hidden">
                    <img src="${product.images[0]}" class="img-fluid w-100 product-img object-fit-cover" alt="${product.name}" style="aspect-ratio: 3/4;">
                    <div class="product-actions-overlay position-absolute top-0 end-0 p-3 d-flex flex-column gap-2">
                        <button class="btn btn-light rounded-circle shadow-sm icon-btn d-flex align-items-center justify-content-center btn-wishlist border-0" data-bs-toggle="tooltip" title="Wishlist">
                            <i data-feather="heart" style="width: 18px; height: 18px; fill: ${heartFill};"></i>
                        </button>
                        <a href="product-details.html?id=${product.id}" class="btn btn-light rounded-circle shadow-sm icon-btn d-flex align-items-center justify-content-center" data-bs-toggle="tooltip" title="Quick View">
                            <i data-feather="eye" style="width: 18px; height: 18px;"></i>
                        </a>
                    </div>
                    <div class="add-to-cart-wrapper position-absolute bottom-0 start-0 w-100 p-3">
                        <button class="btn btn-dark w-100 rounded-pill text-uppercase tracking-wider btn-add-cart py-2" style="font-size: 0.8rem; font-weight: 600;">
                            <i data-feather="shopping-bag" class="me-2" style="width: 16px; height: 16px;"></i> Add to Cart
                        </button>
                    </div>
                </div>
                <div class="product-info p-4 text-center">
                    <div class="star-rating mb-2" style="color: #eab308;">
                        ${starsHTML}
                    </div>
                    <span class="product-category d-block mb-1 text-uppercase tracking-wider text-muted" style="font-size: 0.7rem;">${product.category}</span>
                    <h3 class="product-title font-playfair h6 mb-2">
                        <a href="product-details.html?id=${product.id}" class="text-decoration-none text-dark">${product.name}</a>
                    </h3>
                    <p class="product-short-desc small text-muted mb-3" style="font-size: 0.85rem;">${product.description}</p>
                    <div class="product-price">
                        ${priceHTML}
                    </div>
                </div>
            </div>
        `;
        
        if (isCarouselItem) {
            return `<div class="carousel-item-custom flex-shrink-0 px-2 pb-4 pt-1">${cardContent}</div>`;
        }
        return cardContent;
    }
    
    // Replace feather icons for newly rendered content
    setTimeout(() => {
        if (window.feather) feather.replace();
    }, 100);
});
