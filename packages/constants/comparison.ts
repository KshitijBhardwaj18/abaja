// Shared layout constants for supplier quote-comparison grids (both the
// requisition RFQ comparison and the freight comparison reuse these row/
// confirm heights). Header height is intentionally NOT unified here - see
// COMPARISON_HEADER_HEIGHT usage in shipments.ts vs the requisition module's
// own header height constant, which differ because their card headers hold
// different content.
export const COMPARISON_ROW_HEIGHT = 44;
export const COMPARISON_CONFIRM_HEIGHT = 56;
export const COMPARISON_HEADER_HEIGHT = 80;
