const fs = require('fs');

const cssToAppend = `
/* ==========================================================================
   Print Styles (Order Success Page)
   ========================================================================== */
.print-only {
    display: none !important;
}

@media print {
    /* Hide everything we don't want printed */
    .site-header, 
    .site-footer, 
    .no-print,
    #errorState {
        display: none !important;
    }

    /* Show elements meant specifically for print */
    .print-only {
        display: block !important;
    }

    /* Clean up the layout for paper */
    body, .payment-success-main, main {
        background-color: white !important;
        margin: 0 !important;
        padding: 0 !important;
    }

    .border-print {
        border: 1px solid #ddd !important;
        box-shadow: none !important;
        padding: 20px !important;
        margin-bottom: 20px !important;
        page-break-inside: avoid;
    }
    
    .col-lg-6, .col-lg-5 {
        width: 100% !important;
        max-width: 100% !important;
        flex: 0 0 100% !important;
    }

    /* Disable scrolling on items list */
    #psItemsList {
        max-height: none !important;
        overflow: visible !important;
    }
}
`;

fs.appendFileSync('assets/css/style.css', cssToAppend);
console.log("Print CSS appended.");
