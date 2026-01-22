// Quick Sell Invoice APIs
// Based on blueprint: 06_QUICK_SELL_API_CONTRACT.md

import { apiFetch, apiPost } from '@shared/services/apiClient'

// --- Configuration ---
// Set to false when backend API is ready
const USE_MOCK_API = true

// --- Request Types ---

export type CreateInvoiceArtworkItem = {
  id: string
  price: number
  discountPercent: number
}

export type CreateInvoiceCustomItem = {
  title: string
  price: number
  discountPercent: number
}

export type CreateInvoiceCollector = {
  name: string
  email: string
  message?: string
}

export type CreateInvoiceRequest = {
  artworks: CreateInvoiceArtworkItem[]
  customItems: CreateInvoiceCustomItem[]
  collector: CreateInvoiceCollector
  isQuickSell: boolean
  isApplySalesTax?: boolean
  taxZipcode?: string
  taxPercent?: number
}

// --- Response Types ---

export type InvoiceItemResponse = {
  id: string
  type: 'cohart-artwork' | 'custom-item'
  salePrice: number
  discountPercentage: number
  artworkId?: string
  artworkName?: string
}

export type CreateInvoiceResponse = {
  invoiceCode: string
  totalAmount: number
  invoiceItems: InvoiceItemResponse[]
}

export type InvoiceResponse = {
  id: string
  invoiceCode: string
  status: 'Open' | 'Paid' | 'In Transit' | 'Delivered'
  totalAmount: number
  isQuickSell: boolean
  isSellViaQrCode: boolean
  collector?: {
    name: string
    email: string
    message?: string
  }
  items: InvoiceItemResponse[]
  createdAt?: string
  updatedAt?: string
}

// --- Mock Helpers ---

const generateMockInvoiceCode = (): string => {
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `INV-${timestamp}-${random}`
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// --- Mock Implementations ---

const mockCreateQuickSellInvoice = async (
  payload: CreateInvoiceRequest,
): Promise<CreateInvoiceResponse> => {
  // Simulate network delay
  await delay(800)

  console.log('[Mock API] Creating invoice with payload:', payload)

  // Calculate total from items
  const artworkTotal = payload.artworks.reduce((sum, item) => {
    const discounted = item.price * (1 - item.discountPercent / 100)
    return sum + discounted
  }, 0)

  const customTotal = payload.customItems.reduce((sum, item) => {
    const discounted = item.price * (1 - item.discountPercent / 100)
    return sum + discounted
  }, 0)

  const subtotal = artworkTotal + customTotal
  const tax = payload.isApplySalesTax ? subtotal * ((payload.taxPercent || 0) / 100) : 0
  const totalAmount = Math.round((subtotal + tax) * 100) / 100

  // Generate mock response
  const response: CreateInvoiceResponse = {
    invoiceCode: generateMockInvoiceCode(),
    totalAmount,
    invoiceItems: [
      ...payload.artworks.map((item, i) => ({
        id: `item-artwork-${i}`,
        type: 'cohart-artwork' as const,
        salePrice: item.price,
        discountPercentage: item.discountPercent,
        artworkId: item.id,
      })),
      ...payload.customItems.map((item, i) => ({
        id: `item-custom-${i}`,
        type: 'custom-item' as const,
        salePrice: item.price,
        discountPercentage: item.discountPercent,
        artworkName: item.title,
      })),
    ],
  }

  console.log('[Mock API] Invoice created:', response)

  return response
}

const mockGetInvoiceByCode = async (invoiceCode: string): Promise<InvoiceResponse> => {
  await delay(500)

  console.log('[Mock API] Getting invoice:', invoiceCode)

  return {
    id: 'mock-invoice-id',
    invoiceCode,
    status: 'Open',
    totalAmount: 1500,
    isQuickSell: true,
    isSellViaQrCode: false,
    collector: {
      name: 'Mock Buyer',
      email: 'buyer@example.com',
    },
    items: [
      {
        id: 'mock-item-1',
        type: 'cohart-artwork',
        salePrice: 1500,
        discountPercentage: 0,
        artworkName: 'Mock Artwork',
      },
    ],
    createdAt: new Date().toISOString(),
  }
}

// --- API Functions ---

const invoiceApis = {
  /**
   * Create a new Quick Sell invoice
   * POST /store/sale/invoice
   */
  createQuickSellInvoice: async (payload: CreateInvoiceRequest): Promise<CreateInvoiceResponse> => {
    if (USE_MOCK_API) {
      return mockCreateQuickSellInvoice(payload)
    }
    return apiPost<CreateInvoiceResponse>('/store/sale/invoice', payload)
  },

  /**
   * Get invoice by code (public/private)
   * GET /store/sale/invoice/code/{invoiceCode}
   */
  getInvoiceByCode: async (invoiceCode: string): Promise<InvoiceResponse> => {
    if (USE_MOCK_API) {
      return mockGetInvoiceByCode(invoiceCode)
    }
    return apiFetch<InvoiceResponse>(`/store/sale/invoice/code/${invoiceCode}`)
  },

  /**
   * Delete invoice by ID
   * DELETE /store/sale/invoice/{id}
   */
  deleteInvoice: async (id: string): Promise<{ success: boolean }> => {
    if (USE_MOCK_API) {
      await delay(500)
      console.log('[Mock API] Deleted invoice:', id)
      return { success: true }
    }
    return apiFetch<{ success: boolean }>(`/store/sale/invoice/${id}`, {
      method: 'DELETE',
    })
  },
}

export default invoiceApis
