// @domains - quick-sell
import type { QuickSellInvoiceDraft, InvoiceTotals } from '../../types/quickSellDraft'
import { formatMoney } from '../../utils/pricing'
import { QuickSellOrderSummary } from './QuickSellOrderSummary'

type QuickSellInvoicePreviewProps = {
    draft: QuickSellInvoiceDraft
    totals: InvoiceTotals
}

export const QuickSellInvoicePreview = ({
    draft,
    totals,
}: QuickSellInvoicePreviewProps) => {
    // -- derived --
    const hasBuyerInfo = draft.buyer.name || draft.buyer.email
    const hasItems = draft.items.length > 0

    // -- render --
    return (
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
            {/* Preview Header */}
            <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="text-lg font-semibold text-slate-900">Invoice Preview</h2>
                <p className="mt-1 text-sm text-slate-500">
                    This is how your invoice will appear to the buyer
                </p>
            </div>

            <div className="p-6 space-y-6">
                {/* Artist Info */}
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-slate-200" />
                    <div>
                        <p className="text-sm font-medium text-slate-900">Your Gallery Name</p>
                        <p className="text-xs text-slate-500">artist@example.com</p>
                    </div>
                </div>

                {/* Buyer Info */}
                {hasBuyerInfo ? (
                    <div className="rounded-lg bg-slate-50 p-4">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Bill To
                        </h3>
                        <div className="mt-2">
                            {draft.buyer.name && (
                                <p className="text-sm font-medium text-slate-900">{draft.buyer.name}</p>
                            )}
                            {draft.buyer.email && (
                                <p className="text-sm text-slate-600">{draft.buyer.email}</p>
                            )}
                            {draft.buyer.phone && (
                                <p className="text-sm text-slate-600">{draft.buyer.phone}</p>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 p-4 text-center">
                        <p className="text-sm text-slate-400">Buyer information will appear here</p>
                    </div>
                )}

                {/* Items */}
                <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                        Items
                    </h3>
                    {hasItems ? (
                        <div className="space-y-3">
                            {draft.items.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex items-center justify-between rounded-lg border border-slate-100 bg-white p-3"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="h-12 w-12 rounded-lg bg-slate-100">
                                            {item.type === 'artwork' && item.artworkImageUrl && (
                                                <img
                                                    src={item.artworkImageUrl}
                                                    alt={item.artworkName}
                                                    className="h-full w-full rounded-lg object-cover"
                                                />
                                            )}
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-slate-900">
                                                {item.type === 'artwork' ? item.artworkName : item.title}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                Qty: {item.quantity}
                                                {item.discountPercent > 0 && (
                                                    <span className="ml-2 text-green-600">
                                                        {item.discountPercent}% off
                                                    </span>
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                    <p className="text-sm font-medium text-slate-900">
                                        {formatMoney(item.price * item.quantity)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 p-6 text-center">
                            <p className="text-sm text-slate-400">No items added yet</p>
                        </div>
                    )}
                </div>

                {/* Order Summary */}
                {hasItems && (
                    <div className="border-t border-slate-200 pt-4">
                        <QuickSellOrderSummary
                            totals={totals}
                            showTax={draft.isApplySalesTax}
                            showShipping={!draft.isArtistHandlesShipping}
                        />
                    </div>
                )}

                {/* Payment Methods */}
                <div className="rounded-lg bg-slate-50 p-4 text-center">
                    <p className="text-xs text-slate-500">
                        Payment via Credit Card • PayPal
                    </p>
                </div>
            </div>
        </div>
    )
}
