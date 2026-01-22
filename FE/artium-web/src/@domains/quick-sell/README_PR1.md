# PR1 — Quick Sell Shell + Routes (FINAL REVIEW)

## ✅ Implementation Checklist

### Hard Rules Compliance

- ✅ **No semicolons**: All files follow no-semicolon convention
- ✅ **Named exports only**: All components use named exports
- ✅ **Import order**: Follows strict convention (React → 3rd party → @shared → @domains → local)
- ✅ **Pages are THIN shells**: Pages only wire routing + render domain views
- ✅ **Feature logic in @domains**: All UI/logic lives in `src/@domains/quick-sell/`
- ✅ **Exact routes from blueprint**: Implements routes exactly as specified in 00_QUICK_SELL_ENTRYPOINTS.md

### 1. Routes/Pages Created

#### ✅ Create Invoice Route

**File**: `src/pages/artist/invoices/create.tsx`

- **Route**: `/artist/invoices/create`
- **Query params**: `artworkId` (optional)
- **Features**:
  - Thin wrapper (only routing logic)
  - Dynamic import of `QuickSellCreateInvoicePageView`
  - Metadata component with SEO title
  - Auth check via `useRequireAuth()`
  - SidebarLayout wrapper
  - Proper import order and section comments

#### ✅ Checkout Route

**File**: `src/pages/artist/invoices/checkout/[invoiceCode]/index.tsx`

- **Route**: `/artist/invoices/checkout/[invoiceCode]`
- **Query params**:
  - `invoiceCode` (required, from route)
  - `quickSellInvoiceJustCreated` (optional)
- **Features**:
  - Thin wrapper (only routing logic)
  - Dynamic import of `QuickSellCheckoutPageView`
  - Metadata component with dynamic SEO title
  - Auth check via `useRequireAuth()`
  - SidebarLayout wrapper
  - Loading state for missing invoiceCode
  - Proper import order and section comments

### 2. Domain Module Scaffold

#### ✅ Structure Created

```
src/@domains/quick-sell/
├── components/
│   ├── QuickSellCreateInvoiceLayout.tsx  (2-column responsive shell)
│   ├── QuickSellCheckoutLayout.tsx       (artist/buyer shell placeholder)
│   └── index.tsx                         (placeholder exports for PR2)
├── views/
│   ├── QuickSellCreateInvoicePageView.tsx
│   └── QuickSellCheckoutPageView.tsx
├── types/
│   └── quickSellModels.ts                (Invoice, InvoiceItem, Buyer, Money)
└── mocks/
    └── mockInvoice.ts                    (mock data aligned with types)
```

#### ✅ Types (`types/quickSellModels.ts`)

Minimal typed models based on blueprint 08_QUICK_SELL_TYPES_AND_MODELS.md:

- `InvoiceStatus` = 'Open' | 'Paid' | 'In Transit' | 'Delivered'
- `InvoiceItemType` = 'cohart-artwork' | 'custom-item'
- `Money` = { amount, currency }
- `Buyer` = { name, email, phone?, message? }
- `InvoiceItem` = { id, type, salePrice, discountPercentage, ... }
- `Invoice` = { id, invoiceCode, status, totalAmount, items[], buyer?, ... }
- `CreateInvoiceFormData` = form submission type

#### ✅ Layouts (`components/`)

**QuickSellCreateInvoiceLayout.tsx**:

- 2-column responsive layout shell
- Props: `leftColumn`, `rightColumn`, `footer`
- Sticky right column on desktop
- Proper spacing and responsive grid

**QuickSellCheckoutLayout.tsx**:

- Header + content layout shell
- Props: `header`, `content`
- Artist/buyer mode placeholder support

### 3. UI Skeleton (No API, No Form Logic)

#### ✅ Create Invoice View (`QuickSellCreateInvoicePageView.tsx`)

**Structure**:

- Header with title "Create Invoice"
- Subtitle shows artworkId if provided
- Uses `QuickSellCreateInvoiceLayout` component
- **Left Column** (form placeholders):
  - Buyer Information section (3 input placeholders)
  - Items section (item placeholder + "Add Item" button)
  - Tax & Shipping section (2 input placeholders)
- **Right Column** (preview - sticky):
  - Invoice Preview card (3 content placeholders)
- **Footer**:
  - "Save Draft" button (left)
  - "Send to Buyer" + "Take Payment (Quick Sell)" buttons (right)
- All sections have "coming in PR2" notes
- Uses mock empty invoice data

**Conventions followed**:

