# PR2 — Quick Sell Create Invoice: Form + Validation + Live Preview + Totals

## Summary

This PR implements the full create invoice page with:

- Real form with buyer info, line items, tax & shipping
- Live validation with inline errors
- Live preview that updates as user types
- Pricing/totals engine matching blueprint exactly
- Mock artwork picker with 3 hardcoded artworks

## Files Created

### Types

1. **`types/quickSellDraft.ts`**
   - `QuickSellInvoiceDraft` - main form data type
   - `ArtworkLineItem` | `CustomLineItem` union type
   - `BuyerInfo`, `Money`, `InvoiceTotals`
   - Helper functions: `createCustomLineItem()`, `createArtworkLineItem()`
   - Default values: `defaultBuyerInfo`, `defaultInvoiceDraft`

2. **`types/quickSellValidation.ts`**
   - `validateLineItem()` - validates single item (price >= 0, qty >= 1, discount 0-100)
   - `validateBuyerInfo()` - validates email format if provided
   - `validateTaxSettings()` - validates tax/shipping numbers
   - `validateInvoiceDraft()` - full validation returning errors array
   - `canSubmitDraft()` - quick check for submit button state

3. **`types/index.ts`** - barrel export

### Utils

4. **`utils/pricing.ts`**
   - `calculateItemTotal()` - item price after discount
   - `calculateItemDiscount()` - item discount amount
   - `calculateInvoiceTotals()` - full invoice totals per blueprint:
     - Subtotal: Sum of (price × quantity)
     - Discount: Sum of item discounts
     - Tax: Applied to (Subtotal - Discount + Shipping)
     - Total: Subtotal - Discount + Shipping + Tax
   - `formatMoney()` - USD currency formatting
   - `roundToTwoDecimals()` - currency rounding

### Mocks

5. **`mocks/mockArtworks.ts`** - 3 hardcoded artworks for picker

### Components (create/)

6. **`components/create/QuickSellCustomItemRow.tsx`**
   - Editable title, price, discount, quantity
   - Remove button
   - Inline validation errors
   - Item total display

7. **`components/create/QuickSellArtworkItemRow.tsx`**
   - Artwork image, name, artist
   - Editable price, discount, quantity
   - Remove button
   - Inline validation errors
   - Item total display

8. **`components/create/QuickSellArtworkPickerModal.tsx`**
   - Dialog with 3 mock artworks
   - Click to select and add to invoice

9. **`components/create/QuickSellOrderSummary.tsx`**
   - Subtotal, Discount, Shipping, Tax, Total
   - Conditional display based on settings

10. **`components/create/QuickSellInvoicePreview.tsx`**
    - Artist info section
    - Buyer info (or placeholder)
    - Items list with images
    - Order summary
    - Payment methods footer

11. **`components/create/QuickSellInvoiceForm.tsx`**
    - Buyer Information section (name, email, message)
    - Items section with add artwork/custom buttons
    - Tax toggle + percent input
    - Shipping toggle + fee input
    - Field validation with error messages

### Updated Files

12. **`views/QuickSellCreateInvoicePageView.tsx`**
    - Uses real form state with `useState`
    - Calculates totals on draft change
    - Validates draft for submit button
    - Passes draft to form and preview components

13. **`components/layout/QuickSellFooter.tsx`**
    - Added `isTakePaymentDisabled` prop
    - Button always visible, disabled when invalid

14. **`components/QuickSellCreateInvoiceLayout.tsx`**
    - Added `isTakePaymentDisabled` prop passthrough

## Pricing Logic (Per Blueprint 05_QUICK_SELL_PRICING_TOTALS.md)

```typescript
// Subtotal: Sum of all item prices (price × quantity)
subtotal = Σ(item.price × item.quantity)

// Discount: Sum of all item discounts
discountTotal = Σ(item.price × item.quantity × item.discountPercent / 100)

// Shipping: 0 if artist handles, otherwise shippingFee
shipping = isArtistHandlesShipping ? 0 : shippingFee

// Taxable Amount
taxableAmount = subtotal - discountTotal + shipping

// Tax: Applied to taxable amount
tax = isApplySalesTax ? (taxableAmount × taxPercent / 100) : 0

// Total
total = subtotal - discountTotal + shipping + tax
```

## Validation Rules

### Line Items

- ✅ At least 1 item required
- ✅ Price >= 0
- ✅ Quantity >= 1
- ✅ Discount between 0-100
- ✅ Custom items require title

### Buyer Info

- ✅ Email format validation (if provided)
- ✅ Name, phone, message optional

### Tax & Shipping

- ✅ Tax percent 0-100
- ✅ Shipping fee >= 0

## Manual Test Checklist

### Test 1: Add Custom Item → Totals Update

1. Open `/artist/invoices/create`
2. Click "Add Custom Item"
3. Enter title: "Test Item"
4. Enter price: 100
5. **Expected:** Preview shows item, Subtotal = $100.00, Total = $100.00
6. Change quantity to 2
7. **Expected:** Subtotal = $200.00, Total = $200.00
8. Add discount: 10%
9. **Expected:** Discount = $20.00, Total = $180.00

### Test 2: Add Artwork Item → Preview Shows

1. Click "Add Artwork"
2. Select "Sunset Dreams" ($1,500)
3. **Expected:** Preview shows artwork with image, name, artist
4. **Expected:** Subtotal = $1,500.00

### Test 3: Invalid Discount/Price → Error Shown

1. Add custom item
2. Enter price: -50
3. **Expected:** Red error "Price must be 0 or greater"
4. Enter price: 100, discount: 150
5. **Expected:** Red error "Discount must be between 0 and 100"

### Test 4: Empty Items → Submit Disabled

1. Fresh page load (no items)
2. **Expected:** "Take Payment" button is disabled (grayed out)
3. **Expected:** Red error box "At least one item is required"

### Test 5: Responsive Layout

1. Desktop (>1024px): 2 columns side by side
2. Mobile (<1024px): Columns stacked vertically
3. Preview column sticky on desktop scroll

### Test 6: Tax & Shipping Controls

1. Toggle "Apply Sales Tax" on
2. Enter tax rate: 8%
3. Add item $100
4. **Expected:** Tax = $8.00, Total = $108.00
5. Toggle "Artist Handles Shipping" off
6. Enter shipping fee: 15
7. **Expected:** Shipping = $15.00, Tax = $9.20 (recalculated), Total = $124.20

### Test 7: Buyer Info in Preview

1. Enter buyer name: "John Doe"
2. Enter email: "john@example.com"
3. **Expected:** Preview shows buyer info section

### Test 8: Form Flow

1. Add valid item
2. Click "Take Payment"
3. **Expected:** Navigates to checkout page with success message

## Architecture Decisions

1. **No external validation library** - Uses manual validation for lighter bundle
2. **Local component state** - Per blueprint, form state not persisted on refresh
3. **Live updates via callbacks** - Form notifies parent on every change
4. **Memoized calculations** - `useMemo` for totals and validation
5. **Controlled components** - All inputs controlled by draft state

## Dependencies Used

- `react` - hooks (useState, useCallback, useMemo)
- `next/router` - navigation
- `lucide-react` - icons (Trash2, Plus, Image, FileText)
- `@shared/components/ui/*` - Button, Input, Textarea, Switch, Label, Dialog

## Notes

- NO API calls in this PR (per requirements)
- Mock artworks have placeholder images
- "Save Draft" and "Send to Buyer" show mock alerts
- "Take Payment" navigates to mock checkout route
