# PR3 — Create Invoice API Integration + Redirect

## Summary

This PR wires the Create Invoice form submit to the backend API and redirects to the checkout page on success.

## Files Created

### API Layer

1. **`src/@shared/apis/invoiceApis.ts`**
   - `createQuickSellInvoice(payload)` - POST /store/sale/invoice
   - `getInvoiceByCode(invoiceCode)` - GET /store/sale/invoice/code/{invoiceCode}
   - `deleteInvoice(id)` - DELETE /store/sale/invoice/{id}
   - Types: `CreateInvoiceRequest`, `CreateInvoiceResponse`, `InvoiceResponse`

### Payload Mapping

2. **`src/@domains/quick-sell/utils/mapCreateInvoicePayload.ts`**
   - Converts `QuickSellInvoiceDraft` → `CreateInvoiceRequest`
   - Separates artworks and custom items
   - Sets `isQuickSell: true`
   - Debug logging in development mode

### Hook Wrapper

3. **`src/@domains/quick-sell/hooks/useCreateQuickSellInvoice.ts`**
   - `createInvoice(draft)` - async function to create invoice
   - `isLoading` - loading state
   - `error` - error state
   - `reset()` - clear error state

## Files Modified

### Layout

4. **`src/@domains/quick-sell/components/QuickSellCreateInvoiceLayout.tsx`**
   - Added `isLoading` prop passthrough

### View

5. **`src/@domains/quick-sell/views/QuickSellCreateInvoicePageView.tsx`**
   - Integrated `useCreateQuickSellInvoice` hook
   - Added error banner with dismiss
   - Redirect on success: `/artist/invoices/checkout/{invoiceCode}?quickSellInvoiceJustCreated=true`
   - Loading state disables buttons

---

## API Flow

```
User clicks "Take Payment"
        ↓
Validate draft (PR2 validation)
        ↓
Map draft → API payload (mapCreateInvoicePayload)
        ↓ (debug log in dev)
POST /store/sale/invoice
        ↓
        ├── Success → redirect to checkout
        └── Error → show error banner
```

---

## Request Payload Format

Per blueprint `06_QUICK_SELL_API_CONTRACT.md`:

```typescript
{
  artworks: [
    { id: "artwork-123", price: 1500, discountPercent: 10 }
  ],
  customItems: [
    { title: "Framing", price: 200, discountPercent: 0 }
  ],
  collector: {
    name: "John Doe",
    email: "john@example.com",
    message: "Looking forward to this piece!"
  },
  isQuickSell: true,
  isApplySalesTax: true,
  taxPercent: 8,
  taxZipcode: "10001"
}
```

---

## Response Format

```typescript
{
  invoiceCode: "INV-2024-001",
  totalAmount: 1710,
  invoiceItems: [
    { id: "...", type: "cohart-artwork", salePrice: 1500, discountPercentage: 10 }
  ]
}
```

---

## Authentication

- Uses existing `useAuthStore` for access token
- `apiClient.ts` automatically adds `Authorization: Bearer <token>` header
- No new auth code needed

---

## How to Test

### Prerequisites

1. Set environment variable:

   ```bash
   # .env.local
   NEXT_PUBLIC_API_URL=http://localhost:3000/api  # or your API URL
   ```

2. Start dev server:

   ```bash
   cd FE/artium-web
   npm run dev
   ```

3. Login to obtain access token (use existing login flow)

### Test Flow

#### Test 1: Successful Create → Redirect

1. Navigate to `/artist/invoices/create`
2. Add at least one item (artwork or custom)
3. Click "Take Payment" button
4. **Expected:**
   - Loading state shows (button disabled)
   - On success: redirect to `/artist/invoices/checkout/{invoiceCode}?quickSellInvoiceJustCreated=true`
   - Console shows payload in development

#### Test 2: API Error Handling

1. Navigate to `/artist/invoices/create`
2. Add an item
3. Disconnect network or use invalid token
4. Click "Take Payment"
5. **Expected:**
   - Error banner appears with message
   - Button returns to enabled state
   - User can dismiss error

#### Test 3: Verify Payload

1. Open browser DevTools → Network tab
2. Create invoice with:
   - 1 artwork item (price: $100, 10% discount)
   - 1 custom item (title: "Test", price: $50)
   - Enable tax: 8%
   - Buyer: name, email
3. Click "Take Payment"
4. **Expected Network Request:**
   ```json
   POST /store/sale/invoice
   {
     "artworks": [{ "id": "...", "price": 100, "discountPercent": 10 }],
     "customItems": [{ "title": "Test", "price": 50, "discountPercent": 0 }],
     "collector": { "name": "...", "email": "..." },
     "isQuickSell": true,
     "isApplySalesTax": true,
     "taxPercent": 8
   }
   ```

#### Test 4: Authorization Header

1. Check Network request headers
2. **Expected:** `Authorization: Bearer <token>` present

---

## Manual Test Checklist

| Test              | Action                  | Expected             |
| ----------------- | ----------------------- | -------------------- |
| ✅ Valid submit   | Add item → Take Payment | Redirect to checkout |
| ✅ Loading state  | Click Take Payment      | Button shows loading |
| ✅ Error display  | API fails               | Error banner appears |
| ✅ Error dismiss  | Click dismiss           | Banner disappears    |
| ✅ Payload format | Check network           | Matches API contract |
| ✅ Auth header    | Check request           | Bearer token present |
| ✅ Debug log      | Check console (dev)     | Payload logged       |

---

## Notes

- No payment implementation in this PR (per requirements)
- Checkout page already exists from PR1
- Debug logging only in `NODE_ENV === 'development'`
- Save Draft / Send to Buyer remain mocked (future PRs)

---

## Dependencies

- Uses existing `apiClient.ts` for HTTP requests
- Uses existing `useAuthStore` for authentication
- No new packages required