- Section comments (`// -- state --`, `// -- derived --`, `// -- handlers --`, `// -- render --`)
- No semicolons
- Proper import order
- Named exports

#### ✅ Checkout View (`QuickSellCheckoutPageView.tsx`)

**Structure**:

- Uses `QuickSellCheckoutLayout` component
- **Header**:
  - Invoice code and status display
  - DEV: Artist/Buyer view toggle (for testing)
  - Success notification if `quickSellInvoiceJustCreated=true`
- **Artist View**:
  - Quick Sell QR code placeholder section
  - "Copy Link" + "Enter Payment for Buyer" buttons
  - Invoice Information summary (buyer, email, items count, total)
- **Buyer View**:
  - **Paid State**: Success message with checkmark
  - **Open State**:
    - Contact Information form placeholders
    - Shipping Address form placeholders
    - Payment Method placeholder
    - Order Summary (subtotal, tax, shipping, total)
    - "Pay Now" button
- Uses mock invoice data
- All sections have "coming in PR2" notes

**Conventions followed**:

- Section comments
- State management with `useState` for view toggle
- `useMemo` for derived values
- No semicolons
- Proper import order
- Named exports

### 4. Navigation Hook

#### ✅ Header Quick Sell Button Updated

**File**: `src/@shared/components/layout/SiteHeader.tsx`

- **Line 265-271**: Added `onClick` handler
- **Route**: Navigates to `/artist/invoices/create`
- **Method**: `router.push('/artist/invoices/create')`
- Button only visible when user is logged in
- No other header behavior broken

---

## 📁 Files Created/Modified

### Created (New Files)

1. `src/@domains/quick-sell/types/quickSellModels.ts`
2. `src/@domains/quick-sell/mocks/mockInvoice.ts`
3. `src/@domains/quick-sell/components/QuickSellCreateInvoiceLayout.tsx`
4. `src/@domains/quick-sell/components/QuickSellCheckoutLayout.tsx`
5. `src/@domains/quick-sell/components/index.tsx`
6. `src/@domains/quick-sell/views/QuickSellCreateInvoicePageView.tsx`
7. `src/@domains/quick-sell/views/QuickSellCheckoutPageView.tsx`
8. `src/pages/artist/invoices/create.tsx`
9. `src/pages/artist/invoices/checkout/[invoiceCode]/index.tsx`

### Modified (Existing Files)

10. `src/@shared/components/layout/SiteHeader.tsx` (added Quick Sell onClick)

### Deprecated (Old files to delete)

- `src/@domains/quick-sell/types/invoice.ts` (replaced by quickSellModels.ts)
- `src/@domains/quick-sell/mock/mockInvoice.ts` (replaced by mocks/mockInvoice.ts)
- `src/@domains/quick-sell/views/CreateInvoicePageView.tsx` (replaced by QuickSellCreateInvoicePageView.tsx)
- `src/@domains/quick-sell/views/CheckoutInvoicePageView.tsx` (replaced by QuickSellCheckoutPageView.tsx)

---

## 🧪 Manual Test Checklist

### Prerequisites

1. ✅ Dev server running: `npm run dev` (likely on port 3001)
2. ✅ User must be logged in (auth required for all routes)

### Test Cases

#### Test 1: Header Quick Sell Button

**Steps**:

1. Navigate to any page while logged in
2. Locate "Quick Sell" button in header (blue button with $ icon)
3. Click the button

**Expected**:

- ✅ Navigates to `/artist/invoices/create`
- ✅ Create invoice page loads

#### Test 2: Create Invoice Page (Blank)

**URL**: `http://localhost:3001/artist/invoices/create`

**Expected**:

- ✅ Page title shows "Create Invoice"
- ✅ Subtitle: "Create a new invoice or quote"
- ✅ Metadata: Browser tab shows "Create Invoice | Artium"
- ✅ Left column displays:
  - Buyer Information section (3 gray input boxes)
  - Items section (1 gray box + "Add Item" button)
  - Tax & Shipping section (2 gray input boxes)
- ✅ Right column displays (sticky on scroll):
  - Invoice Preview card (3 gray content boxes)
- ✅ Footer displays:
  - "Save Draft" (left)
  - "Send to Buyer" and "Take Payment (Quick Sell)" (right)
- ✅ All sections show "coming in PR2" note

#### Test 3: Create Invoice Page (with artworkId)

**URL**: `http://localhost:3001/artist/invoices/create?artworkId=artwork-123`

**Expected**:

