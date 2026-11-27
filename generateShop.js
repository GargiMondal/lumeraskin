const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const headerEnd = indexHtml.indexOf('<main class="main-content">');
const footerStart = indexHtml.indexOf('<!-- Footer Section -->');

if (headerEnd === -1 || footerStart === -1) {
    console.error("Could not find delimiters");
    process.exit(1);
}

const header = indexHtml.substring(0, headerEnd);
const footer = indexHtml.substring(footerStart);

const shopMain = `
<main class="shop-main-content">
    
    <!-- Page Header / Breadcrumb -->
    <section class="shop-page-header py-5 bg-light">
        <div class="container-fluid px-4 px-lg-5 text-center">
            <nav aria-label="breadcrumb">
                <ol class="breadcrumb justify-content-center small mb-3 text-uppercase tracking-wider">
                    <li class="breadcrumb-item"><a href="index.html" class="text-decoration-none text-muted">Home</a></li>
                    <li class="breadcrumb-item active" aria-current="page">Shop</li>
                </ol>
            </nav>
            <h1 class="font-playfair display-5 mb-3">Shop All Skincare</h1>
            <p class="text-muted mx-auto" style="max-width: 600px; line-height: 1.8;">
                Discover our full collection of premium botanical formulations. Find the perfect ritual to cleanse, nourish, and awaken your natural radiance.
            </p>
        </div>
    </section>

    <!-- Shop Content Area -->
    <section class="shop-content py-5">
        <div class="container-fluid px-4 px-lg-5">
            
            <!-- Top Action Bar -->
            <div class="d-flex flex-column flex-md-row justify-content-between align-items-center mb-5 pb-3 border-bottom gap-3">
                
                <!-- Mobile Filter Toggle -->
                <button class="btn btn-outline-dark d-lg-none px-4 py-2 text-uppercase tracking-wider small fw-bold" type="button" data-bs-toggle="offcanvas" data-bs-target="#shopFilterOffcanvas">
                    <i data-feather="sliders" class="me-2" style="width: 14px; height: 14px;"></i> Filters
                </button>

                <!-- Search Input -->
                <div class="shop-search flex-grow-1 mx-md-3 position-relative" style="max-width: 400px; width: 100%;">
                    <i data-feather="search" class="position-absolute text-muted" style="left: 15px; top: 50%; transform: translateY(-50%); width: 16px; height: 16px;"></i>
                    <input type="text" id="productSearch" class="form-control rounded-pill ps-5 py-2 shadow-none border-secondary" placeholder="Search by name, ingredient, concern...">
                </div>

                <!-- Sorting Dropdown -->
                <div class="shop-sort d-flex align-items-center flex-shrink-0">
                    <label for="sortSelect" class="me-3 small text-muted text-uppercase tracking-wider fw-bold d-none d-sm-block">Sort By:</label>
                    <select class="form-select shadow-none border-secondary rounded-pill pe-5 py-2" id="sortSelect" style="width: 200px; cursor: pointer;">
                        <option value="featured">Featured</option>
                        <option value="newest">Newest</option>
                        <option value="best-selling">Best Selling</option>
                        <option value="price-low">Price: Low to High</option>
                        <option value="price-high">Price: High to Low</option>
                        <option value="rating">Highest Rated</option>
                        <option value="name-asc">Name: A-Z</option>
                        <option value="name-desc">Name: Z-A</option>
                    </select>
                </div>
            </div>

            <div class="row gx-5">
                <!-- Sidebar Filters (Desktop) -->
                <aside class="col-lg-3 d-none d-lg-block">
                    <div class="shop-filters pe-3" id="desktopFiltersContainer">
                        <!-- Category Filter -->
                        <div class="filter-group mb-5">
                            <h6 class="font-playfair text-uppercase fw-bold mb-4 border-bottom pb-2">Category</h6>
                            <ul class="list-unstyled mb-0 filter-list category-list" id="categoryFilter">
                                <li class="mb-2"><a href="#" class="text-decoration-none text-dark filter-link fw-bold active" data-category="All Products">All Products</a></li>
                                <li class="mb-2"><a href="#" class="text-decoration-none text-muted filter-link" data-category="Face Wash">Face Wash</a></li>
                                <li class="mb-2"><a href="#" class="text-decoration-none text-muted filter-link" data-category="Cleansers">Cleansers</a></li>
                                <li class="mb-2"><a href="#" class="text-decoration-none text-muted filter-link" data-category="Toners">Toners</a></li>
                                <li class="mb-2"><a href="#" class="text-decoration-none text-muted filter-link" data-category="Moisturizers">Moisturizers</a></li>
                                <li class="mb-2"><a href="#" class="text-decoration-none text-muted filter-link" data-category="Serums">Serums</a></li>
                                <li class="mb-2"><a href="#" class="text-decoration-none text-muted filter-link" data-category="Face Oils">Face Oils</a></li>
                                <li class="mb-2"><a href="#" class="text-decoration-none text-muted filter-link" data-category="Sunscreen">Sunscreen</a></li>
                                <li class="mb-2"><a href="#" class="text-decoration-none text-muted filter-link" data-category="Face Masks">Face Masks</a></li>
                                <li class="mb-0"><a href="#" class="text-decoration-none text-muted filter-link" data-category="Gift Sets">Gift Sets</a></li>
                            </ul>
                        </div>

                        <!-- Price Range Filter -->
                        <div class="filter-group mb-5">
                            <h6 class="font-playfair text-uppercase fw-bold mb-4 border-bottom pb-2">Price Range</h6>
                            <div class="price-slider-wrapper position-relative pt-3 pb-2">
                                <input type="range" class="form-range" id="priceRange" min="0" max="200" step="5" value="200">
                                <div class="d-flex justify-content-between text-muted small mt-2 fw-bold">
                                    <span>$0</span>
                                    <span id="priceDisplay">$200</span>
                                </div>
                            </div>
                        </div>

                        <!-- Skin Concern Filter -->
                        <div class="filter-group mb-5">
                            <h6 class="font-playfair text-uppercase fw-bold mb-4 border-bottom pb-2">Skin Concern</h6>
                            <div class="filter-checkboxes concern-checkboxes">
                                <div class="form-check mb-2">
                                    <input class="form-check-input shadow-none" type="checkbox" value="Acne" id="concernAcne">
                                    <label class="form-check-label text-muted" for="concernAcne">Acne</label>
                                </div>
                                <div class="form-check mb-2">
                                    <input class="form-check-input shadow-none" type="checkbox" value="Dryness" id="concernDryness">
                                    <label class="form-check-label text-muted" for="concernDryness">Dryness</label>
                                </div>
                                <div class="form-check mb-2">
                                    <input class="form-check-input shadow-none" type="checkbox" value="Pigmentation" id="concernPigmentation">
                                    <label class="form-check-label text-muted" for="concernPigmentation">Pigmentation</label>
                                </div>
                                <div class="form-check mb-2">
                                    <input class="form-check-input shadow-none" type="checkbox" value="Anti-Aging" id="concernAntiAging">
                                    <label class="form-check-label text-muted" for="concernAntiAging">Anti-Aging</label>
                                </div>
                                <div class="form-check mb-2">
                                    <input class="form-check-input shadow-none" type="checkbox" value="Sensitivity" id="concernSensitivity">
                                    <label class="form-check-label text-muted" for="concernSensitivity">Sensitivity</label>
                                </div>
                                <div class="form-check mb-2">
                                    <input class="form-check-input shadow-none" type="checkbox" value="Dark Spots" id="concernDarkSpots">
                                    <label class="form-check-label text-muted" for="concernDarkSpots">Dark Spots</label>
                                </div>
                                <div class="form-check mb-0">
                                    <input class="form-check-input shadow-none" type="checkbox" value="Oil Control" id="concernOilControl">
                                    <label class="form-check-label text-muted" for="concernOilControl">Oil Control</label>
                                </div>
                            </div>
                        </div>

                        <!-- Skin Type Filter -->
                        <div class="filter-group mb-5">
                            <h6 class="font-playfair text-uppercase fw-bold mb-4 border-bottom pb-2">Skin Type</h6>
                            <div class="filter-checkboxes type-checkboxes">
                                <div class="form-check mb-2">
                                    <input class="form-check-input shadow-none" type="checkbox" value="Dry" id="typeDry">
                                    <label class="form-check-label text-muted" for="typeDry">Dry</label>
                                </div>
                                <div class="form-check mb-2">
                                    <input class="form-check-input shadow-none" type="checkbox" value="Oily" id="typeOily">
                                    <label class="form-check-label text-muted" for="typeOily">Oily</label>
                                </div>
                                <div class="form-check mb-2">
                                    <input class="form-check-input shadow-none" type="checkbox" value="Combination" id="typeCombination">
                                    <label class="form-check-label text-muted" for="typeCombination">Combination</label>
                                </div>
                                <div class="form-check mb-2">
                                    <input class="form-check-input shadow-none" type="checkbox" value="Normal" id="typeNormal">
                                    <label class="form-check-label text-muted" for="typeNormal">Normal</label>
                                </div>
                                <div class="form-check mb-0">
                                    <input class="form-check-input shadow-none" type="checkbox" value="Sensitive" id="typeSensitive">
                                    <label class="form-check-label text-muted" for="typeSensitive">Sensitive</label>
                                </div>
                            </div>
                        </div>

                        <!-- Ingredient Filter -->
                        <div class="filter-group mb-5">
                            <h6 class="font-playfair text-uppercase fw-bold mb-4 border-bottom pb-2">Key Ingredients</h6>
                            <div class="filter-checkboxes ingredient-checkboxes">
                                <div class="form-check mb-2">
                                    <input class="form-check-input shadow-none" type="checkbox" value="Niacinamide" id="ingNiacinamide">
                                    <label class="form-check-label text-muted" for="ingNiacinamide">Niacinamide</label>
                                </div>
                                <div class="form-check mb-2">
                                    <input class="form-check-input shadow-none" type="checkbox" value="Vitamin C" id="ingVitaminC">
                                    <label class="form-check-label text-muted" for="ingVitaminC">Vitamin C</label>
                                </div>
                                <div class="form-check mb-2">
                                    <input class="form-check-input shadow-none" type="checkbox" value="Hyaluronic Acid" id="ingHyaluronicAcid">
                                    <label class="form-check-label text-muted" for="ingHyaluronicAcid">Hyaluronic Acid</label>
                                </div>
                                <div class="form-check mb-2">
                                    <input class="form-check-input shadow-none" type="checkbox" value="Green Tea" id="ingGreenTea">
                                    <label class="form-check-label text-muted" for="ingGreenTea">Green Tea</label>
                                </div>
                                <div class="form-check mb-2">
                                    <input class="form-check-input shadow-none" type="checkbox" value="Centella" id="ingCentella">
                                    <label class="form-check-label text-muted" for="ingCentella">Centella</label>
                                </div>
                                <div class="form-check mb-0">
                                    <input class="form-check-input shadow-none" type="checkbox" value="Retinol" id="ingRetinol">
                                    <label class="form-check-label text-muted" for="ingRetinol">Retinol</label>
                                </div>
                            </div>
                        </div>

                        <!-- Rating Filter -->
                        <div class="filter-group mb-5">
                            <h6 class="font-playfair text-uppercase fw-bold mb-4 border-bottom pb-2">Rating</h6>
                            <div class="filter-radios rating-radios">
                                <div class="form-check mb-2">
                                    <input class="form-check-input shadow-none" type="radio" name="ratingFilter" value="5" id="rating5">
                                    <label class="form-check-label text-muted d-flex align-items-center" for="rating5">
                                        <div class="star-rating me-2" style="color: var(--primary-color);">
                                            <i data-feather="star" style="width: 14px; height: 14px; fill: currentColor;"></i>
                                            <i data-feather="star" style="width: 14px; height: 14px; fill: currentColor;"></i>
                                            <i data-feather="star" style="width: 14px; height: 14px; fill: currentColor;"></i>
                                            <i data-feather="star" style="width: 14px; height: 14px; fill: currentColor;"></i>
                                            <i data-feather="star" style="width: 14px; height: 14px; fill: currentColor;"></i>
                                        </div>
                                    </label>
                                </div>
                                <div class="form-check mb-2">
                                    <input class="form-check-input shadow-none" type="radio" name="ratingFilter" value="4" id="rating4">
                                    <label class="form-check-label text-muted d-flex align-items-center" for="rating4">
                                        <div class="star-rating me-2" style="color: var(--primary-color);">
                                            <i data-feather="star" style="width: 14px; height: 14px; fill: currentColor;"></i>
                                            <i data-feather="star" style="width: 14px; height: 14px; fill: currentColor;"></i>
                                            <i data-feather="star" style="width: 14px; height: 14px; fill: currentColor;"></i>
                                            <i data-feather="star" style="width: 14px; height: 14px; fill: currentColor;"></i>
                                            <i data-feather="star" style="width: 14px; height: 14px; fill: none;"></i>
                                        </div>
                                        & Up
                                    </label>
                                </div>
                                <div class="form-check mb-2">
                                    <input class="form-check-input shadow-none" type="radio" name="ratingFilter" value="3" id="rating3">
                                    <label class="form-check-label text-muted d-flex align-items-center" for="rating3">
                                        <div class="star-rating me-2" style="color: var(--primary-color);">
                                            <i data-feather="star" style="width: 14px; height: 14px; fill: currentColor;"></i>
                                            <i data-feather="star" style="width: 14px; height: 14px; fill: currentColor;"></i>
                                            <i data-feather="star" style="width: 14px; height: 14px; fill: currentColor;"></i>
                                            <i data-feather="star" style="width: 14px; height: 14px; fill: none;"></i>
                                            <i data-feather="star" style="width: 14px; height: 14px; fill: none;"></i>
                                        </div>
                                        & Up
                                    </label>
                                </div>
                                <div class="form-check mb-0">
                                    <input class="form-check-input shadow-none" type="radio" name="ratingFilter" value="all" id="ratingAll" checked>
                                    <label class="form-check-label text-muted" for="ratingAll">All Ratings</label>
                                </div>
                            </div>
                        </div>

                        <button id="clearFiltersBtn" class="btn btn-outline-dark w-100 text-uppercase tracking-wider small fw-bold mt-2">Clear All Filters</button>

                    </div>
                </aside>

                <!-- Product Grid (Main Content) -->
                <div class="col-lg-9">
                    
                    <!-- Products Container -->
                    <div class="row row-cols-2 row-cols-md-3 row-cols-lg-3 g-4" id="productGrid">
                        <!-- Products injected here by JS -->
                    </div>

                    <!-- Empty State Container -->
                    <div id="emptyState" class="text-center py-5 my-5 d-none">
                        <i data-feather="search" style="width: 48px; height: 48px; color: var(--primary-color); opacity: 0.5;" class="mb-4"></i>
                        <h3 class="font-playfair mb-3">No Products Found</h3>
                        <p class="text-muted mb-4">Try adjusting your filters or search term to find what you're looking for.</p>
                        <button class="btn btn-primary btn-luxury text-uppercase tracking-wider clear-filters-btn">Clear All Filters</button>
                    </div>

                    <!-- Pagination -->
                    <nav aria-label="Product pagination" class="mt-5 pt-4 border-top" id="paginationWrapper">
                        <ul class="pagination justify-content-center mb-0" id="paginationContainer">
                            <!-- Pagination injected here by JS -->
                        </ul>
                    </nav>

                </div>
            </div>

        </div>
    </section>
    
    <!-- Offcanvas Filters (Mobile/Tablet) -->
    <div class="offcanvas offcanvas-start" tabindex="-1" id="shopFilterOffcanvas" aria-labelledby="shopFilterOffcanvasLabel">
        <div class="offcanvas-header border-bottom">
            <h5 class="offcanvas-title font-playfair fw-bold text-uppercase" id="shopFilterOffcanvasLabel">Filters</h5>
            <button type="button" class="btn-close shadow-none" data-bs-dismiss="offcanvas" aria-label="Close"></button>
        </div>
        <div class="offcanvas-body" id="mobileFiltersContainer">
            <!-- Mobile filters cloned here via JS -->
        </div>
        <div class="offcanvas-footer p-3 border-top bg-light">
            <button class="btn btn-primary w-100 btn-luxury text-uppercase tracking-wider" data-bs-dismiss="offcanvas">Apply Filters</button>
        </div>
    </div>

    <!-- Quick View Modal -->
    <div class="modal fade" id="quickViewModal" tabindex="-1" aria-labelledby="quickViewModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered modal-xl">
            <div class="modal-content rounded-4 overflow-hidden border-0 shadow-lg">
                <button type="button" class="btn-close shadow-none position-absolute p-3 z-3" data-bs-dismiss="modal" aria-label="Close" style="top: 10px; right: 10px;"></button>
                <div class="row g-0">
                    <div class="col-md-6 bg-light d-flex align-items-center justify-content-center p-4 p-md-5 position-relative">
                        <img src="" id="qvImage" class="img-fluid w-100 object-fit-cover rounded" style="max-height: 500px;" alt="Product">
                    </div>
                    <div class="col-md-6 p-4 p-md-5">
                        <span id="qvCategory" class="subheading d-block mb-2 text-uppercase tracking-wider small" style="color: var(--primary-color); font-weight: 600;">Category</span>
                        <h3 id="qvTitle" class="font-playfair fw-bold mb-3">Product Name</h3>
                        
                        <div class="d-flex align-items-center mb-3">
                            <div id="qvRating" class="star-rating me-2" style="color: var(--primary-color);">
                                <!-- Stars -->
                            </div>
                            <span id="qvReviewCount" class="text-muted small">(0 reviews)</span>
                        </div>

                        <div class="d-flex align-items-center mb-4 gap-2">
                            <h4 id="qvPrice" class="fw-bold mb-0" style="color: var(--text-color);">$0.00</h4>
                            <span id="qvOriginalPrice" class="text-muted text-decoration-line-through small d-none">$0.00</span>
                            <span id="qvDiscount" class="badge bg-danger rounded-pill fw-normal tracking-wider text-uppercase small d-none">Sale</span>
                        </div>

                        <p id="qvDescription" class="text-muted mb-4 pb-3 border-bottom" style="line-height: 1.8;">Description goes here.</p>
                        
                        <div class="mb-4 small">
                            <div class="d-flex mb-2"><strong class="me-2 text-dark" style="min-width: 110px;">Key Ingredients:</strong> <span id="qvIngredients" class="text-muted"></span></div>
                            <div class="d-flex mb-2"><strong class="me-2 text-dark" style="min-width: 110px;">Good For:</strong> <span id="qvConcerns" class="text-muted"></span></div>
                            <div class="d-flex"><strong class="me-2 text-dark" style="min-width: 110px;">Skin Type:</strong> <span id="qvSkinTypes" class="text-muted"></span></div>
                        </div>

                        <div class="d-flex align-items-center gap-3 mb-4 pt-3">
                            <div class="quantity-selector d-flex align-items-center border rounded-pill px-3 py-1" style="width: fit-content;">
                                <button type="button" class="btn shadow-none p-0 border-0" id="qvQtyMinus"><i data-feather="minus" style="width: 16px; height: 16px;"></i></button>
                                <input type="number" id="qvQuantity" class="form-control shadow-none border-0 text-center fw-bold bg-transparent" value="1" min="1" max="10" style="width: 50px;" readonly>
                                <button type="button" class="btn shadow-none p-0 border-0" id="qvQtyPlus"><i data-feather="plus" style="width: 16px; height: 16px;"></i></button>
                            </div>
                            <button id="qvAddToCart" class="btn btn-primary flex-grow-1 btn-luxury text-uppercase tracking-wider fw-bold">Add to Cart</button>
                        </div>
                        
                        <a href="#" id="qvFullDetailsBtn" class="text-dark text-decoration-none fw-bold text-uppercase tracking-wider small d-flex align-items-center justify-content-center border py-2 rounded-pill w-100 hover-opacity-75 transition-all">
                            View Full Details <i data-feather="arrow-right" class="ms-2" style="width: 16px; height: 16px;"></i>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Toast Container -->
    <div class="toast-container position-fixed bottom-0 end-0 p-3" style="z-index: 1055;">
        <div id="shopToast" class="toast align-items-center text-bg-dark border-0 shadow-lg rounded-3" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="d-flex">
                <div class="toast-body d-flex align-items-center gap-2 px-4 py-3" id="shopToastBody">
                    <i data-feather="check-circle" style="color: #fff;"></i>
                    <span id="shopToastMessage">Message goes here.</span>
                </div>
                <button type="button" class="btn-close btn-close-white me-3 m-auto shadow-none" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        </div>
    </div>

</main>
<!-- SHOP SCRIPTS -->
<script src="assets/js/products.js"></script>
<script src="assets/js/shop.js"></script>
`;

// Insert the new main section replacing the old one, and inject shop scripts before custom.js
let newFileContent = header + shopMain + footer;

fs.writeFileSync('shop.html', newFileContent);
console.log("shop.html generated.");
