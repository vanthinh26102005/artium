// react
import { useCallback, useMemo, useState } from 'react'

// next
import { useRouter } from 'next/router'

// @domains - quick-sell
import { QuickSellCreateInvoiceLayout } from '../components/QuickSellCreateInvoiceLayout'
import { QuickSellInvoiceForm } from '../components/create/QuickSellInvoiceForm'
import { QuickSellInvoicePreview } from '../components/create/QuickSellInvoicePreview'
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

    // -- state --
    const [draft, setDraft] = useState<QuickSellInvoiceDraft>(defaultInvoiceDraft)

    // -- derived --
    const totals = useMemo(() => calculateInvoiceTotals(draft), [draft])
    const isValid = useMemo(() => canSubmitDraft(draft), [draft])

    // -- handlers --
    const handleDraftChange = useCallback((newDraft: QuickSellInvoiceDraft) => {
        setDraft(newDraft)
    }, [])

    const handleCancel = useCallback(() => {
        router.back()
    }, [router])

    const handleSaveDraft = useCallback(() => {
        // TODO PR3: Save draft to API
        console.log('Save draft:', draft)
        alert('Draft saved! (Mock - will integrate API in PR3)')
    }, [draft])

    const handleSendToBuyer = useCallback(() => {
        // TODO PR3: Send to buyer via email
        console.log('Send to buyer:', draft)
        alert('Sent to buyer! (Mock - will integrate email in PR3)')
    }, [draft])

    const handleTakePayment = useCallback(() => {
        // TODO PR3: Create invoice and navigate to checkout
        console.log('Take payment:', draft)
        // Mock navigation to checkout
        router.push('/artist/invoices/checkout/MOCK-INV-001?quickSellInvoiceJustCreated=true')
    }, [draft, router])

    // -- render --
    const leftColumn = (
        <QuickSellInvoiceForm
            draft={draft}
            onChange={handleDraftChange}
        />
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
            isTakePaymentDisabled={!isValid}
        />
    )
}
