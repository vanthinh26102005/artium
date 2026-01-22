# PR5 — Payment Adapter (Mock) & Final Polish

## Summary

This PR structures the Quick Sell payment flow using an Adapter pattern, preparing the codebase for real Stripe integration while keeping a fully functional mock flow. It handles redirect-based payment flows, return URL parameters, and provides a polished "Paid State" UI.

## Files Created

### Payment Layer (New)

1. **`src/@domains/quick-sell/payments/types.ts`**
   - Defines strict types for payment providers, intents, and confirmation results.
   - Future-proof for proper Stripe/PayPal integration.

2. **`src/@domains/quick-sell/payments/paymentAdapter.ts`**
   - `QuickSellPaymentAdapter` interface.
   - Methods: `createPaymentIntent`, `confirmPayment`.

3. **`src/@domains/quick-sell/payments/mockPaymentAdapter.ts`**
   - Implements the adapter with simulated delays and redirects.
   - Handles `confirmPayment` by "redirecting" (reloading) with success params.

### Components

4. **`src/@domains/quick-sell/components/checkout/QuickSellPaymentForm.tsx`**
   - Replaces `QuickSellPaymentSimulator`.
   - Uses `mockPaymentAdapter` to execute payment.
   - Handles processing states and errors more robustly.

5. **`src/@domains/quick-sell/components/checkout/QuickSellPaidState.tsx`**
   - Dedicated success screen.
   - Features: Success animation, Order Summary, Receipt download (mock), Next steps.

## Files Modified

6. **`src/@domains/quick-sell/views/QuickSellCheckoutPageView.tsx`**
   - Integrated `QuickSellPaymentForm` and `QuickSellPaidState`.
   - Added logic to handle URL query params: `redirect_status`, `pending`, `payment_intent`.
   - Implemented "Polling" simulation when `pending=true`.

---

## Payment Flow (Mock Mode)

1. **User clicks "Pay $X.XX"**
   - `QuickSellPaymentForm` calls `adapter.createPaymentIntent`.
   - Adapter waits 1s, returns mock client secret.

2. **User confirms payment**
   - Form calls `adapter.confirmPayment({ returnUrl: ... })`.
   - Adapter constructs URL with `redirect_status=succeeded&pending=true`.
   - Adapter performs `window.location.href = url`.

3. **Redirect handling**
   - Page reloads with `pending=true`.
   - View shows full-screen spinner "Processing Payment".
   - `useEffect` detects pending state, calls `updateInvoiceStatus(..., 'PENDING')`.
   - Simulation waits 2.5s, updates status to `PAID`.
   - Router replaces URL (removes params).
   - View renders `QuickSellPaidState`.

---

## Manual Test Checklist

| Step | Action | Expected Result |
|Mz|------|-----------------|
| 1 | **Create Invoice** | Go to `/artist/invoices/create`, create new invoice. | Redirects to checkout (Artist View). |
| 2 | **Switch to Buyer** | Click "Preview as Buyer" or append `?buyer=true`. | Shows Buyer Form. Status: UNPAID. |
| 3 | **Enter Address** | Fill valid US address. | Shipping/Tax calculated. "Pay" button enabled. |
| 4 | **Pay** | Click "Pay Now". | "Processing" on button → Full page reload. |
| 5 | **Redirect/Pending** | Page reloads with `pending=true`. | Full screen spinner "Processing Payment". |
| 6 | **Success** | Wait ~3 seconds. | Spinner disappears. Shows "Payment Complete" screen. |
| 7 | **Persistence** | Refresh page. | Still shows "Payment Complete". |
| 8 | **Failure Test** | Manually append `?buyer=true&redirect_status=failed` to URL. | Shows red "Payment Failed" banner. Form accessible. |

---

## Future Stripe Integration Steps

1. Install `@stripe/stripe-js` and `@stripe/react-stripe-js`.
2. Create `StripePaymentAdapter.ts` implementing `QuickSellPaymentAdapter`.
3. Calls real Stripe API endpoints (to be built in BE).
4. Swap `mockPaymentAdapter` for `stripePaymentAdapter` in `QuickSellPaymentForm.tsx`.
