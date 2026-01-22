# Quick Sell Layout Update - Upload Inventory Pattern

## Thay đổi

Đã cập nhật layout của trang Quick Sell để giống với trang Upload Inventory:

- ❌ Không còn SiteHeader
- ❌ Không còn SiteFooter
- ❌ Không còn Sidebar
- ✅ Custom header riêng (fixed top)
- ✅ Custom footer riêng (fixed bottom) cho create page
- ✅ Full-screen layout

## Files Created

### Layout Components

1. **`components/layout/QuickSellHeader.tsx`**
   - Fixed top header
   - Centered title
   - Close button (X) navigate về /inventory
   - Background: white
   - Height: 60px (mobile), 80px (desktop)

2. **`components/layout/QuickSellFooter.tsx`**
   - Fixed bottom footer
   - Left: Cancel, Save Draft buttons
   - Right: Send to Buyer, Take Payment buttons
   - Height: 60px (mobile), 80px (desktop)

### Updated Layouts

3. **`components/QuickSellCreateInvoiceLayout.tsx`**
   - Full-screen với QuickSellHeader + QuickSellFooter
   - Background: #FDFDFD (giống upload)
   - Padding top/bottom để tránh overlap với fixed header/footer
   - 2-column grid (responsive)

4. **`components/QuickSellCheckoutLayout.tsx`**
   - Full-screen với QuickSellHeader only
   - No footer (checkout không cần footer nav)
   - Background: #FDFDFD

### Updated Views

5. **`views/QuickSellCreateInvoicePageView.tsx`**
   - Removed internal header rendering
   - Added handlers: onCancel, onSaveDraft, onSendToBuyer, onTakePayment
   - Pass handlers to layout component

6. **`views/QuickSellCheckoutPageView.tsx`**
   - Removed duplicate header rendering
   - Keep custom header section (invoice status/view toggle)

### Updated Pages

7. **`pages/artist/invoices/create.tsx`**
   - ❌ Removed: `import { SidebarLayout }`
   - ✅ Changed: `CreateInvoiceRoute.getLayout = (page) => page`
   - No layout wrapper - full screen

8. **`pages/artist/invoices/checkout/[invoiceCode]/index.tsx`**
   - ❌ Removed: `import { SidebarLayout }`
   - ✅ Changed: `CheckoutInvoiceRoute.getLayout = (page) => page`
   - No layout wrapper - full screen

## Visual Structure

### Create Invoice Page

```
┌─────────────────────────────────────┐
│  QuickSellHeader (fixed top)        │
│  "Create Invoice"              [X]  │
├─────────────────────────────────────┤
│                                     │
│  ┌──────────┐    ┌──────────┐      │
│  │  Form    │    │ Preview  │      │
│  │  (Left)  │    │ (Right)  │      │
│  └──────────┘    └──────────┘      │
│                                     │
├─────────────────────────────────────┤
│  QuickSellFooter (fixed bottom)     │
│  [Cancel] [Save]  [Send] [Payment]  │
└─────────────────────────────────────┘
```

### Checkout Page

```
┌─────────────────────────────────────┐
│  QuickSellHeader (fixed top)        │
│  "Invoice Checkout"            [X]  │
├─────────────────────────────────────┤
│  Invoice Status Header              │
│  [Artist View] [Buyer View]         │
├─────────────────────────────────────┤
│                                     │
│  Content Area                       │
│  (Artist or Buyer view)             │
│                                     │
│                                     │
└─────────────────────────────────────┘
```

## Styling Details

### Colors (Match Upload Inventory)

- Background: `#FDFDFD` (very light gray)
- Text: `#191414` (almost black)
- Border: `border-black/10` (10% black)
- Header/Footer: `bg-white`

### Spacing

- Header height: 60px (mobile), 80px (desktop)
- Footer height: 60px (mobile), 80px (desktop)
- Content padding top: 80px (mobile), 100px (desktop)
- Content padding bottom: 100px (mobile), 120px (desktop)

### Buttons (Footer)

- Rounded: `rounded-full`
- Height: 40px (mobile), 44px (desktop)
- Primary button: `bg-blue-600 text-white`
- Secondary buttons: `border-black/10 text-[#191414]`

## Test Checklist

### Create Invoice Page

- [ ] No SiteHeader visible
- [ ] No Sidebar visible
- [ ] Custom header shows "Create Invoice" với X button
- [ ] Click X button → navigate to /inventory
- [ ] Footer shows 4 buttons: Cancel, Save Draft, Send to Buyer, Take Payment
- [ ] Background color là #FDFDFD
- [ ] 2-column layout responsive

### Checkout Page

- [ ] No SiteHeader visible
- [ ] No Sidebar visible
- [ ] Custom header shows "Invoice Checkout" với X button
- [ ] Invoice status header shows below main header
- [ ] No footer (checkout doesn't need footer navigation)
- [ ] Background color là #FDFDFD
- [ ] Content responsive

## Notes

- Pattern hoàn toàn giống Upload Inventory page
- Header và Footer đều fixed position
- Content có padding để tránh overlap
- Close button navigate về /inventory (có thể thay đổi trong PR2)
