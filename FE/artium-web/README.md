
## 1. Prerequisites
- **Node.js**: v18.18.0 (Strict requirement from `.nvmrc`)
- **Package Manager**: npm (v9+ recommended)

## 2. Installation
```bash
# Install dependencies
npm install

# If you encounter legacy peer dep issues (likely with React 18 / MUI 5 / Next 13 mix):
npm install --legacy-peer-deps
```

## 3. Environment Setup
Create a `.env` file in the root directory. Copy the content below:

```env
# Network & API
NEXT_PUBLIC_API_URL=https://api.staging.artium.co # or your new backend URL
NEXT_PUBLIC_WEB_BASE_URL=http://localhost:3000
NEXT_PUBLIC_WEB_BASE_URL_DEV=localhost.cohdev.co
PORT=3000

# Authentication & Cookies
NEXT_PUBLIC_COOKIE_DOMAIN=localhost
NEXT_PUBLIC_ADMIN_URL=https://admin.staging.artium.co

# Third Party Keys (Stubs for Dev)
GOOGLE_MAPS_API_KEY=AIzaSy...
GOOGLE_ANALYTICS_GA4=G-XXXXXX
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
PAYPAL_CLIENT_ID=sb-....
SENTRY_DNS_URL=https://...

# Internal Flags
NEXT_PUBLIC_App_ENV=development
ANALYZE=false
```

## 4. Running Development Server
```bash
# Standard Dev Mode
npm run dev

# If you need HTTPS (required for some auth/cookie features):
npm run dev:ssl
```

## 5. Build for Production
```bash
npm run build
npm start
```
