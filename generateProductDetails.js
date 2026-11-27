const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const headerEnd = indexHtml.indexOf('<main class="main-content">');
const footerStart = indexHtml.indexOf('<!-- Footer Section -->');

if (headerEnd === -1 || footerStart === -1) {
    console.error("Could not find delimiters");
    process.exit(1);
}

let header = indexHtml.substring(0, headerEnd);

// Modify header slightly if needed, like removing the active state from "Home" if any, but it's fine.

const footer = indexHtml.substring(footerStart);

const mainContent = `
<main class="product-details-main pt-4 pb-5">
    
    <!-- Breadcrumb -->
    <div class="container-fluid px-4 px-lg-5 mb-4">
        <nav aria-label="breadcrumb">
            <ol class="breadcrumb small text-uppercase tracking-wider fw-bold" id="productBreadcrumb">
                <li class="breadcrumb-item"><a href="index.html" class="text-decoration-none text-muted">Home</a></li>
                <li class="breadcrumb-item"><a href="shop.html" class="text-decoration-none text-muted">Shop</a></li>
                <li class="breadcrumb-item"><a href="#" id="bcCategory" class="text-decoration-none text-muted">Category</a></li>
                <li class="breadcrumb-item active" aria-current="page" id="bcProduct">Product Name</li>
            </ol>
        </nav>
    </div>

    <!-- Error State Container (Hidden by default) -->
    <div class="container-fluid px-4 px-lg-5 py-5 text-center d-none" id="errorState">
        <h2 class="font-playfair mb-3">Product Not Found</h2>
        <p class="text-muted mb-4">We couldn't find the product you're looking for.</p>
        <a href="shop.html" class="btn btn-primary btn-luxury text-uppercase tracking-wider">Back to Shop</a>
    </div>

    <!-- Product Top Section -->
    <section class="container-fluid px-4 px-lg-5 mb-5" id="productContentContainer">
        <div class="row gx-lg-5">
            
            <!-- Gallery (Left) -->
            <div class="col-lg-6 mb-5 mb-lg-0">
                <div class="product-gallery position-sticky" style="top: 100px;">
                    <!-- Main Image -->
                    <div class="main-image-wrapper position-relative overflow-hidden bg-light rounded-4 mb-3 border" id="mainImageWrapper">
                        <!-- Badges will be injected here by JS -->
                        <div id="productBadges"></div>
                        
                        <img src="" alt="Product Image" id="mainImage" class="w-100 object-fit-contain p-4" style="height: 600px; transition: transform 0.3s ease;">
                    </div>
                    
                    <!-- Thumbnails -->
                    <div class="d-flex gap-3 overflow-auto pb-2 thumbnail-container" id="thumbnailContainer">
                        <!-- Thumbnails injected by JS -->
                    </div>
                </div>
            </div>

            <!-- Product Info (Right) -->
            <div class="col-lg-6">
                <div class="product-info pe-lg-4">
                    <span id="pdCategory" class="subheading d-block mb-2 text-uppercase tracking-wider small fw-bold" style="color: var(--primary-color);">Category</span>
                    <h1 id="pdTitle" class="font-playfair display-5 fw-bold mb-3">Product Name</h1>
                    
                    <div class="d-flex align-items-center mb-4">
                        <div id="pdRating" class="star-rating me-2" style="color: var(--primary-color);">
                            <!-- Stars -->
                        </div>
                        <a href="#reviewsSection" class="text-muted small text-decoration-underline" id="pdReviewCount">(0 reviews)</a>
                    </div>

                    <div class="price-wrap d-flex align-items-center mb-4 pb-4 border-bottom">
                        <h2 id="pdPrice" class="fw-bold mb-0 me-3" style="color: var(--text-color);">$0.00</h2>
                        <span id="pdOriginalPrice" class="text-muted text-decoration-line-through fs-5 d-none">$0.00</span>
                    </div>

                    <p id="pdShortDesc" class="lead text-muted mb-4" style="font-size: 1.1rem; line-height: 1.6;">Short description goes here.</p>
                    
                    <div class="product-meta mb-5 p-4 bg-light rounded-4">
                        <div class="row gy-3">
                            <div class="col-12 col-sm-6">
                                <span class="d-block small text-muted text-uppercase tracking-wider fw-bold mb-1">Key Ingredients</span>
                                <span id="pdIngredients" class="text-dark">N/A</span>
                            </div>
                            <div class="col-12 col-sm-6">
                                <span class="d-block small text-muted text-uppercase tracking-wider fw-bold mb-1">Good For</span>
                                <span id="pdConcerns" class="text-dark">N/A</span>
                            </div>
                            <div class="col-12">
                                <span class="d-block small text-muted text-uppercase tracking-wider fw-bold mb-1">Skin Type</span>
                                <span id="pdSkinTypes" class="text-dark">N/A</span>
                            </div>
                        </div>
                    </div>

                    <!-- Actions -->
                    <div class="product-actions mb-4">
                        <div class="d-flex flex-column flex-sm-row gap-3">
                            
                            <!-- Quantity Selector -->
                            <div class="quantity-selector d-flex align-items-center border rounded-pill px-3 py-2" style="width: fit-content;">
                                <button type="button" class="btn shadow-none p-0 border-0 text-dark hover-opacity-75" id="pdQtyMinus"><i data-feather="minus" style="width: 18px; height: 18px;"></i></button>
                                <input type="number" id="pdQuantity" class="form-control shadow-none border-0 text-center fw-bold bg-transparent fs-5" value="1" min="1" max="10" style="width: 60px;" readonly>
                                <button type="button" class="btn shadow-none p-0 border-0 text-dark hover-opacity-75" id="pdQtyPlus"><i data-feather="plus" style="width: 18px; height: 18px;"></i></button>
                            </div>
                            
                            <div class="d-flex gap-3 flex-grow-1">
                                <button id="pdAddToCart" class="btn btn-outline-dark flex-grow-1 rounded-pill text-uppercase tracking-wider fw-bold py-3 transition-all">Add to Cart</button>
                                <button id="pdWishlistBtn" class="btn border rounded-circle d-flex align-items-center justify-content-center transition-all bg-white" style="width: 54px; height: 54px;" aria-label="Wishlist">
                                    <i data-feather="heart" style="width: 20px; height: 20px;"></i>
                                </button>
                            </div>

                        </div>
                        <div class="mt-3">
                            <button id="pdBuyNow" class="btn btn-primary btn-luxury w-100 py-3 text-uppercase tracking-wider fw-bold">Buy Now</button>
                        </div>
                        
                        <div class="mt-3 text-center">
                            <span id="pdStockStatus" class="small text-success fw-bold d-flex align-items-center justify-content-center"><i data-feather="check-circle" class="me-1" style="width: 14px; height: 14px;"></i> In Stock</span>
                        </div>
                    </div>
                    
                    <!-- Free From Tags -->
                    <div id="pdFreeFrom" class="d-flex flex-wrap gap-2 mt-4 pt-4 border-top">
                        <!-- Tags injected by JS -->
                    </div>

                </div>
            </div>
        </div>
    </section>

    <!-- Product Information Tabs -->
    <section class="product-tabs-section py-5 bg-light">
        <div class="container-fluid px-4 px-lg-5">
            <ul class="nav nav-pills mb-4 justify-content-center gap-2 gap-md-4 border-bottom pb-3" id="productTabs" role="tablist">
                <li class="nav-item" role="presentation">
                    <button class="nav-link active bg-transparent text-dark fw-bold text-uppercase tracking-wider fs-6 px-0 pb-2 position-relative custom-tab" id="desc-tab" data-bs-toggle="pill" data-bs-target="#desc-pane" type="button" role="tab">Description</button>
                </li>
                <li class="nav-item" role="presentation">
                    <button class="nav-link bg-transparent text-muted fw-bold text-uppercase tracking-wider fs-6 px-0 pb-2 position-relative custom-tab" id="ingredients-tab" data-bs-toggle="pill" data-bs-target="#ingredients-pane" type="button" role="tab">Ingredients</button>
                </li>
                <li class="nav-item" role="presentation">
                    <button class="nav-link bg-transparent text-muted fw-bold text-uppercase tracking-wider fs-6 px-0 pb-2 position-relative custom-tab" id="how-tab" data-bs-toggle="pill" data-bs-target="#how-pane" type="button" role="tab">How to Use</button>
                </li>
                <li class="nav-item" role="presentation">
                    <button class="nav-link bg-transparent text-muted fw-bold text-uppercase tracking-wider fs-6 px-0 pb-2 position-relative custom-tab" id="benefits-tab" data-bs-toggle="pill" data-bs-target="#benefits-pane" type="button" role="tab">Benefits</button>
                </li>
                <li class="nav-item" role="presentation">
                    <button class="nav-link bg-transparent text-muted fw-bold text-uppercase tracking-wider fs-6 px-0 pb-2 position-relative custom-tab" id="shipping-tab" data-bs-toggle="pill" data-bs-target="#shipping-pane" type="button" role="tab">Shipping & Returns</button>
                </li>
            </ul>
            
            <div class="tab-content mx-auto" id="productTabsContent" style="max-width: 800px;">
                <div class="tab-pane fade show active" id="desc-pane" role="tabpanel" tabindex="0">
                    <p class="text-muted" style="line-height: 1.8;" id="tabDescText"></p>
                </div>
                <div class="tab-pane fade" id="ingredients-pane" role="tabpanel" tabindex="0">
                    <div class="bg-white p-4 rounded-4 border">
                        <p class="text-muted mb-0" style="line-height: 1.8;" id="tabIngredientsText"></p>
                    </div>
                </div>
                <div class="tab-pane fade" id="how-pane" role="tabpanel" tabindex="0">
                    <p class="text-muted" style="line-height: 1.8;" id="tabHowText"></p>
                </div>
                <div class="tab-pane fade" id="benefits-pane" role="tabpanel" tabindex="0">
                    <ul class="text-muted" style="line-height: 2;" id="tabBenefitsList">
                        <!-- List items injected by JS -->
                    </ul>
                </div>
                <div class="tab-pane fade" id="shipping-pane" role="tabpanel" tabindex="0">
                    <p class="text-muted" style="line-height: 1.8;" id="tabShippingText"></p>
                </div>
            </div>
        </div>
    </section>

    <!-- Reviews Section -->
    <section class="reviews-section py-5 my-5" id="reviewsSection">
        <div class="container-fluid px-4 px-lg-5">
            <div class="row gx-lg-5">
                <!-- Review Summary -->
                <div class="col-lg-4 mb-5 mb-lg-0">
                    <h3 class="font-playfair fw-bold mb-4">Customer Reviews</h3>
                    <div class="d-flex align-items-center mb-4">
                        <h1 class="display-3 fw-bold mb-0 me-3" id="revAvgRating">0.0</h1>
                        <div>
                            <div class="star-rating fs-5 mb-1" style="color: var(--primary-color);" id="revAvgStars">
                                <!-- Stars -->
                            </div>
                            <span class="text-muted" id="revTotalCount">Based on 0 reviews</span>
                        </div>
                    </div>
                    
                    <div class="rating-breakdown mb-4" id="ratingBreakdown">
                        <!-- Progress bars injected by JS -->
                    </div>
                    
                    <h5 class="fw-bold mb-3 mt-5">Filter by Rating</h5>
                    <select class="form-select shadow-none border-secondary rounded-pill py-2 w-75" id="reviewFilterSelect">
                        <option value="all">All Reviews</option>
                        <option value="5">5 Stars</option>
                        <option value="4">4 Stars</option>
                        <option value="3">3 Stars</option>
                        <option value="2">2 Stars</option>
                        <option value="1">1 Star</option>
                    </select>
                </div>
                
                <!-- Review List -->
                <div class="col-lg-8">
                    <div class="review-list d-flex flex-column gap-4" id="reviewListContainer">
                        <!-- Reviews injected by JS -->
                    </div>
                    <div id="noReviewsMsg" class="text-center py-5 d-none">
                        <p class="text-muted">No reviews match your filter.</p>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Related Products -->
    <section class="related-products py-5 bg-light">
        <div class="container-fluid px-4 px-lg-5">
            <h3 class="font-playfair fw-bold mb-5 text-center">You May Also Like</h3>
            <div class="row row-cols-1 row-cols-sm-2 row-cols-md-4 g-4" id="relatedProductsGrid">
                <!-- Cards injected by JS -->
            </div>
        </div>
    </section>

    <!-- Recently Viewed -->
    <section class="recently-viewed py-5" id="recentlyViewedSection" style="display: none;">
        <div class="container-fluid px-4 px-lg-5">
            <h4 class="font-playfair fw-bold mb-4 text-center">Recently Viewed</h4>
            <div class="row row-cols-2 row-cols-md-3 row-cols-lg-6 g-3 justify-content-center" id="recentlyViewedGrid">
                <!-- Cards injected by JS -->
            </div>
        </div>
    </section>

    <!-- Toast Container -->
    <div class="toast-container position-fixed bottom-0 end-0 p-3" style="z-index: 1055;">
        <div id="pdToast" class="toast align-items-center text-bg-dark border-0 shadow-lg rounded-3" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="d-flex">
                <div class="toast-body d-flex align-items-center gap-2 px-4 py-3">
                    <i data-feather="check-circle" style="color: #fff;"></i>
                    <span id="pdToastMessage">Message goes here.</span>
                </div>
                <button type="button" class="btn-close btn-close-white me-3 m-auto shadow-none" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        </div>
    </div>

</main>

<!-- JS Scripts -->
<script src="assets/js/products.js"></script>
<script src="assets/js/product-details.js"></script>
`;

let newFileContent = header + mainContent + footer;
fs.writeFileSync('product-details.html', newFileContent);
console.log("product-details.html generated.");
