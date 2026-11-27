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
<main class="payment-success-main py-5 bg-light min-vh-100">
    <div class="container-fluid px-4 px-lg-5">
        
        <!-- Error State (Hidden by default) -->
        <div id="errorState" class="text-center py-5 my-5 d-none">
            <i data-feather="alert-triangle" style="width: 64px; height: 64px; color: var(--primary-color);" class="mb-4"></i>
            <h2 class="font-playfair fw-bold mb-3">Order Not Found</h2>
            <p class="text-muted mb-4">We couldn't locate this order in our system. It may have been cleared or the link is invalid.</p>
            <a href="shop.html" class="btn btn-primary btn-luxury text-uppercase tracking-wider py-3 px-5">Return to Shop</a>
        </div>

        <!-- Success Content (Hidden by default) -->
        <div id="successContent" class="d-none">
            
            <!-- Success Hero -->
            <div class="text-center mb-5 no-print">
                <div class="d-inline-flex align-items-center justify-content-center rounded-circle bg-success bg-opacity-10 mb-4" style="width: 80px; height: 80px;">
                    <i data-feather="check" class="text-success" style="width: 40px; height: 40px; stroke-width: 3px;"></i>
                </div>
                <h1 class="font-playfair display-5 fw-bold mb-3">Thank You for Your Order!</h1>
                <p class="lead text-muted">Your order has been successfully placed and is being processed.</p>
            </div>

            <div class="row gx-lg-5 justify-content-center">
                
                <!-- Left Column: Order Details & Actions -->
                <div class="col-lg-6 mb-5 mb-lg-0">
                    
                    <!-- Print Header (Visible only when printing) -->
                    <div class="print-only text-center border-bottom pb-4 mb-4">
                        <h2 class="font-playfair fw-bold mb-1">Luméra Skin</h2>
                        <h4 class="text-muted">Order Receipt</h4>
                    </div>

                    <div class="bg-white p-4 p-md-5 rounded-4 shadow-sm mb-4 border-print">
                        <h4 class="font-playfair fw-bold border-bottom pb-3 mb-4">Order Details</h4>
                        
                        <div class="row mb-4">
                            <div class="col-sm-6 mb-3 mb-sm-0">
                                <span class="small text-uppercase tracking-wider fw-bold text-muted d-block mb-1">Order ID</span>
                                <span class="fw-bold" id="psOrderId">LS-00000000-XXXX</span>
                            </div>
                            <div class="col-sm-6">
                                <span class="small text-uppercase tracking-wider fw-bold text-muted d-block mb-1">Order Date</span>
                                <span class="fw-bold" id="psOrderDate">January 1, 2026</span>
                            </div>
                        </div>

                        <div class="row mb-4">
                            <div class="col-sm-6 mb-3 mb-sm-0">
                                <span class="small text-uppercase tracking-wider fw-bold text-muted d-block mb-1">Payment Method</span>
                                <span class="fw-bold text-capitalize" id="psPaymentMethod">Credit Card</span>
                            </div>
                            <div class="col-sm-6">
                                <span class="small text-uppercase tracking-wider fw-bold text-muted d-block mb-1">Customer</span>
                                <span class="fw-bold" id="psCustomerName">John Doe</span><br>
                                <span class="text-muted small" id="psCustomerEmail">john@example.com</span><br>
                                <span class="text-muted small" id="psCustomerPhone">555-555-5555</span>
                            </div>
                        </div>

                        <div class="row">
                            <div class="col-sm-6 mb-3 mb-sm-0">
                                <span class="small text-uppercase tracking-wider fw-bold text-muted d-block mb-1">Shipping Address</span>
                                <address class="text-muted small mb-0" id="psAddress">
                                    123 Street Name<br>
                                    Apt 4B<br>
                                    City, State, 12345<br>
                                    Country
                                </address>
                            </div>
                            <div class="col-sm-6">
                                <span class="small text-uppercase tracking-wider fw-bold text-muted d-block mb-1">Estimated Delivery</span>
                                <span class="fw-bold d-block text-success mb-1" id="psDeliveryDate">July 22 - July 24</span>
                                <span class="badge bg-light text-dark border text-capitalize" id="psDeliveryMethod">Standard Delivery</span>
                            </div>
                        </div>
                    </div>

                    <!-- Action Buttons -->
                    <div class="d-flex flex-column flex-sm-row gap-3 no-print">
                        <a href="shop.html" class="btn btn-primary btn-luxury text-uppercase tracking-wider py-3 px-4 flex-grow-1">Continue Shopping</a>
                        <button id="printBtn" class="btn btn-outline-dark text-uppercase tracking-wider py-3 px-4"><i data-feather="printer" class="me-2" style="width: 16px;"></i> Print Order</button>
                        <button id="downloadBtn" class="btn btn-outline-dark text-uppercase tracking-wider py-3 px-4"><i data-feather="download" class="me-2" style="width: 16px;"></i> Download</button>
                    </div>

                </div>

                <!-- Right Column: Items & Summary -->
                <div class="col-lg-5">
                    <div class="bg-white p-4 p-md-5 rounded-4 shadow-sm border-print h-100">
                        <h4 class="font-playfair fw-bold border-bottom pb-3 mb-4">Order Summary</h4>
                        
                        <!-- Items -->
                        <div id="psItemsList" class="mb-4" style="max-height: 400px; overflow-y: auto;">
                            <!-- Injected by JS -->
                        </div>

                        <!-- Totals -->
                        <div class="border-top pt-4">
                            <div class="d-flex justify-content-between mb-3">
                                <span class="text-muted small">Subtotal</span>
                                <span class="fw-bold small" id="psSubtotal">$0.00</span>
                            </div>
                            <div class="d-flex justify-content-between mb-3 text-success d-none" id="psDiscountRow">
                                <span class="small">Discount</span>
                                <span class="fw-bold small" id="psDiscountAmount">-$0.00</span>
                            </div>
                            <div class="d-flex justify-content-between mb-3">
                                <span class="text-muted small">Shipping</span>
                                <span class="fw-bold small" id="psShipping">$0.00</span>
                            </div>
                            <div class="d-flex justify-content-between mb-4 pb-4 border-bottom">
                                <span class="text-muted small">Tax</span>
                                <span class="fw-bold small" id="psTax">$0.00</span>
                            </div>
                            <div class="d-flex justify-content-between">
                                <span class="fs-5 fw-bold">Total Paid</span>
                                <span class="fs-4 fw-bold" style="color: var(--primary-color);" id="psTotal">$0.00</span>
                            </div>
                        </div>

                    </div>
                </div>

            </div>

        </div>

    </div>
</main>

<script src="assets/js/products.js"></script>
<script src="assets/js/payment-success.js"></script>
`;

let newFileContent = header + mainContent + footer;
fs.writeFileSync('payment-success.html', newFileContent);
console.log("payment-success.html generated.");
