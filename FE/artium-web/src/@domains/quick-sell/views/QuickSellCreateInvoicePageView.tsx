// react
import { useCallback, useMemo } from 'react'

// next
import { useRouter } from 'next/router'

// @domains - quick-sell
import { QuickSellCreateInvoiceLayout } from '../components/QuickSellCreateInvoiceLayout'
import { mockEmptyInvoice } from '../mocks/mockInvoice'

type QuickSellCreateInvoicePageViewProps = {
    artworkId?: string
}

export const QuickSellCreateInvoicePageView = ({
    artworkId,
}: QuickSellCreateInvoicePageViewProps) => {
    // -- router --
    const router = useRouter()

    // -- state --
    // TODO PR2: Add form state management with React Hook Form
    const invoice = mockEmptyInvoice

    // -- derived --
    const headerSubtitle = useMemo(() => {
        if (artworkId) {
            return `Pre-filling with artwork: ${artworkId}`
        }
        return 'Create a new invoice or quote'
    }, [artworkId])

    // -- handlers --
    const handleCancel = useCallback(() => {
        router.push('/inventory')
    }, [router])

    const handleSaveDraft = useCallback(() => {
        // TODO PR2: Save draft logic
        console.log('Save draft')
    }, [])

    const handleSendToBuyer = useCallback(() => {
        // TODO PR2: Send to buyer logic
        console.log('Send to buyer')
    }, [])

    const handleTakePayment = useCallback(() => {
        // TODO PR2: Navigate to checkout
        console.log('Take payment')
    }, [])

    // -- render --
    const leftColumn = (
        <>
            {/* Header Info (below main header) */}
            <div className="rounded-lg bg-white p-6">
                <p className="text-sm text-slate-600">{headerSubtitle}</p>
            </div>

            {/* Buyer Information Placeholder */}
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-semibold text-slate-900">Buyer Information</h2>
                <div className="space-y-4">
                    <div className="h-10 rounded border border-slate-300 bg-slate-50" />
                    <div className="h-10 rounded border border-slate-300 bg-slate-50" />
                    <div className="h-24 rounded border border-slate-300 bg-slate-50" />
                </div>
                <p className="mt-3 text-sm text-slate-500">Form inputs coming in PR2</p>
            </div>

            {/* Artwork/Items Placeholder */}
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-semibold text-slate-900">Items</h2>
                <div className="space-y-4">
                    <div className="h-32 rounded border border-slate-300 bg-slate-50" />
                    <button className="h-10 w-full rounded border-2 border-dashed border-slate-300 text-sm text-slate-500 hover:border-slate-400">
                        + Add Item
                    </button>
                </div>
                <p className="mt-3 text-sm text-slate-500">Item picker coming in PR2</p>
            </div>

            {/* Tax & Shipping Placeholder */}
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-semibold text-slate-900">Tax & Shipping</h2>
                <div className="space-y-4">
                    <div className="h-10 rounded border border-slate-300 bg-slate-50" />
                    <div className="h-10 rounded border border-slate-300 bg-slate-50" />
                </div>
                <p className="mt-3 text-sm text-slate-500">Tax/shipping controls coming in PR2</p>
            </div>
        </>
    )

    const rightColumn = (
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">Invoice Preview</h2>
            <div className="space-y-4">
                <div className="h-48 rounded border border-slate-300 bg-slate-50" />
                <div className="h-24 rounded border border-slate-300 bg-slate-50" />
                <div className="h-32 rounded border border-slate-300 bg-slate-50" />
            </div>
            <p className="mt-3 text-sm text-slate-500">Live preview coming in PR2</p>
        </div>
    )

    return (
        <QuickSellCreateInvoiceLayout
            leftColumn={leftColumn}
            rightColumn={rightColumn}
            onCancel={handleCancel}
            onSaveDraft={handleSaveDraft}
            onSendToBuyer={handleSendToBuyer}
            onTakePayment={handleTakePayment}
        />
    )
}
