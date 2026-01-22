# PR4 — Checkout UX Polish + Shipping/Tax Simulator + Invoice Status Simulation

## Summary

This PR makes the Checkout page feel real with:

- Artist vs Buyer mode (query-driven)
- Payment status simulation (UNPAID → PENDING → PAID)
- Shipping & Tax calculation based on address
- LocalStorage persistence
- Loading skeleton, not found state, validation

## Files Created

### Types

1. **`types/checkoutTypes.ts`**
   - `InvoicePaymentStatus`: 'UNPAID' | 'PENDING' | 'PAID'
   - `CheckoutBuyerAddress`: Contact + shipping address fields
   - `CheckoutInvoice`: Invoice with items, totals, status
   - `CheckoutDraft`: Address + calculated shipping/tax

### Utils

2. **`utils/mockPricingServices.ts`**
   - `calculateMockShipping(address, subtotal)`: Deterministic shipping calc
   - `calculateMockTax(zipCode, state, subtotal, shipping)`: US state tax rates
   - 50+ US state tax rates (OR, NH, MT, DE, AK have 0%)
   - Free shipping over $500 domestic

3. **`utils/checkoutStorage.ts`**
   - `saveInvoiceToStorage(invoice)`: Persist to localStorage
   - `getInvoiceFromStorage(invoiceCode)`: Retrieve invoice
   - `updateInvoiceStatus(code, status)`: Change status
   - `saveCheckoutDraft(code, draft)`: Save buyer address draft
   - `getCheckoutDraft(code)`: Retrieve address draft

### Components

4. **`components/checkout/QuickSellCheckoutStatusBanner.tsx`**
   - UNPAID: Amber "Awaiting Payment" banner
   - PENDING: Blue spinner "Processing Payment"
   - PAID: Green checkmark "Payment Complete"

5. **`components/checkout/QuickSellArtistSharePanel.tsx`**
   - Copy link button with feedback
   - QR code placeholder
   - "Preview as Buyer" opens new tab
   - "Enter Payment for Buyer" button

6. **`components/checkout/QuickSellBuyerAddressForm.tsx`**
   - Contact info: First/Last name, Email, Phone
   - Shipping: Address, City, State (dropdown), ZIP, Country
   - Inline validation errors
   - `validateBuyerAddress()` helper

7. **`components/checkout/QuickSellPaymentSimulator.tsx`**
   - Mock credit card display
   - "Pay $X.XX" button (disabled until valid)
   - Processing spinner state
   - Paid success state with next steps

8. **`components/checkout/QuickSellCheckoutOrderSummary.tsx`**
   - Items list with images
   - Subtotal, Discount, Shipping, Tax (%), Total

### Updated Files

9. **`views/QuickSellCheckoutPageView.tsx`** - Complete rewrite
   - Artist/Buyer mode from `?buyer=true` query
   - Hydrates invoice from localStorage
   - Calculates shipping/tax on address change
   - Payment simulation flow
   - Loading skeleton, Not Found state

10. **`hooks/useCreateQuickSellInvoice.ts`**
    - Saves created invoice to localStorage

11. **`pages/artist/invoices/checkout/[invoiceCode]/index.tsx`**
    - Passes `isBuyerMode` and `isPending` from query

---

## Query Parameters

| Param                         | Value  | Behavior                                   |
| ----------------------------- | ------ | ------------------------------------------ |
| `buyer`                       | `true` | Shows buyer checkout form                  |
| `pending`                     | `true` | Shows processing, then transitions to PAID |
| `quickSellInvoiceJustCreated` | `true` | Shows success banner                       |

---

## Status Flow

```
Create Invoice → Save to localStorage (status: UNPAID)
        ↓
Checkout Page loads → Hydrate from localStorage
        ↓
Buyer clicks "Pay Now" → status: PENDING
        ↓
Simulate 2-4s delay → status: PAID
        ↓
Show payment complete screen
```

---

## Shipping Calculation Rules

```typescript
// Domestic (US)
if subtotal >= $500 → FREE shipping
else → BASE $15 + $5 per $100, MAX $75

// International
BASE $50 + $10 per $100, MAX $200
```

---

## Tax Calculation Rules

- Uses actual US state sales tax rates
- Some states have 0% (OR, NH, MT, DE, AK)
- NYC ZIP 10xxx adds 0.5% local
- LA County (90xxx, 91xxx) adds 2.25% local
- Chicago (606xx) adds 4% local

---

## LocalStorage Keys

| Key                                           | Content                         |
| --------------------------------------------- | ------------------------------- |
| `artium.quickSell.invoiceByCode.{code}`       | Full invoice object             |
| `artium.quickSell.checkoutDraftByCode.{code}` | Buyer address + calculated fees |

---

## Manual Test Checklist

### Test 1: Create Invoice → Checkout Shows UNPAID

1. Navigate to `/artist/invoices/create`
2. Add an item (e.g., custom item, price $100)
3. Click "Take Payment"
4. **Expected:**
   - Redirect to checkout page
   - Status banner shows "Awaiting Payment"
   - Artist view with Share panel

### Test 2: Copy Link Works

1. In Artist view, click "Copy Link"
2. **Expected:** Button shows "Copied!" briefly
3. Paste link - should contain `?buyer=true`

### Test 3: Buyer Mode - Address Updates Totals

1. Click "Preview as Buyer" or add `?buyer=true`
2. Fill in address with NY state, ZIP 10001
3. **Expected:**
   - Shipping calculates based on subtotal
   - Tax shows ~8.5% (NY + local)
   - Total updates in Order Summary

### Test 4: Pay Now → Pending → Paid

1. In Buyer mode, fill all required fields
2. Click "Pay $X.XX"
3. **Expected:**
   - Processing spinner shows
   - After 2-4 seconds, "Payment Complete" screen
   - Green success banner

### Test 5: Refresh Checkout → State Persists

1. After payment complete, refresh page
2. **Expected:** Still shows PAID state

### Test 6: Invalid Invoice Code → Not Found

1. Navigate to `/artist/invoices/checkout/INVALID-CODE`
2. **Expected:**
   - "Invoice not found" message
   - "Create New Invoice" link

### Test 7: Free Shipping Threshold

1. Create invoice with item $500+
2. Go to buyer checkout, enter US address
3. **Expected:** Shipping shows "Free"

### Test 8: Zero Tax States

1. Create invoice
2. Enter address with state: OR (Oregon)
3. **Expected:** Tax shows $0.00

---

## Address Validation Rules

| Field          | Required | Validation         |
| -------------- | -------- | ------------------ |
| First Name     | ✅       | Non-empty          |
| Last Name      | ✅       | Non-empty          |
| Email          | ✅       | Valid email format |
| Phone          | ❌       | -                  |
| Address Line 1 | ✅       | Non-empty          |
| Address Line 2 | ❌       | -                  |
| City           | ✅       | Non-empty          |
| State          | ✅       | Must select        |
| ZIP Code       | ✅       | Non-empty          |
| Country        | ✅       | Pre-selected (US)  |

---

## Notes

- No real Stripe integration (simulation only)
- No backend API calls (all mock)
- Data persists in localStorage (clears on browser clear)
- Debug: check `localStorage` in DevTools → Filter "artium.quickSell"
