const fs = require('fs');

const cssToAppend = `
/* ==========================================================================
   Shop Page Styles
   ========================================================================== */
.shop-filters h6 {
    font-size: 0.9rem;
    letter-spacing: 0.05em;
}

.filter-link {
    font-size: 0.9rem;
    transition: color 0.3s ease;
}

.filter-link:hover {
    color: var(--primary-color) !important;
}

.filter-checkboxes .form-check-input {
    border-radius: 4px;
    border-color: #ccc;
    cursor: pointer;
}

.filter-checkboxes .form-check-input:checked {
    background-color: var(--primary-color);
    border-color: var(--primary-color);
}

.filter-checkboxes .form-check-label {
    font-size: 0.85rem;
    cursor: pointer;
}

/* Custom Range Slider */
.form-range::-webkit-slider-thumb {
    background: var(--primary-color);
}
.form-range::-moz-range-thumb {
    background: var(--primary-color);
}
.form-range::-ms-thumb {
    background: var(--primary-color);
}

.filter-radios .form-check-input {
    cursor: pointer;
}
.filter-radios .form-check-input:checked {
    background-color: var(--primary-color);
    border-color: var(--primary-color);
}

.product-card {
    transition: transform 0.3s ease, box-shadow 0.3s ease;
    border: 1px solid rgba(0,0,0,0.03) !important;
}

.product-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 15px 40px rgba(0,0,0,0.08) !important;
}

.product-item:hover .product-actions-overlay {
    opacity: 1 !important;
}

.product-img-main {
    transition: transform 0.8s ease;
}

.product-item:hover .product-img-main {
    transform: scale(1.05);
}

.wishlist-btn:hover {
    background-color: #f8f9fa !important;
    transform: scale(1.1);
}

/* Quick View Modal Customization */
#quickViewModal .modal-content {
    border-radius: 20px;
}
`;

fs.appendFileSync('assets/css/style.css', cssToAppend);
console.log("CSS appended.");
