const fs = require('fs');

const jsContent = `
document.addEventListener('DOMContentLoaded', () => {

    // ==================================================
    // STATE
    // ==================================================
    let cart = JSON.parse(localStorage.getItem('lumera_cart')) || [];
    let appliedPromo = JSON.parse(localStorage.getItem('lumera_promo')) || null;
    let savedInfo = JSON.parse(localStorage.getItem('lumera_saved_info')) || null;
    
    // Constants
    const FREE_SHIPPING_THRESHOLD = 2000;
    const TAX_RATE = 0.08;
    
    const PROMOS = {
        'LUMERA10': { discount: 0.10, minAmount: 0 },
        'WELCOME15': { discount: 0.15, minAmount: 1000 }
    };

    let currentShippingCost = 99; // Default Standard
    let currentTotals = {};

    // ==================================================
    // INIT
    // ==================================================
    function init() {
        if (cart.length === 0) {
            window.location.href = 'cart.html';
            return;
        }
        
        loadSavedInfo();
        renderCheckoutItems();
        bindEvents();
    }

    // ==================================================
    // RENDERING & CALCULATIONS
    // ==================================================
    function renderCheckoutItems() {
        const container = document.getElementById('checkoutItemsList');
        if (!container) return;

        container.innerHTML = '';
        let rawSubtotal = 0;

        cart.forEach(item => {
            const product = products.find(p => p.id === item.id);
            if (!product) return;
            
            const lineTotal = product.price * item.quantity;
            rawSubtotal += lineTotal;

            container.innerHTML += \`
                <div class="d-flex align-items-center mb-3">
                    <div class="position-relative me-3 bg-light rounded p-1 border" style="width: 60px; height: 60px;">
                        <img src="\${product.images[0]}" class="w-100 h-100 object-fit-contain mix-blend-multiply" alt="\${product.name}">
                        <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-dark">
                            \${item.quantity}
                        </span>
                    </div>
                    <div class="flex-grow-1">
                        <h6 class="mb-0 small fw-bold font-playfair">\${product.name}</h6>
                        <small class="text-muted">\${product.category}</small>
                    </div>
                    <div class="fw-bold small">
                        $\${lineTotal.toFixed(2)}
                    </div>
                </div>
            \`;
        });

        calculateOrderTotal(rawSubtotal);
    }

    function calculateOrderTotal(rawSubtotal) {
        // Validation for promo minAmount
        if (appliedPromo) {
            const promoData = PROMOS[appliedPromo];
            if (promoData && rawSubtotal < promoData.minAmount) {
                appliedPromo = null; // Promo invalid
            }
        }

        let discountAmount = 0;
        const discountRow = document.getElementById('coDiscountRow');
        
        if (appliedPromo && PROMOS[appliedPromo]) {
            discountAmount = rawSubtotal * PROMOS[appliedPromo].discount;
            discountRow.classList.remove('d-none');
            document.getElementById('coDiscountLabel').textContent = appliedPromo;
            document.getElementById('coDiscountAmount').textContent = \`-$\${discountAmount.toFixed(2)}\`;
        } else {
            discountRow.classList.add('d-none');
        }

        const subtotalAfterDiscount = rawSubtotal - discountAmount;

        // Shipping Logic based on selected method
        const deliveryMethod = document.querySelector('input[name="deliveryMethod"]:checked').value;
        
        if (deliveryMethod === 'standard') {
            if (subtotalAfterDiscount >= FREE_SHIPPING_THRESHOLD) {
                currentShippingCost = 0;
                document.getElementById('standardDeliveryPrice').textContent = 'Free';
                document.getElementById('standardDeliveryPrice').classList.add('text-success');
            } else {
                currentShippingCost = 99;
                document.getElementById('standardDeliveryPrice').textContent = '$99.00';
                document.getElementById('standardDeliveryPrice').classList.remove('text-success');
            }
        } else if (deliveryMethod === 'express') {
            if (subtotalAfterDiscount >= FREE_SHIPPING_THRESHOLD) {
                currentShippingCost = 100; // Offset by standard free
                document.getElementById('expressDeliveryPrice').textContent = '$100.00';
            } else {
                currentShippingCost = 199;
                document.getElementById('expressDeliveryPrice').textContent = '$199.00';
            }
        }

        // Tax
        const taxAmount = subtotalAfterDiscount * TAX_RATE;

        // Grand Total
        const grandTotal = subtotalAfterDiscount + currentShippingCost + taxAmount;

        // Save totals for order generation
        currentTotals = {
            rawSubtotal,
            discountAmount,
            subtotalAfterDiscount,
            shippingCost: currentShippingCost,
            taxAmount,
            grandTotal
        };

        // Update DOM
        document.getElementById('coSubtotal').textContent = \`$\${rawSubtotal.toFixed(2)}\`;
        document.getElementById('coShipping').textContent = currentShippingCost === 0 ? 'Free' : \`$\${currentShippingCost.toFixed(2)}\`;
        document.getElementById('coTax').textContent = \`$\${taxAmount.toFixed(2)}\`;
        document.getElementById('coTotal').textContent = \`$\${grandTotal.toFixed(2)}\`;
    }

    // ==================================================
    // EVENTS & TOGGLES
    // ==================================================
    function bindEvents() {
        // Delivery Method change
        const deliveryRadios = document.querySelectorAll('input[name="deliveryMethod"]');
        deliveryRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                // Update active styling
                document.querySelectorAll('.delivery-label').forEach(lbl => lbl.classList.remove('active', 'border-dark'));
                e.target.closest('.delivery-label').classList.add('active', 'border-dark');
                
                // Recalculate
                const rawSubtotal = cart.reduce((sum, item) => {
                    const product = products.find(p => p.id === item.id);
                    return sum + (product ? product.price * item.quantity : 0);
                }, 0);
                calculateOrderTotal(rawSubtotal);
            });
        });

        // Payment Method change
        const paymentRadios = document.querySelectorAll('input[name="paymentMethod"]');
        paymentRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                // Hide all details
                document.querySelectorAll('.payment-details').forEach(el => el.classList.add('d-none'));
                // Remove req class from all inputs
                document.querySelectorAll('.payment-req').forEach(inp => inp.removeAttribute('required'));
                
                // Show specific details
                const val = e.target.value;
                if (val === 'card') {
                    document.getElementById('paymentCardDetails').classList.remove('d-none');
                    document.getElementById('cardNumber').setAttribute('required', 'true');
                    document.getElementById('cardExpiry').setAttribute('required', 'true');
                    document.getElementById('cardCvv').setAttribute('required', 'true');
                } else if (val === 'upi') {
                    document.getElementById('paymentUpiDetails').classList.remove('d-none');
                    document.getElementById('upiId').setAttribute('required', 'true');
                } else if (val === 'cod') {
                    document.getElementById('paymentCodDetails').classList.remove('d-none');
                }
            });
        });

        // Form Submit
        const form = document.getElementById('checkoutForm');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            if (!form.checkValidity()) {
                e.stopPropagation();
                form.classList.add('was-validated');
                showError("Please fill out all required fields correctly.");
                
                // Find first invalid and scroll to it
                const firstInvalid = form.querySelector(':invalid');
                if (firstInvalid) firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
                
                return;
            }

            placeOrder();
        });
    }

    // ==================================================
    // ORDER PLACEMENT
    // ==================================================
    function placeOrder() {
        const btn = document.getElementById('placeOrderBtn');
        const origText = btn.innerHTML;
        btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Processing...';
        btn.disabled = true;

        // Simulate network delay
        setTimeout(() => {
            const orderId = generateOrderId();
            
            const customerInfo = {
                firstName: document.getElementById('firstName').value,
                lastName: document.getElementById('lastName').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
            };

            const shippingAddress = {
                address: document.getElementById('address').value,
                apartment: document.getElementById('apartment').value,
                city: document.getElementById('city').value,
                state: document.getElementById('state').value,
                zip: document.getElementById('zip').value,
                country: document.getElementById('country').value,
            };

            const deliveryMethod = document.querySelector('input[name="deliveryMethod"]:checked').value;
            const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;

            const order = {
                orderId,
                date: new Date().toISOString(),
                status: 'Processing',
                customer: customerInfo,
                shippingAddress,
                deliveryMethod,
                paymentMethod,
                items: cart, // Save current cart state
                totals: currentTotals
            };

            saveOrder(order);

            // Handle Save Info checkbox
            if (document.getElementById('saveInfo').checked) {
                localStorage.setItem('lumera_saved_info', JSON.stringify({
                    customer: customerInfo,
                    address: shippingAddress
                }));
            } else {
                localStorage.removeItem('lumera_saved_info');
            }

            clearCart();

            // Redirect
            window.location.href = \`payment-success.html?orderId=\${orderId}\`;
            
        }, 1500);
    }

    function generateOrderId() {
        const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase();
        return \`LS-\${dateStr}-\${randomStr}\`;
    }

    function saveOrder(order) {
        let orders = JSON.parse(localStorage.getItem('lumera_orders')) || [];
        orders.unshift(order); // Add to beginning
        localStorage.setItem('lumera_orders', JSON.stringify(orders));
    }

    function clearCart() {
        localStorage.removeItem('lumera_cart');
        localStorage.removeItem('lumera_promo');
    }

    // ==================================================
    // UTILS
    // ==================================================
    function loadSavedInfo() {
        if (savedInfo) {
            document.getElementById('firstName').value = savedInfo.customer.firstName || '';
            document.getElementById('lastName').value = savedInfo.customer.lastName || '';
            document.getElementById('email').value = savedInfo.customer.email || '';
            document.getElementById('phone').value = savedInfo.customer.phone || '';
            
            document.getElementById('address').value = savedInfo.address.address || '';
            document.getElementById('apartment').value = savedInfo.address.apartment || '';
            document.getElementById('city').value = savedInfo.address.city || '';
            document.getElementById('state').value = savedInfo.address.state || '';
            document.getElementById('zip').value = savedInfo.address.zip || '';
            document.getElementById('country').value = savedInfo.address.country || '';
            
            document.getElementById('saveInfo').checked = true;
        }
    }

    function showError(message) {
        const toastEl = document.getElementById('checkoutToast');
        const msgEl = document.getElementById('checkoutToastMessage');
        if (toastEl && msgEl) {
            msgEl.textContent = message;
            const toast = new bootstrap.Toast(toastEl, { delay: 4000 });
            toast.show();
        }
    }

    // Initialize
    init();
});
`;

fs.writeFileSync('assets/js/checkout.js', jsContent);
console.log("checkout.js generated.");
