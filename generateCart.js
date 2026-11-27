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
<main class="cart-main pt-4 pb-5">
    
    <!-- Breadcrumb & Header -->
    <div class="container-fluid px-4 px-lg-5 mb-5">
        <nav aria-label="breadcrumb" class="mb-4">
            <ol class="breadcrumb small text-uppercase tracking-wider fw-bold">
                <li class="breadcrumb-item"><a href="index.html" class="text-decoration-none text-muted">Home</a></li>
                <li class="breadcrumb-item active" aria-current="page">Shopping Cart</li>
            </ol>
        </nav>
        
        <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end border-bottom pb-4">
            <div>
                <h1 class="font-playfair display-5 fw-bold mb-2">Your Shopping Bag</h1>
            </div>
            <div class="mt-3 mt-md-0 text-md-end">
                <span class="fs-5 fw-bold d-block text-muted" id="cartItemCountDisplay">0 Items</span>
            </div>
        </div>
    </div>

    <section class="container-fluid px-4 px-lg-5 min-vh-50">
        
        <!-- Empty State -->
        <div id="cartEmptyState" class="text-center py-5 my-5 d-none">
            <div class="mb-4">
                <div class="bg-light rounded-circle d-inline-flex align-items-center justify-content-center" style="width: 120px; height: 120px;">
                    <i data-feather="shopping-bag" style="width: 50px; height: 50px; color: var(--primary-color);"></i>
                </div>
            </div>
            <h2 class="font-playfair fw-bold mb-3">Your Shopping Bag is Empty</h2>
            <p class="text-muted mb-5 lead">Your skincare essentials are waiting for you.</p>
            <a href="shop.html" class="btn btn-primary btn-luxury text-uppercase tracking-wider py-3 px-5">Explore Products</a>
        </div>

        <!-- Cart Content -->
        <div id="cartContent" class="row gx-lg-5 d-none mb-5">
            
            <!-- Items List -->
            <div class="col-lg-8 mb-5 mb-lg-0">
                <!-- Free Shipping Progress -->
                <div class="bg-light rounded-4 p-4 mb-4 text-center">
                    <p class="mb-2 fw-bold" id="shippingMessageText">Add <span class="text-primary">$0.00</span> more to unlock free shipping.</p>
                    <div class="progress" style="height: 6px;">
                        <div id="shippingProgressBar" class="progress-bar bg-dark" role="progressbar" style="width: 0%;" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100"></div>
                    </div>
                </div>

                <!-- Desktop Header -->
                <div class="d-none d-md-flex row fw-bold text-uppercase tracking-wider small text-muted border-bottom pb-3 mb-4">
                    <div class="col-6">Product</div>
                    <div class="col-2 text-center">Price</div>
                    <div class="col-2 text-center">Quantity</div>
                    <div class="col-2 text-end">Subtotal</div>
                </div>

                <!-- Items Container -->
                <div id="cartItemsContainer" class="d-flex flex-column gap-4">
                    <!-- Items injected by JS -->
                </div>
            </div>

            <!-- Order Summary Sidebar -->
            <div class="col-lg-4">
                <div class="bg-light p-4 p-lg-5 rounded-4 position-sticky" style="top: 100px;">
                    <h4 class="font-playfair fw-bold mb-4">Order Summary</h4>
                    
                    <div class="d-flex justify-content-between mb-3">
                        <span class="text-muted">Subtotal</span>
                        <span class="fw-bold" id="summarySubtotal">$0.00</span>
                    </div>
                    
                    <div class="d-flex justify-content-between mb-3 text-success d-none" id="summaryDiscountRow">
                        <span>Discount (<span id="summaryDiscountLabel"></span>)</span>
                        <span class="fw-bold" id="summaryDiscountAmount">-$0.00</span>
                    </div>

                    <div class="d-flex justify-content-between mb-3">
                        <span class="text-muted">Shipping</span>
                        <span class="fw-bold" id="summaryShipping">$0.00</span>
                    </div>
                    
                    <div class="d-flex justify-content-between mb-4 pb-4 border-bottom">
                        <span class="text-muted">Estimated Tax</span>
                        <span class="fw-bold" id="summaryTax">$0.00</span>
                    </div>
                    
                    <div class="d-flex justify-content-between mb-4">
                        <span class="fs-5 fw-bold">Grand Total</span>
                        <span class="fs-5 fw-bold" id="summaryTotal">$0.00</span>
                    </div>
                    
                    <button class="btn btn-primary w-100 py-3 mb-4 btn-luxury text-uppercase tracking-wider fw-bold" id="checkoutBtn">Proceed to Checkout</button>
                    
                    <a href="shop.html" class="btn btn-outline-dark w-100 py-2 rounded-pill text-uppercase tracking-wider fw-bold small">Continue Shopping</a>
                    
                    <!-- Promo Code -->
                    <div class="mt-5 pt-4 border-top">
                        <h6 class="text-uppercase tracking-wider small fw-bold mb-3">Apply Promo Code</h6>
                        <div class="input-group mb-3" id="promoInputGroup">
                            <input type="text" id="promoCodeInput" class="form-control shadow-none rounded-start-pill py-2 border-secondary px-4 text-uppercase" placeholder="Enter Code">
                            <button class="btn btn-dark rounded-end-pill px-4 text-uppercase tracking-wider small fw-bold shadow-none" type="button" id="applyPromoBtn">Apply</button>
                        </div>
                        <div id="appliedPromoContainer" class="d-none">
                            <div class="badge bg-success bg-opacity-10 text-success border border-success p-2 px-3 rounded-pill d-flex align-items-center justify-content-between w-100">
                                <span class="fw-bold" id="appliedPromoText">CODE APPLIED</span>
                                <button class="btn-close shadow-none ms-2" style="font-size: 0.6rem;" id="removePromoBtn"></button>
                            </div>
                        </div>
                        <p class="small text-danger mt-2 d-none" id="promoErrorMsg"></p>
                    </div>

                </div>
            </div>

        </div>

    </section>

    <!-- Toast Container -->
    <div class="toast-container position-fixed bottom-0 end-0 p-3" style="z-index: 1055;">
        <div id="cartToast" class="toast align-items-center text-bg-dark border-0 shadow-lg rounded-3" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="d-flex">
                <div class="toast-body d-flex align-items-center gap-2 px-4 py-3">
                    <i data-feather="check-circle" style="color: #fff;"></i>
                    <span id="cartToastMessage">Message goes here.</span>
                </div>
                <button type="button" class="btn-close btn-close-white me-3 m-auto shadow-none" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        </div>
    </div>

</main>

<!-- JS Scripts -->
<script src="assets/js/products.js"></script>
<script src="assets/js/cart.js"></script>
`;

let newFileContent = header + mainContent + footer;
fs.writeFileSync('cart.html', newFileContent);
console.log("cart.html generated.");
