const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const headerEnd = indexHtml.indexOf('<main class="main-content">');
const footerStart = indexHtml.indexOf('<!-- Footer Section -->');

if (headerEnd === -1 || footerStart === -1) {
    console.error("Could not find delimiters");
    process.exit(1);
}

let header = indexHtml.substring(0, headerEnd);
const footer = indexHtml.substring(footerStart);

const mainContent = `
<main class="wishlist-main pt-4 pb-5">
    
    <!-- Breadcrumb & Header -->
    <div class="container-fluid px-4 px-lg-5 mb-5">
        <nav aria-label="breadcrumb" class="mb-4">
            <ol class="breadcrumb small text-uppercase tracking-wider fw-bold">
                <li class="breadcrumb-item"><a href="index.html" class="text-decoration-none text-muted">Home</a></li>
                <li class="breadcrumb-item active" aria-current="page">Wishlist</li>
            </ol>
        </nav>
        
        <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end border-bottom pb-4">
            <div>
                <h1 class="font-playfair display-5 fw-bold mb-2">My Wishlist</h1>
                <p class="text-muted mb-0">Save your favorite skincare essentials and come back to them anytime.</p>
            </div>
            <div class="mt-4 mt-md-0 text-md-end">
                <span class="fs-5 fw-bold d-block mb-2" id="wishlistCountDisplay">0 Items</span>
                <button id="moveAllToCartBtn" class="btn btn-outline-dark text-uppercase tracking-wider fw-bold py-2 px-4 rounded-pill d-none">Move All to Cart</button>
            </div>
        </div>
    </div>

    <!-- Wishlist Container -->
    <section class="container-fluid px-4 px-lg-5 min-vh-50">
        
        <!-- Empty State -->
        <div id="wishlistEmptyState" class="text-center py-5 my-5 d-none">
            <div class="mb-4">
                <div class="bg-light rounded-circle d-inline-flex align-items-center justify-content-center" style="width: 120px; height: 120px;">
                    <i data-feather="heart" style="width: 50px; height: 50px; color: var(--primary-color);"></i>
                </div>
            </div>
            <h2 class="font-playfair fw-bold mb-3">Your Wishlist is Empty</h2>
            <p class="text-muted mb-5 lead">Save products you love and find them here.</p>
            <a href="shop.html" class="btn btn-primary btn-luxury text-uppercase tracking-wider py-3 px-5">Continue Shopping</a>
        </div>

        <!-- Grid -->
        <div id="wishlistGrid" class="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-xl-4 g-4 mb-5">
            <!-- Product Cards injected by JS -->
        </div>

    </section>

    <!-- Toast Container -->
    <div class="toast-container position-fixed bottom-0 end-0 p-3" style="z-index: 1055;">
        <div id="wlToast" class="toast align-items-center text-bg-dark border-0 shadow-lg rounded-3" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="d-flex">
                <div class="toast-body d-flex align-items-center gap-2 px-4 py-3">
                    <i data-feather="check-circle" style="color: #fff;"></i>
                    <span id="wlToastMessage">Message goes here.</span>
                </div>
                <button type="button" class="btn-close btn-close-white me-3 m-auto shadow-none" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        </div>
    </div>

</main>

<!-- JS Scripts -->
<script src="assets/js/products.js"></script>
<script src="assets/js/wishlist.js"></script>
`;

let newFileContent = header + mainContent + footer;
fs.writeFileSync('wishlist.html', newFileContent);
console.log("wishlist.html generated.");