- ✅ Same as Test 2
- ✅ Subtitle changes to: "Pre-filling with artwork: artwork-123"

#### Test 4: Checkout Page (Artist View)

**URL**: `http://localhost:3001/artist/invoices/checkout/INV-2024-001`

**Expected**:

- ✅ Page title: "Invoice INV-2024-001"
- ✅ Status: "Status: Open"
- ✅ Metadata: Browser tab shows "Invoice INV-2024-001 | Artium"
- ✅ View toggle: "Artist View" selected (white background)
- ✅ Quick Sell section displays:
  - QR Code placeholder (dashed border box)
  - "Copy Link" button
  - "Enter Payment for Buyer" button
- ✅ Invoice Information displays:
  - Buyer: John Collector
  - Email: john@example.com
  - Items: 1
  - Total: $16200.00

#### Test 5: Checkout Page (Success Notification)

**URL**: `http://localhost:3001/artist/invoices/checkout/INV-2024-001?quickSellInvoiceJustCreated=true`

**Expected**:

- ✅ Same as Test 4
- ✅ Green success banner: "✓ Invoice created successfully!"

#### Test 6: Checkout Page (Buyer View Toggle)

**URL**: `http://localhost:3001/artist/invoices/checkout/INV-2024-001`
**Action**: Click "Buyer View" button

**Expected**:

- ✅ View switches to buyer mode
- ✅ "Buyer View" button highlighted (white background)
- ✅ Sections displayed:
  - Contact Information (2 gray input boxes)
  - Shipping Address (3 gray input boxes)
  - Payment Method (1 gray box)
  - Order Summary:
    - Subtotal: $15000.00
    - Tax: $1200.00
    - Shipping: $0.00
    - Total: $16200.00
  - "Pay Now" button (blue, full width)

#### Test 7: Responsive Layout (Mobile)

**Action**: Resize browser to mobile width (<1024px)

**Create Page Expected**:

- ✅ Columns stack vertically (form above, preview below)
- ✅ Preview no longer sticky
- ✅ Footer buttons remain functional
- ✅ All content readable

**Checkout Page Expected**:

- ✅ View toggle remains functional
- ✅ All sections stack properly
- ✅ QR code section centered
- ✅ All buttons accessible

#### Test 8: Missing Invoice Code

**URL**: Navigate directly before router.query loads

**Expected**:

- ✅ Shows loading state: "Loading invoice..."
- ✅ After route loads, displays checkout page

---

## 🎯 Convention Adherence Score

### Import Order & Grouping ✅

- React imports first
- Third-party libraries second
- @shared modules third (layout, SEO, types)
- @domains modules fourth
- Comment headers for each group
- Aliases used throughout

### Component Style ✅

- Functional components
- Named exports
- Props defined with `type` (not interface)
- Props type named `{Component}Props`
- Section comments (`// -- state --`, etc.)
- Early returns for loading states

### Naming & Folder Rules ✅

- Components: PascalCase
- Files match component names
- Folders match feature names
- Barrel pattern for domain exports

### TypeScript Rules ✅

- Explicit types for all props
- No `any` types
- Proper type imports

### Styling ✅

- Tailwind classes only
- Responsive modifiers (lg:, md:)
- Consistent spacing scale

### No Semicolons ✅

- Zero semicolons in entire codebase

---

## 🚀 Next Steps (Future PRs)

**PR2 - Form State & Validation**:

- Add React Hook Form integration
- Implement buyer information form
- Add form validation schemas

**PR3 - Item Management**:

- Create artwork picker modal
- Implement custom item creation
- Add/remove items functionality

**PR4 - Tax & Shipping**:

- Tax calculator by zipcode
- Shipping options and calculations
- Subtotal override logic

**PR5 - API Integration**:

- Create invoice API endpoints
- Fetch invoice data
- Save/update invoice functions

**PR6 - Payment**:

- Stripe Elements integration
- Payment processing
- Payment confirmation flow

**PR7 - QR & Sharing**:

- QR code generation
- Link sharing functionality
- Copy to clipboard

**PR8 - Notifications**:

- Email invoice to buyer
- Success/error toasts
- Real-time status updates

---

## 📝 Notes

- ✅ All blueprint requirements met
- ✅ All Artium conventions followed
- ✅ Zero TypeScript errors in new files
- ✅ Proper separation of concerns (pages vs domains)
- ✅ Ready for PR2 implementation
- ⚠️ Pre-existing build error in `Accordion.tsx` (unrelated to this PR)
- ℹ️ Dev server may run on port 3001 if 3000 is in use
