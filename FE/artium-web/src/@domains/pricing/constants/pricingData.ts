export const BILLING_CYCLES = {
  MONTHLY: 'monthly',
  YEARLY: 'yearly',
} as const;

export type BillingCycle = typeof BILLING_CYCLES[keyof typeof BILLING_CYCLES];

export const PRICING_PLANS = [
  {
    id: 'basic',
    name: 'Basic',
    description: 'For hobbyists and new collectors.',
    price: {
      monthly: 0,
      yearly: 0,
    },
    actionLabel: 'Get Started',
    features: ['Up to 50 artworks'],
    isPopular: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    description: 'For emerging artists and serious collectors.',
    price: {
      monthly: 19,
      yearly: 15, // Assumed discount
    },
    actionLabel: 'Subscribe now',
    features: ['Up to 200 artworks'],
    isPopular: false,
  },
  {
    id: 'growth',
    name: 'Growth',
    description: 'For growing galleries and studios.',
    price: {
      monthly: 49,
      yearly: 39, // Assumed discount
    },
    actionLabel: 'Subscribe now',
    features: ['Up to 500 artworks'],
    isPopular: true,
  },
  {
    id: 'premier',
    name: 'Premier',
    description: 'For established institutions.',
    price: {
      monthly: 99,
      yearly: 79, // Assumed discount
    },
    actionLabel: 'Subscribe now',
    features: ['Unlimited artworks'],
    isPopular: false,
  },
];

export const SUPPORT_SERVICES = [
  {
    name: 'Artwork Migration',
    price: '$50 one-time',
    includedIn: ['Premier'],
  },
  {
    name: 'Contact Migration',
    price: '$50 one-time',
    includedIn: ['Premier'],
  },
  {
    name: 'Product Training',
    price: '$50/hour',
    includedIn: ['Growth', 'Premier'],
  },
  {
    name: 'Pricing & Career Advice',
    price: '$60/30 minutes',
    includedIn: [],
  },
  {
    name: 'Website Setup',
    price: '$200 one-time',
    includedIn: [],
  },
];

export const COMPARISON_FEATURES = [
  {
    category: 'Get Started',
    items: [
      { name: 'Inventory limit', basic: '50', pro: '200', growth: '500', premier: 'Unlimited' },
      { name: 'Mobile App', basic: true, pro: true, growth: true, premier: true },
    ],
  },
  {
    category: 'Profile & Storefront',
    items: [
      { name: 'Custom Domain', basic: false, pro: true, growth: true, premier: true },
      { name: 'SEO Optimization', basic: false, pro: false, growth: true, premier: true },
    ],
  },
  {
    category: 'Sales & Payments',
    items: [
      { name: 'Commission Fee', basic: '5%', pro: '2%', growth: '0%', premier: '0%' },
    ],
  },
  {
    category: 'Support',
    items: [
      { name: 'Email Support', basic: true, pro: true, growth: true, premier: true },
      { name: 'Priority Support', basic: false, pro: false, growth: true, premier: true },
    ],
  },
];
