const fs = require('fs');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const headEnd = indexHtml.indexOf('</head>');

if (headEnd === -1) {
    console.error("Could not find delimiters");
    process.exit(1);
}

const head = indexHtml.substring(0, headEnd + 7); // keep <head>

const checkoutContent = `
<body>
    <!-- Simplified Checkout Header -->
    <header class="bg-white border-bottom py-3">
        <div class="container-fluid px-4 px-lg-5 d-flex justify-content-between align-items-center">
            <a class="navbar-brand font-playfair fs-3 fw-bold m-0" href="index.html">Luméra Skin</a>
            <a href="cart.html" class="text-decoration-none text-muted small"><i data-feather="shopping-bag" class="me-2" style="width: 16px;"></i>Return to Cart</a>
        </div>
    </header>

    <main class="bg-light min-vh-100 py-5">
        <div class="container-fluid px-4 px-lg-5">
            
            <!-- Progress Bar -->
            <div class="d-flex justify-content-center mb-5">
                <nav aria-label="breadcrumb">
                    <ol class="breadcrumb text-uppercase tracking-wider small fw-bold mb-0">
                        <li class="breadcrumb-item"><a href="cart.html" class="text-muted text-decoration-none">1 Cart</a></li>
                        <li class="breadcrumb-item active" style="color: var(--primary-color);">2 Information & Shipping</li>
                        <li class="breadcrumb-item text-muted">3 Payment</li>
                        <li class="breadcrumb-item text-muted">4 Confirmation</li>
                    </ol>
                </nav>
            </div>

            <form id="checkoutForm" class="needs-validation" novalidate>
                <div class="row gx-lg-5">
                    
                    <!-- LEFT COLUMN: Forms -->
                    <div class="col-lg-7 mb-5 mb-lg-0">
                        
                        <!-- Customer Information -->
                        <div class="bg-white p-4 p-md-5 rounded-4 shadow-sm mb-4">
                            <h4 class="font-playfair fw-bold mb-4">Customer Information</h4>
                            <div class="row g-3">
                                <div class="col-md-6">
                                    <label class="form-label small text-uppercase tracking-wider fw-bold text-muted">First Name</label>
                                    <input type="text" class="form-control rounded-pill px-4 shadow-none border-secondary" id="firstName" required>
                                    <div class="invalid-feedback ms-3">Please enter your first name.</div>
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label small text-uppercase tracking-wider fw-bold text-muted">Last Name</label>
                                    <input type="text" class="form-control rounded-pill px-4 shadow-none border-secondary" id="lastName" required>
                                    <div class="invalid-feedback ms-3">Please enter your last name.</div>
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label small text-uppercase tracking-wider fw-bold text-muted">Email</label>
                                    <input type="email" class="form-control rounded-pill px-4 shadow-none border-secondary" id="email" required>
                                    <div class="invalid-feedback ms-3">Please enter a valid email address.</div>
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label small text-uppercase tracking-wider fw-bold text-muted">Phone Number</label>
                                    <input type="tel" class="form-control rounded-pill px-4 shadow-none border-secondary" id="phone" required>
                                    <div class="invalid-feedback ms-3">Please enter your phone number.</div>
                                </div>
                            </div>
                        </div>

                        <!-- Shipping Address -->
                        <div class="bg-white p-4 p-md-5 rounded-4 shadow-sm mb-4">
                            <h4 class="font-playfair fw-bold mb-4">Shipping Address</h4>
                            <div class="row g-3">
                                <div class="col-12">
                                    <label class="form-label small text-uppercase tracking-wider fw-bold text-muted">Address</label>
                                    <input type="text" class="form-control rounded-pill px-4 shadow-none border-secondary" id="address" required>
                                    <div class="invalid-feedback ms-3">Please enter your shipping address.</div>
                                </div>
                                <div class="col-12">
                                    <label class="form-label small text-uppercase tracking-wider fw-bold text-muted">Apartment, suite, etc. (optional)</label>
                                    <input type="text" class="form-control rounded-pill px-4 shadow-none border-secondary" id="apartment">
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label small text-uppercase tracking-wider fw-bold text-muted">City</label>
                                    <input type="text" class="form-control rounded-pill px-4 shadow-none border-secondary" id="city" required>
                                    <div class="invalid-feedback ms-3">Please enter your city.</div>
                                </div>
                                <div class="col-md-4">
                                    <label class="form-label small text-uppercase tracking-wider fw-bold text-muted">State</label>
                                    <input type="text" class="form-control rounded-pill px-4 shadow-none border-secondary" id="state" required>
                                    <div class="invalid-feedback ms-3">State is required.</div>
                                </div>
                                <div class="col-md-2">
                                    <label class="form-label small text-uppercase tracking-wider fw-bold text-muted">Zip Code</label>
                                    <input type="text" class="form-control rounded-pill px-4 shadow-none border-secondary" id="zip" required>
                                    <div class="invalid-feedback ms-3">Required.</div>
                                </div>
                                <div class="col-12">
                                    <label class="form-label small text-uppercase tracking-wider fw-bold text-muted">Country</label>
                                    <select class="form-select rounded-pill px-4 shadow-none border-secondary" id="country" required>
                                        <option value="">Select country...</option>
                                        <option value="US">United States</option>
                                        <option value="CA">Canada</option>
                                        <option value="UK">United Kingdom</option>
                                    </select>
                                    <div class="invalid-feedback ms-3">Please select a country.</div>
                                </div>
                            </div>
                            <div class="form-check mt-4 ms-2">
                                <input class="form-check-input shadow-none" type="checkbox" id="saveInfo">
                                <label class="form-check-label text-muted small" for="saveInfo">
                                    Save my information for next time
                                </label>
                            </div>
                        </div>

                        <!-- Delivery Method -->
                        <div class="bg-white p-4 p-md-5 rounded-4 shadow-sm mb-4">
                            <h4 class="font-playfair fw-bold mb-4">Delivery Method</h4>
                            <div class="delivery-options">
                                <label class="d-flex align-items-center justify-content-between p-3 border rounded-3 mb-2 cursor-pointer delivery-label active">
                                    <div class="d-flex align-items-center gap-3">
                                        <input class="form-check-input shadow-none m-0" type="radio" name="deliveryMethod" id="deliveryStandard" value="standard" checked>
                                        <div>
                                            <span class="d-block fw-bold">Standard Delivery</span>
                                            <span class="small text-muted">3–5 Business Days</span>
                                        </div>
                                    </div>
                                    <span class="fw-bold" id="standardDeliveryPrice">$99.00</span>
                                </label>
                                <label class="d-flex align-items-center justify-content-between p-3 border rounded-3 cursor-pointer delivery-label">
                                    <div class="d-flex align-items-center gap-3">
                                        <input class="form-check-input shadow-none m-0" type="radio" name="deliveryMethod" id="deliveryExpress" value="express">
                                        <div>
                                            <span class="d-block fw-bold">Express Delivery</span>
                                            <span class="small text-muted">1–2 Business Days</span>
                                        </div>
                                    </div>
                                    <span class="fw-bold" id="expressDeliveryPrice">$199.00</span>
                                </label>
                            </div>
                        </div>

                        <!-- Payment Method -->
                        <div class="bg-white p-4 p-md-5 rounded-4 shadow-sm mb-4">
                            <h4 class="font-playfair fw-bold mb-4">Payment Method</h4>
                            <p class="small text-muted mb-4"><i data-feather="lock" class="me-1" style="width:12px;"></i> All transactions are secure and encrypted.</p>
                            
                            <!-- Payment Accordion/Radios -->
                            <div class="payment-options border rounded-4 overflow-hidden">
                                
                                <!-- Credit Card -->
                                <div class="payment-section border-bottom">
                                    <label class="d-flex align-items-center p-3 cursor-pointer bg-light w-100 mb-0">
                                        <input class="form-check-input shadow-none m-0 me-3" type="radio" name="paymentMethod" value="card" checked>
                                        <span class="fw-bold flex-grow-1">Credit / Debit Card</span>
                                        <i data-feather="credit-card" class="text-muted"></i>
                                    </label>
                                    <div class="payment-details p-4 bg-white" id="paymentCardDetails">
                                        <div class="row g-3">
                                            <div class="col-12">
                                                <input type="text" class="form-control rounded-pill px-4 shadow-none border-secondary payment-req" id="cardNumber" placeholder="Card Number" maxlength="19">
                                                <div class="invalid-feedback ms-3">Valid card number is required.</div>
                                            </div>
                                            <div class="col-12">
                                                <input type="text" class="form-control rounded-pill px-4 shadow-none border-secondary payment-req" id="cardName" placeholder="Name on Card">
                                            </div>
                                            <div class="col-6">
                                                <input type="text" class="form-control rounded-pill px-4 shadow-none border-secondary payment-req" id="cardExpiry" placeholder="Expiration (MM/YY)" maxlength="5">
                                            </div>
                                            <div class="col-6">
                                                <input type="text" class="form-control rounded-pill px-4 shadow-none border-secondary payment-req" id="cardCvv" placeholder="Security Code (CVV)" maxlength="4">
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <!-- UPI -->
                                <div class="payment-section border-bottom">
                                    <label class="d-flex align-items-center p-3 cursor-pointer bg-light w-100 mb-0">
                                        <input class="form-check-input shadow-none m-0 me-3" type="radio" name="paymentMethod" value="upi">
                                        <span class="fw-bold flex-grow-1">UPI</span>
                                        <i data-feather="smartphone" class="text-muted"></i>
                                    </label>
                                    <div class="payment-details p-4 bg-white d-none" id="paymentUpiDetails">
                                        <input type="text" class="form-control rounded-pill px-4 shadow-none border-secondary payment-req" id="upiId" placeholder="Enter your UPI ID (e.g. name@bank)">
                                        <div class="invalid-feedback ms-3">Valid UPI ID is required.</div>
                                    </div>
                                </div>

                                <!-- COD -->
                                <div class="payment-section">
                                    <label class="d-flex align-items-center p-3 cursor-pointer bg-light w-100 mb-0">
                                        <input class="form-check-input shadow-none m-0 me-3" type="radio" name="paymentMethod" value="cod">
                                        <span class="fw-bold flex-grow-1">Cash on Delivery (COD)</span>
                                        <i data-feather="truck" class="text-muted"></i>
                                    </label>
                                    <div class="payment-details p-4 bg-white d-none" id="paymentCodDetails">
                                        <p class="text-muted small mb-0"><i data-feather="info" class="me-2 text-primary" style="width: 14px;"></i> You can pay in cash to our courier when you receive the goods at your doorstep.</p>
                                    </div>
                                </div>

                            </div>
                        </div>

                    </div>

                    <!-- RIGHT COLUMN: Summary -->
                    <div class="col-lg-5">
                        <div class="bg-white p-4 p-md-5 rounded-4 shadow-sm position-sticky" style="top: 20px;">
                            <h4 class="font-playfair fw-bold mb-4">Order Summary</h4>
                            
                            <!-- Mini Cart Items -->
                            <div class="checkout-items-wrapper mb-4" id="checkoutItemsList" style="max-height: 400px; overflow-y: auto;">
                                <!-- Injected by JS -->
                            </div>

                            <div class="border-top pt-4">
                                <div class="d-flex justify-content-between mb-3">
                                    <span class="text-muted small">Subtotal</span>
                                    <span class="fw-bold small" id="coSubtotal">$0.00</span>
                                </div>
                                <div class="d-flex justify-content-between mb-3 text-success d-none" id="coDiscountRow">
                                    <span class="small">Discount (<span id="coDiscountLabel"></span>)</span>
                                    <span class="fw-bold small" id="coDiscountAmount">-$0.00</span>
                                </div>
                                <div class="d-flex justify-content-between mb-3">
                                    <span class="text-muted small">Shipping</span>
                                    <span class="fw-bold small" id="coShipping">$0.00</span>
                                </div>
                                <div class="d-flex justify-content-between mb-4 pb-4 border-bottom">
                                    <span class="text-muted small">Estimated Tax</span>
                                    <span class="fw-bold small" id="coTax">$0.00</span>
                                </div>
                                <div class="d-flex justify-content-between mb-4">
                                    <span class="fs-5 fw-bold">Grand Total</span>
                                    <span class="fs-4 fw-bold" style="color: var(--primary-color);" id="coTotal">$0.00</span>
                                </div>
                            </div>
                            
                            <!-- Terms -->
                            <div class="form-check mb-4">
                                <input class="form-check-input shadow-none" type="checkbox" id="termsCheck" required>
                                <label class="form-check-label text-muted small" for="termsCheck">
                                    I agree to the Terms & Conditions and Privacy Policy.
                                </label>
                                <div class="invalid-feedback">You must agree before placing the order.</div>
                            </div>

                            <button type="submit" class="btn btn-primary w-100 py-3 btn-luxury text-uppercase tracking-wider fw-bold" id="placeOrderBtn">
                                Place Order
                            </button>
                        </div>
                    </div>

                </div>
            </form>

        </div>
    </main>

    <!-- Toast Container -->
    <div class="toast-container position-fixed bottom-0 end-0 p-3" style="z-index: 1055;">
        <div id="checkoutToast" class="toast align-items-center text-bg-danger border-0 shadow-lg rounded-3" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="d-flex">
                <div class="toast-body d-flex align-items-center gap-2 px-4 py-3">
                    <i data-feather="alert-circle" style="color: #fff;"></i>
                    <span id="checkoutToastMessage">Error message.</span>
                </div>
                <button type="button" class="btn-close btn-close-white me-3 m-auto shadow-none" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        </div>
    </div>

    <!-- Scripts -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script src="https://unpkg.com/feather-icons"></script>
    <script>feather.replace();</script>
    <script src="assets/js/products.js"></script>
    <script src="assets/js/checkout.js"></script>
</body>
</html>
`;

let newFileContent = head + checkoutContent;
fs.writeFileSync('checkout.html', newFileContent);
console.log("checkout.html generated.");
