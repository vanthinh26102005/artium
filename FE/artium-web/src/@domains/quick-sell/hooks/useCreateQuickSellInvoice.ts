// react
import { useCallback, useState } from 'react'

// @shared - apis
import invoiceApis from '@shared/apis/invoiceApis'
import type { CreateInvoiceResponse } from '@shared/apis/invoiceApis'

// @domains - quick-sell
import type { QuickSellInvoiceDraft } from '../types/quickSellDraft'
import { mapCreateInvoicePayload } from '../utils/mapCreateInvoicePayload'

type CreateInvoiceResult = {
  invoiceCode: string
  invoice: CreateInvoiceResponse
}

type UseCreateQuickSellInvoiceReturn = {
  createInvoice: (draft: QuickSellInvoiceDraft) => Promise<CreateInvoiceResult>
  isLoading: boolean
  error: Error | null
  reset: () => void
}

export const useCreateQuickSellInvoice = (): UseCreateQuickSellInvoiceReturn => {
  // -- state --
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  // -- handlers --
  const reset = useCallback(() => {
    setError(null)
    setIsLoading(false)
  }, [])

  const createInvoice = useCallback(
    async (draft: QuickSellInvoiceDraft): Promise<CreateInvoiceResult> => {
      setIsLoading(true)
      setError(null)

      try {
        // Map draft to API payload
        const payload = mapCreateInvoicePayload(draft)

        // Call API
        const response = await invoiceApis.createQuickSellInvoice(payload)

        setIsLoading(false)

        return {
          invoiceCode: response.invoiceCode,
          invoice: response,
        }
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Failed to create invoice')
        setError(error)
        setIsLoading(false)
        throw error
      }
    },
    [],
  )

  return {
    createInvoice,
    isLoading,
    error,
    reset,
  }
}
