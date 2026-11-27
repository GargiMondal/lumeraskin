document.addEventListener('DOMContentLoaded', () => {
    // Check if we are on the shop page by looking for the grid
    const productGrid = document.getElementById('productGrid');
    if (!productGrid) return; // Exit if not on shop page

    // ==================================================
    // STATE MANAGEMENT
    // ==================================================
    const state = {
        products: products, // from products.js
        filteredProducts: [...products],
        currentPage: 1,
        itemsPerPage: 12,
        searchQuery: '',
        sortBy: 'featured',
        filters: {
            category: 'All Products',
            price: 200,
            concerns: [],
            types: [],
            ingredients: [],
            rating: 'all'
        },
        cart: JSON.parse(localStorage.getItem('lumera_cart')) || [],
        wishlist: JSON.parse(localStorage.getItem('lumera_wishlist')) || []
    };

    // ==================================================
    // DOM ELEMENTS
    // ==================================================
    const els = {
        grid: productGrid,
        pagination: document.getElementById('paginationContainer'),
        paginationWrapper: document.getElementById('paginationWrapper'),
        emptyState: document.getElementById('emptyState'),
        
        // Top Bar
        searchInput: document.getElementById('productSearch'),
        sortSelect: document.getElementById('sortSelect'),
        
        // Filters
        categoryLinks: document.querySelectorAll('.category-list .filter-link'),
        priceRange: document.getElementById('priceRange'),
        priceDisplay: document.getElementById('priceDisplay'),
        concernChecks: document.querySelectorAll('.concern-checkboxes .form-check-input'),
        typeChecks: document.querySelectorAll('.type-checkboxes .form-check-input'),
        ingredientChecks: document.querySelectorAll('.ingredient-checkboxes .form-check-input'),
        ratingRadios: document.querySelectorAll('.rating-radios .form-check-input'),
        clearBtn: document.querySelectorAll('.clear-filters-btn, #clearFiltersBtn'),

        // Badges
        cartBadges: document.querySelectorAll('.cart-badge'),
        wishlistBadges: document.querySelectorAll('.wishlist-badge'),

        // Mobile specific
        mobileFiltersContainer: document.getElementById('mobileFiltersContainer'),
        desktopFiltersContainer: document.getElementById('desktopFiltersContainer')
    };

    // ==================================================
    // INITIALIZATION
    // ==================================================
    function init() {
        syncMobileFilters();
        updateHeaderBadges();
        bindEvents();
        applyFiltersAndRender();
    }

    function syncMobileFilters() {
        if (els.mobileFiltersContainer && els.desktopFiltersContainer) {
            // Clone desktop filters to mobile offcanvas
            els.mobileFiltersContainer.innerHTML = els.desktopFiltersContainer.innerHTML;
            
            // Re-select all filter elements to include the cloned ones for mobile
            els.categoryLinks = document.querySelectorAll('.category-list .filter-link');
            els.priceRange = document.querySelectorAll('#priceRange'); // might be multiple now
            els.priceDisplay = document.querySelectorAll('#priceDisplay');
            els.concernChecks = document.querySelectorAll('.concern-checkboxes .form-check-input');
            els.typeChecks = document.querySelectorAll('.type-checkboxes .form-check-input');
            els.ingredientChecks = document.querySelectorAll('.ingredient-checkboxes .form-check-input');
            els.ratingRadios = document.querySelectorAll('.rating-radios .form-check-input');
            els.clearBtn = document.querySelectorAll('.clear-filters-btn, #clearFiltersBtn');
        }
    }

    // ==================================================
    // EVENT BINDING
    // ==================================================
    function bindEvents() {
        // Search
        if (els.searchInput) {
            els.searchInput.addEventListener('input', (e) => {
                state.searchQuery = e.target.value.toLowerCase();
                state.currentPage = 1;
                applyFiltersAndRender();
            });
        }

        // Sort
        if (els.sortSelect) {
            els.sortSelect.addEventListener('change', (e) => {
                state.sortBy = e.target.value;
                state.currentPage = 1;
                applyFiltersAndRender();
            });
        }

        // Categories
        els.categoryLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                // Remove active class from all
                els.categoryLinks.forEach(l => {
                    l.classList.remove('active', 'fw-bold', 'text-dark');
                    l.classList.add('text-muted');
                });
                // Add to clicked (on both mobile and desktop clones)
                const cat = e.currentTarget.getAttribute('data-category');
                document.querySelectorAll(`[data-category="${cat}"]`).forEach(el => {
                    el.classList.add('active', 'fw-bold', 'text-dark');
                    el.classList.remove('text-muted');
                });
                
                state.filters.category = cat;
                state.currentPage = 1;
                applyFiltersAndRender();
            });
        });

        // Price Range (handle multiple if cloned)
        els.priceRange.forEach(range => {
            range.addEventListener('input', (e) => {
                const val = e.target.value;
                els.priceDisplay.forEach(d => d.textContent = `$${val}`);
                // sync other ranges
                els.priceRange.forEach(r => r.value = val);
                
                state.filters.price = parseInt(val);
                state.currentPage = 1;
                applyFiltersAndRender();
            });
        });

        // Checkboxes (Concerns, Types, Ingredients)
        const bindCheckboxGroup = (nodes, stateKey) => {
            nodes.forEach(chk => {
                chk.addEventListener('change', (e) => {
                    const val = e.target.value;
                    // sync clones
                    nodes.forEach(n => { if(n.value === val) n.checked = e.target.checked; });

                    if (e.target.checked) {
                        if (!state.filters[stateKey].includes(val)) state.filters[stateKey].push(val);
                    } else {
                        state.filters[stateKey] = state.filters[stateKey].filter(v => v !== val);
                    }
                    state.currentPage = 1;
                    applyFiltersAndRender();
                });
            });
        };

        bindCheckboxGroup(els.concernChecks, 'concerns');
        bindCheckboxGroup(els.typeChecks, 'types');
        bindCheckboxGroup(els.ingredientChecks, 'ingredients');

        // Rating Radios
        els.ratingRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                const val = e.target.value;
                els.ratingRadios.forEach(r => { if(r.value === val) r.checked = true; });
                state.filters.rating = val;
                state.currentPage = 1;
                applyFiltersAndRender();
            });
        });

        // Clear Filters
        els.clearBtn.forEach(btn => {
            btn.addEventListener('click', () => {
                clearAllFilters();
            });
        });

        // Grid Click Delegation (Cart, Wishlist, QuickView)
        els.grid.addEventListener('click', (e) => {
            const btn = e.target.closest('button, a');
            if (!btn) return;

            const id = btn.getAttribute('data-id');
            if (!id) return;

            if (btn.classList.contains('add-to-cart-btn')) {
                addToCart(id);
            } else if (btn.classList.contains('wishlist-btn')) {
                toggleWishlist(id, btn);
            } else if (btn.classList.contains('quick-view-btn')) {
                e.preventDefault();
                openQuickView(id);
            }
        });
    }

    function clearAllFilters() {
        state.filters = {
            category: 'All Products',
            price: 200,
            concerns: [],
            types: [],
            ingredients: [],
            rating: 'all'
        };
        state.searchQuery = '';
        state.currentPage = 1;

        if (els.searchInput) els.searchInput.value = '';
        
        els.categoryLinks.forEach(l => {
            l.classList.remove('active', 'fw-bold', 'text-dark');
            l.classList.add('text-muted');
            if (l.getAttribute('data-category') === 'All Products') {
                l.classList.add('active', 'fw-bold', 'text-dark');
                l.classList.remove('text-muted');
            }
        });

        els.priceRange.forEach(r => r.value = 200);
        els.priceDisplay.forEach(d => d.textContent = `$200`);

        const uncheckAll = (nodes) => nodes.forEach(n => n.checked = false);
        uncheckAll(els.concernChecks);
        uncheckAll(els.typeChecks);
        uncheckAll(els.ingredientChecks);

        els.ratingRadios.forEach(r => {
            if (r.value === 'all') r.checked = true;
        });

        applyFiltersAndRender();
    }

    // ==================================================
    // CORE LOGIC: FILTER, SORT, RENDER
    // ==================================================
    function applyFiltersAndRender() {
        let filtered = [...state.products];

        // 1. Search
        if (state.searchQuery) {
            filtered = filtered.filter(p => 
                p.name.toLowerCase().includes(state.searchQuery) ||
                p.description.toLowerCase().includes(state.searchQuery) ||
                p.ingredients.some(i => i.toLowerCase().includes(state.searchQuery)) ||
                p.skinConcerns.some(c => c.toLowerCase().includes(state.searchQuery))
            );
        }

        // 2. Category
        if (state.filters.category !== 'All Products') {
            filtered = filtered.filter(p => p.category === state.filters.category);
        }

        // 3. Price
        filtered = filtered.filter(p => p.price <= state.filters.price);

        // 4. Skin Concerns
        if (state.filters.concerns.length > 0) {
            filtered = filtered.filter(p => state.filters.concerns.some(c => p.skinConcerns.includes(c)));
        }

        // 5. Skin Types
        if (state.filters.types.length > 0) {
            filtered = filtered.filter(p => state.filters.types.some(t => p.skinTypes.includes(t)));
        }

        // 6. Ingredients
        if (state.filters.ingredients.length > 0) {
            filtered = filtered.filter(p => state.filters.ingredients.some(i => p.ingredients.includes(i)));
        }

        // 7. Rating
        if (state.filters.rating !== 'all') {
            const minRating = parseInt(state.filters.rating);
            filtered = filtered.filter(p => p.rating >= minRating);
        }

        // 8. Sorting
        switch (state.sortBy) {
            case 'price-low':
                filtered.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                filtered.sort((a, b) => b.price - a.price);
                break;
            case 'rating':
                filtered.sort((a, b) => b.rating - a.rating);
                break;
            case 'name-asc':
                filtered.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'name-desc':
                filtered.sort((a, b) => b.name.localeCompare(a.name));
                break;
            case 'newest':
                filtered.sort((a, b) => (a.isNew === b.isNew) ? 0 : a.isNew ? -1 : 1);
                break;
            case 'best-selling':
                filtered.sort((a, b) => (a.isBestSeller === b.isBestSeller) ? 0 : a.isBestSeller ? -1 : 1);
                break;
            default:
                // 'featured' - just keep default order
                break;
        }

        state.filteredProducts = filtered;
        renderPagination();
        renderGrid();
    }

    function renderGrid() {
        els.grid.innerHTML = '';
        
        if (state.filteredProducts.length === 0) {
            els.grid.classList.add('d-none');
            els.paginationWrapper.classList.add('d-none');
            els.emptyState.classList.remove('d-none');
            return;
        }

        els.grid.classList.remove('d-none');
        els.paginationWrapper.classList.remove('d-none');
        els.emptyState.classList.add('d-none');

        const startIndex = (state.currentPage - 1) * state.itemsPerPage;
        const paginatedItems = state.filteredProducts.slice(startIndex, startIndex + state.itemsPerPage);

        paginatedItems.forEach(product => {
            const isWishlisted = state.wishlist.includes(product.id);
            const badgeHTML = getProductBadge(product);
            
            const cardHTML = `
            <div class="col product-item">
                <div class="card h-100 product-card border-0 rounded-4 overflow-hidden position-relative">
                    
                    ${badgeHTML}

                    <!-- Wishlist Button -->
                    <button class="btn btn-light rounded-circle position-absolute z-2 shadow-sm wishlist-btn ${isWishlisted ? 'active text-danger' : 'text-muted'}" data-id="${product.id}" style="top: 15px; right: 15px; width: 40px; height: 40px; opacity: 0.9; transition: all 0.3s ease;">
                        <i data-feather="heart" style="width: 18px; height: 18px; fill: ${isWishlisted ? 'currentColor' : 'none'};"></i>
                    </button>

                    <!-- Image Wrapper -->
                    <div class="product-img-wrapper position-relative overflow-hidden bg-light" style="padding-top: 100%;">
                        <img src="${product.images[0]}" class="position-absolute top-0 start-0 w-100 h-100 object-fit-contain p-4 product-img-main" alt="${product.name}" style="transition: opacity 0.4s ease;">
                        
                        <!-- Hover Overlay with Actions -->
                        <div class="product-actions-overlay position-absolute top-0 start-0 w-100 h-100 d-flex flex-column justify-content-end p-3" style="background: rgba(255,255,255,0.4); opacity: 0; transition: all 0.3s ease;">
                            <button class="btn btn-primary btn-luxury w-100 mb-2 rounded-pill tracking-wider small fw-bold add-to-cart-btn" data-id="${product.id}">Add to Cart</button>
                            <a href="#" class="btn btn-outline-dark bg-white w-100 rounded-pill tracking-wider small fw-bold quick-view-btn" data-id="${product.id}">Quick View</a>
                        </div>
                    </div>

                    <!-- Card Body -->
                    <div class="card-body p-4 text-center d-flex flex-column">
                        <span class="category-text text-uppercase tracking-wider small mb-2 d-block" style="color: var(--primary-color); font-size: 0.75rem; font-weight: 600;">${product.category}</span>
                        <h5 class="card-title font-playfair mb-2" style="font-size: 1.1rem; line-height: 1.4;">${product.name}</h5>
                        
                        <div class="d-flex justify-content-center align-items-center mb-3">
                            <div class="star-rating d-flex me-2" style="color: var(--primary-color);">
                                ${generateStars(product.rating)}
                            </div>
                            <span class="text-muted small">(${product.reviewCount})</span>
                        </div>

                        <div class="price-wrap mt-auto">
                            ${product.isSale && product.originalPrice ? `<span class="text-muted text-decoration-line-through me-2 small">$${product.originalPrice.toFixed(2)}</span>` : ''}
                            <span class="fw-bold" style="color: var(--text-color); font-size: 1.1rem;">$${product.price.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            </div>
            `;
            els.grid.insertAdjacentHTML('beforeend', cardHTML);
        });

        feather.replace(); // Re-initialize icons for new DOM elements
    }

    function getProductBadge(product) {
        if (product.isSale) return `<span class="badge bg-danger position-absolute z-2 text-uppercase tracking-wider" style="top: 15px; left: 15px;">Sale</span>`;
        if (product.isNew) return `<span class="badge bg-dark position-absolute z-2 text-uppercase tracking-wider" style="top: 15px; left: 15px;">New</span>`;
        if (product.isBestSeller) return `<span class="badge bg-warning text-dark position-absolute z-2 text-uppercase tracking-wider" style="top: 15px; left: 15px;">Best Seller</span>`;
        return '';
    }

    function generateStars(rating) {
        let starsHTML = '';
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        
        for (let i = 0; i < 5; i++) {
            if (i < fullStars) {
                starsHTML += `<i data-feather="star" style="width: 14px; height: 14px; fill: currentColor;"></i>`;
            } else if (i === fullStars && hasHalfStar) {
                // Feather doesn't have a half star, using full star for simplicity but visually we could use CSS half filled.
                starsHTML += `<i data-feather="star" style="width: 14px; height: 14px; fill: currentColor;"></i>`;
            } else {
                starsHTML += `<i data-feather="star" style="width: 14px; height: 14px; fill: none;"></i>`;
            }
        }
        return starsHTML;
    }

    // ==================================================
    // PAGINATION
    // ==================================================
    function renderPagination() {
        const totalPages = Math.ceil(state.filteredProducts.length / state.itemsPerPage);
        els.pagination.innerHTML = '';

        if (totalPages <= 1) {
            els.paginationWrapper.classList.add('d-none');
            return;
        }

        // Prev Button
        const prevLi = document.createElement('li');
        prevLi.className = `page-item ${state.currentPage === 1 ? 'disabled' : ''}`;
        prevLi.innerHTML = `<a class="page-link shadow-none border-0 text-dark" href="#" tabindex="-1" aria-disabled="true"><i data-feather="chevron-left" style="width: 18px; height: 18px;"></i></a>`;
        prevLi.addEventListener('click', (e) => {
            e.preventDefault();
            if (state.currentPage > 1) {
                state.currentPage--;
                renderGrid();
                renderPagination();
                window.scrollTo({ top: 200, behavior: 'smooth' });
            }
        });
        els.pagination.appendChild(prevLi);

        // Page Numbers
        for (let i = 1; i <= totalPages; i++) {
            const pageLi = document.createElement('li');
            pageLi.className = `page-item ${state.currentPage === i ? 'active' : ''}`;
            
            // Custom styling for active state to match theme
            const linkClass = state.currentPage === i 
                ? 'page-link shadow-none border-0 text-white fw-bold rounded-circle mx-1 d-flex justify-content-center align-items-center' 
                : 'page-link shadow-none border-0 text-dark mx-1 d-flex justify-content-center align-items-center';
            
            const bgColor = state.currentPage === i ? 'background-color: var(--primary-color); width: 36px; height: 36px;' : 'width: 36px; height: 36px;';

            pageLi.innerHTML = `<a class="${linkClass}" href="#" style="${bgColor}">${i}</a>`;
            pageLi.addEventListener('click', (e) => {
                e.preventDefault();
                state.currentPage = i;
                renderGrid();
                renderPagination();
                window.scrollTo({ top: 200, behavior: 'smooth' });
            });
            els.pagination.appendChild(pageLi);
        }

        // Next Button
        const nextLi = document.createElement('li');
        nextLi.className = `page-item ${state.currentPage === totalPages ? 'disabled' : ''}`;
        nextLi.innerHTML = `<a class="page-link shadow-none border-0 text-dark" href="#"><i data-feather="chevron-right" style="width: 18px; height: 18px;"></i></a>`;
        nextLi.addEventListener('click', (e) => {
            e.preventDefault();
            if (state.currentPage < totalPages) {
                state.currentPage++;
                renderGrid();
                renderPagination();
                window.scrollTo({ top: 200, behavior: 'smooth' });
            }
        });
        els.pagination.appendChild(nextLi);
        
        feather.replace();
    }

    // ==================================================
    // CART & WISHLIST LOGIC
    // ==================================================
    function addToCart(id, qty = 1) {
        const existing = state.cart.find(item => item.id === id);
        if (existing) {
            existing.quantity += qty;
        } else {
            state.cart.push({ id: id, quantity: qty });
        }
        localStorage.setItem('lumera_cart', JSON.stringify(state.cart));
        updateHeaderBadges();
        
        const product = state.products.find(p => p.id === id);
        showToast(`Added ${qty}x ${product.name} to cart.`);
    }

    function toggleWishlist(id, btnElement) {
        const index = state.wishlist.indexOf(id);
        const product = state.products.find(p => p.id === id);

        if (index > -1) {
            state.wishlist.splice(index, 1);
            showToast(`Removed ${product.name} from wishlist.`);
            btnElement.classList.remove('active', 'text-danger');
            btnElement.classList.add('text-muted');
            btnElement.querySelector('i').style.fill = 'none';
        } else {
            state.wishlist.push(id);
            showToast(`Added ${product.name} to wishlist.`);
            btnElement.classList.add('active', 'text-danger');
            btnElement.classList.remove('text-muted');
            btnElement.querySelector('i').style.fill = 'currentColor';
        }
        localStorage.setItem('lumera_wishlist', JSON.stringify(state.wishlist));
        updateHeaderBadges();
    }

    function updateHeaderBadges() {
        const cartCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
        const wishCount = state.wishlist.length;

        els.cartBadges.forEach(badge => {
            badge.textContent = cartCount;
            if (cartCount === 0) badge.classList.add('d-none');
            else badge.classList.remove('d-none');
        });

        if (els.wishlistBadges) {
            els.wishlistBadges.forEach(badge => {
                badge.textContent = wishCount;
                if (wishCount === 0) badge.classList.add('d-none');
                else badge.classList.remove('d-none');
            });
        }
    }

    // ==================================================
    // TOAST NOTIFICATIONS
    // ==================================================
    function showToast(message) {
        const toastEl = document.getElementById('shopToast');
        const msgEl = document.getElementById('shopToastMessage');
        if (toastEl && msgEl) {
            msgEl.textContent = message;
            const toast = new bootstrap.Toast(toastEl, { delay: 3000 });
            toast.show();
        }
    }

    // ==================================================
    // QUICK VIEW MODAL
    // ==================================================
    let currentQuickViewId = null;
    const qvModalEl = document.getElementById('quickViewModal');
    let qvModal;
    
    if (qvModalEl) {
        qvModal = new bootstrap.Modal(qvModalEl);
        
        // Quantity selectors in Modal
        document.getElementById('qvQtyMinus').addEventListener('click', () => {
            const input = document.getElementById('qvQuantity');
            if (input.value > 1) input.value = parseInt(input.value) - 1;
        });
        document.getElementById('qvQtyPlus').addEventListener('click', () => {
            const input = document.getElementById('qvQuantity');
            if (input.value < 10) input.value = parseInt(input.value) + 1;
        });

        // Add to cart from Modal
        document.getElementById('qvAddToCart').addEventListener('click', () => {
            if (currentQuickViewId) {
                const qty = parseInt(document.getElementById('qvQuantity').value);
                addToCart(currentQuickViewId, qty);
                qvModal.hide();
            }
        });
    }

    function openQuickView(id) {
        const product = state.products.find(p => p.id === id);
        if (!product || !qvModal) return;

        currentQuickViewId = id;

        // Populate Modal Data
        document.getElementById('qvImage').src = product.images[0];
        document.getElementById('qvCategory').textContent = product.category;
        document.getElementById('qvTitle').textContent = product.name;
        document.getElementById('qvDescription').textContent = product.description;
        document.getElementById('qvPrice').textContent = `$${product.price.toFixed(2)}`;
        
        const origPriceEl = document.getElementById('qvOriginalPrice');
        const discountEl = document.getElementById('qvDiscount');
        if (product.isSale && product.originalPrice) {
            origPriceEl.textContent = `$${product.originalPrice.toFixed(2)}`;
            origPriceEl.classList.remove('d-none');
            discountEl.classList.remove('d-none');
        } else {
            origPriceEl.classList.add('d-none');
            discountEl.classList.add('d-none');
        }

        document.getElementById('qvRating').innerHTML = generateStars(product.rating);
        document.getElementById('qvReviewCount').textContent = `(${product.reviewCount} reviews)`;
        
        document.getElementById('qvIngredients').textContent = product.ingredients.join(', ');
        document.getElementById('qvConcerns').textContent = product.skinConcerns.join(', ');
        document.getElementById('qvSkinTypes').textContent = product.skinTypes.join(', ');
        
        document.getElementById('qvQuantity').value = 1;

        feather.replace();
        qvModal.show();
    }

    // Initialize!
    init();
});
