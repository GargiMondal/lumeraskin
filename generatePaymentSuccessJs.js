const fs = require('fs');

const jsContent = `
document.addEventListener('DOMContentLoaded', () => {

    let currentOrder = null;

    // ==================================================
    // INIT
    // ==================================================
    function init() {
        const urlParams = new URLSearchParams(window.location.search);
        const orderId = urlParams.get('orderId');

        if (!orderId) {
            showError();
            return;
        }

        currentOrder = getOrderById(orderId);

        if (!currentOrder) {
            showError();
            return;
        }

        renderOrderDetails();
        bindEvents();
    }

    // ==================================================
    // DATA RETRIEVAL
    // ==================================================
    function getOrderById(id) {
        const orders = JSON.parse(localStorage.getItem('lumera_orders')) || [];
        return orders.find(o => o.orderId === id);
    }

    function showError() {
        const errorState = document.getElementById('errorState');
        const successContent = document.getElementById('successContent');
        if (errorState && successContent) {
            errorState.classList.remove('d-none');
            successContent.classList.add('d-none');
        }
    }

    // ==================================================
    // RENDERING
    // ==================================================
    function renderOrderDetails() {
        document.getElementById('errorState').classList.add('d-none');
        document.getElementById('successContent').classList.remove('d-none');

        // Order Info
        document.getElementById('psOrderId').textContent = currentOrder.orderId;
        
        const dateObj = new Date(currentOrder.date);
        const dateOpts = { year: 'numeric', month: 'long', day: 'numeric' };
        document.getElementById('psOrderDate').textContent = dateObj.toLocaleDateString('en-US', dateOpts);
        
        document.getElementById('psPaymentMethod').textContent = currentOrder.paymentMethod === 'card' ? 'Credit / Debit Card' : 
                                                                  currentOrder.paymentMethod === 'upi' ? 'UPI' : 'Cash on Delivery';

        // Customer Info
        document.getElementById('psCustomerName').textContent = \`\${currentOrder.customer.firstName} \${currentOrder.customer.lastName}\`;
        document.getElementById('psCustomerEmail').textContent = currentOrder.customer.email;
        document.getElementById('psCustomerPhone').textContent = currentOrder.customer.phone;

        // Shipping Address
        const addr = currentOrder.shippingAddress;
        let addrHtml = \`\${addr.address}<br>\`;
        if (addr.apartment) addrHtml += \`\${addr.apartment}<br>\`;
        addrHtml += \`\${addr.city}, \${addr.state}, \${addr.zip}<br>\${addr.country}\`;
        document.getElementById('psAddress').innerHTML = addrHtml;

        // Delivery calculation
        document.getElementById('psDeliveryMethod').textContent = \`\${currentOrder.deliveryMethod} Delivery\`;
        document.getElementById('psDeliveryDate').textContent = calculateDeliveryDate(dateObj, currentOrder.deliveryMethod);

        // Render Items
        const itemsContainer = document.getElementById('psItemsList');
        itemsContainer.innerHTML = '';
        
        currentOrder.items.forEach(item => {
            const product = products.find(p => p.id === item.id);
            if (!product) return;
            
            const lineTotal = product.price * item.quantity;

            itemsContainer.innerHTML += \`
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

        // Totals
        const t = currentOrder.totals;
        document.getElementById('psSubtotal').textContent = \`$\${t.rawSubtotal.toFixed(2)}\`;
        
        if (t.discountAmount > 0) {
            document.getElementById('psDiscountRow').classList.remove('d-none');
            document.getElementById('psDiscountAmount').textContent = \`-$\${t.discountAmount.toFixed(2)}\`;
        }
        
        document.getElementById('psShipping').textContent = t.shippingCost === 0 ? 'Free' : \`$\${t.shippingCost.toFixed(2)}\`;
        document.getElementById('psTax').textContent = \`$\${t.taxAmount.toFixed(2)}\`;
        document.getElementById('psTotal').textContent = \`$\${t.grandTotal.toFixed(2)}\`;
    }

    function calculateDeliveryDate(baseDate, method) {
        const minDays = method === 'express' ? 1 : 3;
        const maxDays = method === 'express' ? 2 : 5;
        
        const minDate = new Date(baseDate);
        minDate.setDate(minDate.getDate() + minDays);
        
        const maxDate = new Date(baseDate);
        maxDate.setDate(maxDate.getDate() + maxDays);
        
        const opts = { month: 'short', day: 'numeric' };
        return \`\${minDate.toLocaleDateString('en-US', opts)} - \${maxDate.toLocaleDateString('en-US', opts)}\`;
    }

    // ==================================================
    // ACTIONS
    // ==================================================
    function bindEvents() {
        const printBtn = document.getElementById('printBtn');
        const downloadBtn = document.getElementById('downloadBtn');

        if (printBtn) {
            printBtn.addEventListener('click', () => {
                window.print();
            });
        }

        if (downloadBtn) {
            downloadBtn.addEventListener('click', downloadInvoice);
        }
    }

    function downloadInvoice() {
        if (!currentOrder) return;

        const dateObj = new Date(currentOrder.date);
        const dateStr = dateObj.toLocaleDateString('en-US');

        // Build simple text invoice
        let txt = \`==================================================\\r\\n\`;
        txt += \`LUMERA SKIN - ORDER INVOICE\\r\\n\`;
        txt += \`==================================================\\r\\n\\r\\n\`;
        txt += \`Order ID: \${currentOrder.orderId}\\r\\n\`;
        txt += \`Date: \${dateStr}\\r\\n\\r\\n\`;
        
        txt += \`CUSTOMER INFO\\r\\n\`;
        txt += \`-------------\\r\\n\`;
        txt += \`Name: \${currentOrder.customer.firstName} \${currentOrder.customer.lastName}\\r\\n\`;
        txt += \`Email: \${currentOrder.customer.email}\\r\\n\`;
        txt += \`Phone: \${currentOrder.customer.phone}\\r\\n\\r\\n\`;

        txt += \`SHIPPING ADDRESS\\r\\n\`;
        txt += \`----------------\\r\\n\`;
        const addr = currentOrder.shippingAddress;
        txt += \`\${addr.address} \${addr.apartment ? addr.apartment : ''}\\r\\n\`;
        txt += \`\${addr.city}, \${addr.state} \${addr.zip}\\r\\n\`;
        txt += \`\${addr.country}\\r\\n\\r\\n\`;

        txt += \`ORDER ITEMS\\r\\n\`;
        txt += \`-----------\\r\\n\`;
        
        currentOrder.items.forEach(item => {
            const product = products.find(p => p.id === item.id);
            if (product) {
                const lineTotal = product.price * item.quantity;
                txt += \`- \${product.name} (x\${item.quantity}) = $\${lineTotal.toFixed(2)}\\r\\n\`;
            }
        });

        txt += \`\\r\\n\`;
        const t = currentOrder.totals;
        txt += \`Subtotal: $\${t.rawSubtotal.toFixed(2)}\\r\\n\`;
        if (t.discountAmount > 0) {
            txt += \`Discount: -$\${t.discountAmount.toFixed(2)}\\r\\n\`;
        }
        txt += \`Shipping: \${t.shippingCost === 0 ? 'Free' : '$'+t.shippingCost.toFixed(2)}\\r\\n\`;
        txt += \`Tax:      $\${t.taxAmount.toFixed(2)}\\r\\n\`;
        txt += \`==================================================\\r\\n\`;
        txt += \`GRAND TOTAL: $\${t.grandTotal.toFixed(2)}\\r\\n\`;
        txt += \`==================================================\\r\\n\`;

        // Create Blob and Download
        const blob = new Blob([txt], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = \`Invoice_\${currentOrder.orderId}.txt\`;
        document.body.appendChild(a);
        a.click();
        
        // Cleanup
        setTimeout(() => {
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        }, 100);
    }

    // Initialize
    init();
});
`;

fs.writeFileSync('assets/js/payment-success.js', jsContent);
console.log("payment-success.js generated.");
