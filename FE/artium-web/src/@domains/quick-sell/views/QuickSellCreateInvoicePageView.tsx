// react
import { useCallback, useMemo, useState } from 'react'

// next
import { useRouter } from 'next/router'

// @domains - quick-sell
import { QuickSellCreateInvoiceLayout } from '../components/QuickSellCreateInvoiceLayout'
import { QuickSellInvoiceForm } from '../components/create/QuickSellInvoiceForm'
import { QuickSellInvoicePreview } from '../components/create/QuickSellInvoicePreview'
import { useCreateQuickSellInvoice } from '../hooks/useCreateQuickSellInvoice'
import { defaultInvoiceDraft } from '../types/quickSellDraft'
import type { QuickSellInvoiceDraft } from '../types/quickSellDraft'
import { canSubmitDraft } from '../types/quickSellValidation'
import { calculateInvoiceTotals } from '../utils/pricing'

type QuickSellCreateInvoicePageViewProps = {
    artworkId?: string
}

export const QuickSellCreateInvoicePageView = ({
    artworkId,
}: QuickSellCreateInvoicePageViewProps) => {
    // -- router --
    const router = useRouter()

    // -- hooks --
    const { createInvoice, isLoading, error, reset } = useCreateQuickSellInvoice()

    // -- state --
    const [draft, setDraft] = useState<QuickSellInvoiceDraft>(defaultInvoiceDraft)

    // -- derived --
    const totals = useMemo(() => calculateInvoiceTotals(draft), [draft])
    const isValid = useMemo(() => canSubmitDraft(draft), [draft])

    // -- handlers --
    const handleDraftChange = useCallback((newDraft: QuickSellInvoiceDraft) => {
        setDraft(newDraft)
        // Clear any previous error when user makes changes
        if (error) {
            reset()
        }
    }, [error, reset])

    const handleCancel = useCallback(() => {
        router.back()
    }, [router])

    const handleSaveDraft = useCallback(() => {
        // TODO PR4: Save draft to API/local storage
        console.log('Save draft:', draft)
        alert('Draft saved! (Mock - will integrate in future PR)')
    }, [draft])

    const handleSendToBuyer = useCallback(() => {
        // TODO PR4: Send to buyer via email after creating invoice
        console.log('Send to buyer:', draft)
        alert('Sent to buyer! (Mock - will integrate email in future PR)')
    }, [draft])

    const handleTakePayment = useCallback(async () => {
        if (!isValid || isLoading) return

        try {
            // Create invoice via API
            const result = await createInvoice(draft)

            // Redirect to checkout page with success flag
            router.push(
                `/artist/invoices/checkout/${result.invoiceCode}?quickSellInvoiceJustCreated=true`,
            )
        } catch (err) {
            // Error is handled by hook and displayed in UI
            console.error('Failed to create invoice:', err)
        }
    }, [draft, isValid, isLoading, createInvoice, router])

    // -- render --
    const leftColumn = (
        <>
            {/* Error Banner */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                    <div className="flex items-center gap-2">
                        <span className="text-red-500">⚠</span>
                        <p className="text-sm font-medium text-red-800">
                            Failed to create invoice
                        </p>
                    </div>
                    <p className="mt-1 text-sm text-red-600">{error.message}</p>
                    <button
                        type="button"
                        onClick={reset}
                        className="mt-2 text-sm text-red-700 underline hover:no-underline"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            <QuickSellInvoiceForm
                draft={draft}
                onChange={handleDraftChange}
            />
        </>
    )

    const rightColumn = (
        <QuickSellInvoicePreview
            draft={draft}
            totals={totals}
        />
    )

    return (
        <QuickSellCreateInvoiceLayout
            leftColumn={leftColumn}
            rightColumn={rightColumn}
            onCancel={handleCancel}
            onSaveDraft={handleSaveDraft}
            onSendToBuyer={handleSendToBuyer}
            onTakePayment={handleTakePayment}
            isTakePaymentDisabled={!isValid || isLoading}
            isLoading={isLoading}
        />
    )
}
