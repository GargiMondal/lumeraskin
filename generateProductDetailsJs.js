const fs = require('fs');

const jsContent = `
document.addEventListener('DOMContentLoaded', () => {
    // Check if we are on the product details page
    const productContentContainer = document.getElementById('productContentContainer');
    if (!productContentContainer) return;

    // ==================================================
    // STATE
    // ==================================================
    let currentProduct = null;
    let currentQuantity = 1;
    let activeReviewFilter = 'all';
    
    let cart = JSON.parse(localStorage.getItem('lumera_cart')) || [];
    let wishlist = JSON.parse(localStorage.getItem('lumera_wishlist')) || [];
    let recentlyViewed = JSON.parse(localStorage.getItem('lumera_recently_viewed')) || [];

    // ==================================================
    // INIT & LOAD
    // ==================================================
    function init() {
        const urlParams = new URLSearchParams(window.location.search);
        const productId = urlParams.get('id');

        if (!productId) {
            showErrorState();
            return;
        }

        currentProduct = products.find(p => p.id === productId);

        if (!currentProduct) {
            showErrorState();
            return;
        }

        saveRecentlyViewed(productId);
        
        renderProductDetails();
        renderGallery();
        renderTabs();
        renderReviews();
        renderRelatedProducts();
        renderRecentlyViewed();
        updateHeaderBadges();
        bindEvents();
        
        feather.replace();
    }

    function showErrorState() {
        document.getElementById('productContentContainer').classList.add('d-none');
        document.getElementById('productBreadcrumb').closest('.container-fluid').classList.add('d-none');
        document.querySelector('.product-tabs-section').classList.add('d-none');
        document.getElementById('reviewsSection').classList.add('d-none');
        document.getElementById('errorState').classList.remove('d-none');
        
        updateHeaderBadges(); // Still update badges in header if on error state
    }

    // ==================================================
    // RENDER MAIN INFO
    // ==================================================
    function renderProductDetails() {
        // Breadcrumb
        document.getElementById('bcCategory').textContent = currentProduct.category;
        document.getElementById('bcCategory').href = \`shop.html?category=\${encodeURIComponent(currentProduct.category)}\`;
        document.getElementById('bcProduct').textContent = currentProduct.name;

        // Info
        document.getElementById('pdCategory').textContent = currentProduct.category;
        document.getElementById('pdTitle').textContent = currentProduct.name;
        document.getElementById('pdShortDesc').textContent = currentProduct.description; // Using full description for shortDesc area as requested by layout
        
        // Price
        document.getElementById('pdPrice').textContent = \`$\${currentProduct.price.toFixed(2)}\`;
        const origPriceEl = document.getElementById('pdOriginalPrice');
        if (currentProduct.isSale && currentProduct.originalPrice) {
            origPriceEl.textContent = \`$\${currentProduct.originalPrice.toFixed(2)}\`;
            origPriceEl.classList.remove('d-none');
        } else {
            origPriceEl.classList.add('d-none');
        }

        // Rating
        document.getElementById('pdRating').innerHTML = generateStars(currentProduct.rating);
        document.getElementById('pdReviewCount').textContent = \`(\${currentProduct.reviewCount} reviews)\`;

        // Meta (Ingredients, Concerns, Types)
        document.getElementById('pdIngredients').textContent = currentProduct.ingredients ? currentProduct.ingredients.join(', ') : 'N/A';
        document.getElementById('pdConcerns').textContent = currentProduct.skinConcerns ? currentProduct.skinConcerns.join(', ') : 'N/A';
        document.getElementById('pdSkinTypes').textContent = currentProduct.skinTypes ? currentProduct.skinTypes.join(', ') : 'N/A';

        // Badges
        const badgesContainer = document.getElementById('productBadges');
        badgesContainer.innerHTML = '';
        if (currentProduct.isSale) badgesContainer.innerHTML += \`<span class="badge bg-danger position-absolute z-2 text-uppercase tracking-wider" style="top: 20px; left: 20px;">Sale</span>\`;
        if (currentProduct.isNew) badgesContainer.innerHTML += \`<span class="badge bg-dark position-absolute z-2 text-uppercase tracking-wider" style="top: 20px; left: 20px; \${currentProduct.isSale ? 'margin-top: 30px;' : ''}">New</span>\`;
        if (currentProduct.isBestSeller) badgesContainer.innerHTML += \`<span class="badge bg-warning text-dark position-absolute z-2 text-uppercase tracking-wider" style="top: 20px; left: 20px; \${currentProduct.isSale || currentProduct.isNew ? 'margin-top: 60px;' : ''}">Best Seller</span>\`;

        // Stock Status
        const stockStatus = document.getElementById('pdStockStatus');
        if (currentProduct.stock <= 0) {
            stockStatus.innerHTML = \`<i data-feather="x-circle" class="me-1" style="width: 14px; height: 14px;"></i> Out of Stock\`;
            stockStatus.className = 'small text-danger fw-bold d-flex align-items-center justify-content-center';
            document.getElementById('pdAddToCart').disabled = true;
            document.getElementById('pdBuyNow').disabled = true;
        }

        // Free From Tags
        const freeFromContainer = document.getElementById('pdFreeFrom');
        freeFromContainer.innerHTML = '';
        if (currentProduct.freeFrom && currentProduct.freeFrom.length > 0) {
            currentProduct.freeFrom.forEach(tag => {
                freeFromContainer.innerHTML += \`<span class="badge bg-light text-dark border fw-normal px-3 py-2 rounded-pill"><i data-feather="check" style="width: 12px; height: 12px; color: var(--primary-color);" class="me-1"></i>\${tag}</span>\`;
            });
        }

        // Wishlist Init
        if (wishlist.includes(currentProduct.id)) {
            const wBtn = document.getElementById('pdWishlistBtn');
            wBtn.classList.add('active', 'border-danger');
            wBtn.querySelector('i').style.fill = 'var(--bs-danger)';
            wBtn.querySelector('i').style.color = 'var(--bs-danger)';
        }
    }

    // ==================================================
    // GALLERY
    // ==================================================
    function renderGallery() {
        const mainImage = document.getElementById('mainImage');
        const thumbContainer = document.getElementById('thumbnailContainer');
        
        if (currentProduct.images && currentProduct.images.length > 0) {
            mainImage.src = currentProduct.images[0];
            
            thumbContainer.innerHTML = '';
            currentProduct.images.forEach((img, idx) => {
                const thumb = document.createElement('div');
                thumb.className = \`thumbnail-item border rounded-3 overflow-hidden bg-light \${idx === 0 ? 'border-dark' : 'border-light'}\`;
                thumb.style.width = '80px';
                thumb.style.height = '80px';
                thumb.style.cursor = 'pointer';
                thumb.style.flexShrink = '0';
                
                thumb.innerHTML = \`<img src="\${img}" class="w-100 h-100 object-fit-contain p-2" alt="Thumbnail \${idx+1}">\`;
                
                thumb.addEventListener('click', () => {
                    mainImage.src = img;
                    // Update active state
                    document.querySelectorAll('.thumbnail-item').forEach(el => {
                        el.classList.remove('border-dark');
                        el.classList.add('border-light');
                    });
                    thumb.classList.remove('border-light');
                    thumb.classList.add('border-dark');
                });
                
                thumbContainer.appendChild(thumb);
            });
        }

        // Desktop Zoom Effect
        const wrapper = document.getElementById('mainImageWrapper');
        if (window.innerWidth > 991) {
            wrapper.addEventListener('mousemove', (e) => {
                const { left, top, width, height } = wrapper.getBoundingClientRect();
                const x = (e.clientX - left) / width;
                const y = (e.clientY - top) / height;
                
                mainImage.style.transformOrigin = \`\${x * 100}% \${y * 100}%\`;
                mainImage.style.transform = 'scale(1.8)';
            });

            wrapper.addEventListener('mouseleave', () => {
                mainImage.style.transformOrigin = 'center center';
                mainImage.style.transform = 'scale(1)';
            });
        }
    }

    // ==================================================
    // TABS
    // ==================================================
    function renderTabs() {
        document.getElementById('tabDescText').textContent = currentProduct.description || 'No description available.';
        document.getElementById('tabIngredientsText').textContent = currentProduct.ingredients ? currentProduct.ingredients.join(', ') : 'N/A';
        document.getElementById('tabHowText').textContent = currentProduct.howToUse || 'No usage instructions provided.';
        document.getElementById('tabShippingText').textContent = currentProduct.shippingReturns || 'No shipping information provided.';
        
        const benefitsList = document.getElementById('tabBenefitsList');
        benefitsList.innerHTML = '';
        if (currentProduct.benefits && currentProduct.benefits.length > 0) {
            currentProduct.benefits.forEach(b => {
                benefitsList.innerHTML += \`<li class="mb-2">\${b}</li>\`;
            });
        } else {
            benefitsList.innerHTML = '<li>No specific benefits listed.</li>';
        }
    }

    // ==================================================
    // REVIEWS
    // ==================================================
    function renderReviews() {
        // Render Summary
        document.getElementById('revAvgRating').textContent = currentProduct.rating.toFixed(1);
        document.getElementById('revAvgStars').innerHTML = generateStars(currentProduct.rating);
        document.getElementById('revTotalCount').textContent = \`Based on \${currentProduct.reviewCount} reviews\`;

        // Render Breakdown
        const breakdownContainer = document.getElementById('ratingBreakdown');
        breakdownContainer.innerHTML = '';
        
        // Mock distribution based on average
        const distribution = [
            { stars: 5, pct: currentProduct.rating >= 4.5 ? 80 : 40 },
            { stars: 4, pct: currentProduct.rating >= 4.0 && currentProduct.rating < 4.5 ? 50 : 15 },
            { stars: 3, pct: 5 },
            { stars: 2, pct: 0 },
            { stars: 1, pct: 0 }
        ];

        distribution.forEach(d => {
            breakdownContainer.innerHTML += \`
                <div class="d-flex align-items-center mb-2">
                    <span class="text-muted small me-2" style="width: 50px;">\${d.stars} Stars</span>
                    <div class="progress flex-grow-1" style="height: 8px; border-radius: 4px; background-color: #eee;">
                        <div class="progress-bar" role="progressbar" style="width: \${d.pct}%; background-color: var(--primary-color);" aria-valuenow="\${d.pct}" aria-valuemin="0" aria-valuemax="100"></div>
                    </div>
                    <span class="text-muted small ms-2" style="width: 30px;">\${d.pct}%</span>
                </div>
            \`;
        });

        // Render List
        updateReviewList();

        // Bind Filter
        const filterSelect = document.getElementById('reviewFilterSelect');
        filterSelect.addEventListener('change', (e) => {
            activeReviewFilter = e.target.value;
            updateReviewList();
        });
    }

    function updateReviewList() {
        const listContainer = document.getElementById('reviewListContainer');
        const noMsg = document.getElementById('noReviewsMsg');
        
        listContainer.innerHTML = '';
        
        let reviews = currentProduct.reviewsList || [];
        
        if (activeReviewFilter !== 'all') {
            const filterVal = parseInt(activeReviewFilter);
            reviews = reviews.filter(r => Math.floor(r.rating) === filterVal);
        }

        if (reviews.length === 0) {
            listContainer.classList.add('d-none');
            noMsg.classList.remove('d-none');
            return;
        }

        listContainer.classList.remove('d-none');
        noMsg.classList.add('d-none');

        reviews.forEach(r => {
            listContainer.innerHTML += \`
                <div class="review-card p-4 border rounded-4 bg-white">
                    <div class="d-flex justify-content-between align-items-start mb-3">
                        <div>
                            <h6 class="fw-bold mb-1">\${r.name}</h6>
                            <span class="small text-muted">\${r.date}</span>
                        </div>
                        <div class="star-rating" style="color: var(--primary-color);">
                            \${generateStars(r.rating)}
                        </div>
                    </div>
                    <p class="mb-0 text-muted" style="line-height: 1.6;">"\${r.text}"</p>
                </div>
            \`;
        });
        
        feather.replace();
    }

    // ==================================================
    // RELATED & RECENTLY VIEWED
    // ==================================================
    function renderRelatedProducts() {
        const grid = document.getElementById('relatedProductsGrid');
        grid.innerHTML = '';

        // Find products in same category or sharing a skin concern, excluding current
        let related = products.filter(p => 
            p.id !== currentProduct.id && 
            (p.category === currentProduct.category || p.skinConcerns.some(c => currentProduct.skinConcerns?.includes(c)))
        );

        // Limit to 4 and shuffle (or just slice)
        related = related.slice(0, 4);

        if (related.length === 0) {
            document.querySelector('.related-products').style.display = 'none';
            return;
        }

        related.forEach(p => {
            grid.innerHTML += createMiniProductCard(p);
        });
    }

    function saveRecentlyViewed(id) {
        // Remove if exists
        recentlyViewed = recentlyViewed.filter(v => v !== id);
        // Add to front
        recentlyViewed.unshift(id);
        // Limit to 6
        if (recentlyViewed.length > 6) recentlyViewed.pop();
        
        localStorage.setItem('lumera_recently_viewed', JSON.stringify(recentlyViewed));
    }

    function renderRecentlyViewed() {
        const section = document.getElementById('recentlyViewedSection');
        const grid = document.getElementById('recentlyViewedGrid');
        
        const viewsExcludingCurrent = recentlyViewed.filter(id => id !== currentProduct?.id);
        
        if (viewsExcludingCurrent.length === 0) {
            section.style.display = 'none';
            return;
        }

        section.style.display = 'block';
        grid.innerHTML = '';

        viewsExcludingCurrent.forEach(id => {
            const p = products.find(prod => prod.id === id);
            if (p) grid.innerHTML += createMiniProductCard(p, true);
        });
    }

    function createMiniProductCard(p, smaller = false) {
        return \`
        <div class="col">
            <a href="product-details.html?id=\${p.id}" class="text-decoration-none">
                <div class="card h-100 border-0 text-center transition-all hover-transform">
                    <div class="bg-light rounded-4 p-3 mb-3 d-flex align-items-center justify-content-center" style="aspect-ratio: 1; overflow: hidden;">
                        <img src="\${p.images[0]}" class="img-fluid object-fit-contain mix-blend-multiply" style="transition: transform 0.3s ease;" onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'">
                    </div>
                    <span class="text-uppercase tracking-wider small fw-bold d-block mb-1" style="color: var(--primary-color); font-size: 0.65rem;">\${p.category}</span>
                    <h6 class="font-playfair text-dark mb-1 \${smaller ? 'small' : ''}">\${p.name}</h6>
                    <span class="text-dark fw-bold \${smaller ? 'small' : ''}">$\${p.price.toFixed(2)}</span>
                </div>
            </a>
        </div>
        \`;
    }

    // ==================================================
    // EVENTS & CART LOGIC
    // ==================================================
    function bindEvents() {
        // Quantity
        document.getElementById('pdQtyMinus').addEventListener('click', () => {
            if (currentQuantity > 1) {
                currentQuantity--;
                document.getElementById('pdQuantity').value = currentQuantity;
            }
        });
        document.getElementById('pdQtyPlus').addEventListener('click', () => {
            if (currentQuantity < currentProduct.stock && currentQuantity < 10) {
                currentQuantity++;
                document.getElementById('pdQuantity').value = currentQuantity;
            }
        });

        // Add to Cart
        const addToCartBtn = document.getElementById('pdAddToCart');
        addToCartBtn.addEventListener('click', () => {
            addToCart(currentProduct.id, currentQuantity);
            
            // Temporary button state
            const origText = addToCartBtn.textContent;
            addToCartBtn.innerHTML = '<i data-feather="check"></i> Added to Cart';
            addToCartBtn.classList.remove('btn-outline-dark');
            addToCartBtn.classList.add('btn-success', 'text-white', 'border-success');
            feather.replace();
            
            setTimeout(() => {
                addToCartBtn.textContent = origText;
                addToCartBtn.classList.add('btn-outline-dark');
                addToCartBtn.classList.remove('btn-success', 'text-white', 'border-success');
            }, 2000);
        });

        // Buy Now
        document.getElementById('pdBuyNow').addEventListener('click', () => {
            addToCart(currentProduct.id, currentQuantity);
            // Redirect to checkout (mocked)
            window.location.href = 'checkout.html';
        });

        // Wishlist
        const wBtn = document.getElementById('pdWishlistBtn');
        wBtn.addEventListener('click', () => {
            toggleWishlist(currentProduct.id, wBtn);
        });
        
        // Tab styling toggles
        const tabs = document.querySelectorAll('.custom-tab');
        tabs.forEach(t => {
            t.addEventListener('shown.bs.tab', (event) => {
                tabs.forEach(tab => {
                    tab.classList.remove('text-dark', 'active-tab');
                    tab.classList.add('text-muted');
                });
                event.target.classList.remove('text-muted');
                event.target.classList.add('text-dark', 'active-tab');
            });
        });
    }

    function addToCart(id, qty) {
        const existing = cart.find(item => item.id === id);
        if (existing) {
            existing.quantity += qty;
        } else {
            cart.push({ id: id, quantity: qty });
        }
        localStorage.setItem('lumera_cart', JSON.stringify(cart));
        updateHeaderBadges();
        showToast(\`Added \${qty}x \${currentProduct.name} to cart.\`);
    }

    function toggleWishlist(id, btnElement) {
        const index = wishlist.indexOf(id);

        if (index > -1) {
            wishlist.splice(index, 1);
            showToast(\`Removed \${currentProduct.name} from wishlist.\`);
            btnElement.classList.remove('active', 'border-danger');
            btnElement.querySelector('i').style.fill = 'none';
            btnElement.querySelector('i').style.color = 'currentColor';
        } else {
            wishlist.push(id);
            showToast(\`Added \${currentProduct.name} to wishlist.\`);
            btnElement.classList.add('active', 'border-danger');
            btnElement.querySelector('i').style.fill = 'var(--bs-danger)';
            btnElement.querySelector('i').style.color = 'var(--bs-danger)';
        }
        localStorage.setItem('lumera_wishlist', JSON.stringify(wishlist));
        updateHeaderBadges();
    }

    function updateHeaderBadges() {
        const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        const wishCount = wishlist.length;

        document.querySelectorAll('.cart-badge').forEach(badge => {
            badge.textContent = cartCount;
            if (cartCount === 0) badge.classList.add('d-none');
            else badge.classList.remove('d-none');
        });

        document.querySelectorAll('.wishlist-badge').forEach(badge => {
            badge.textContent = wishCount;
            if (wishCount === 0) badge.classList.add('d-none');
            else badge.classList.remove('d-none');
        });
    }

    function showToast(message) {
        const toastEl = document.getElementById('pdToast');
        const msgEl = document.getElementById('pdToastMessage');
        if (toastEl && msgEl) {
            msgEl.textContent = message;
            const toast = new bootstrap.Toast(toastEl, { delay: 3000 });
            toast.show();
        }
    }

    // Helpers
    function generateStars(rating) {
        let starsHTML = '';
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        
        for (let i = 0; i < 5; i++) {
            if (i < fullStars) {
                starsHTML += \`<i data-feather="star" style="width: 16px; height: 16px; fill: currentColor;"></i>\`;
            } else if (i === fullStars && hasHalfStar) {
                starsHTML += \`<i data-feather="star" style="width: 16px; height: 16px; fill: currentColor;"></i>\`;
            } else {
                starsHTML += \`<i data-feather="star" style="width: 16px; height: 16px; fill: none;"></i>\`;
            }
        }
        return starsHTML;
    }

    // Run
    init();
});
`;

fs.writeFileSync('assets/js/product-details.js', jsContent);
console.log("product-details.js logic generated.");
