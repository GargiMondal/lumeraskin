const fs = require('fs');

const cssToAppend = `
/* ==========================================================================
   Product Details Page Styles
   ========================================================================== */
.thumbnail-item {
    transition: border-color 0.3s ease;
}

.thumbnail-item:hover {
    border-color: #333 !important;
}

/* Tabs */
.custom-tab {
    border-bottom: 2px solid transparent;
    transition: all 0.3s ease;
}

.custom-tab.active-tab {
    border-bottom-color: var(--primary-color) !important;
}

.custom-tab:hover {
    color: var(--primary-color) !important;
}

/* Review Breakdown */
.rating-breakdown .progress {
    overflow: hidden;
}

.rating-breakdown .progress-bar {
    transition: width 0.6s ease;
}

.review-card {
    transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.review-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 20px rgba(0,0,0,0.04) !important;
}

/* Breadcrumb overriding for elegance */
#productBreadcrumb a:hover {
    color: var(--primary-color) !important;
}
`;

fs.appendFileSync('assets/css/style.css', cssToAppend);
console.log("Product CSS appended.");
