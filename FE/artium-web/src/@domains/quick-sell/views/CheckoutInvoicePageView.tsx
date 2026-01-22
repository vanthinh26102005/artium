// next
import { FC, useState } from 'react'

// quick-sell types
import type { Invoice } from '../types/invoice'

// quick-sell mock
import { mockInvoice } from '../mock/mockInvoice'

export type CheckoutInvoicePageViewProps = {
    invoiceCode: string
    quickSellInvoiceJustCreated?: boolean
}

export const CheckoutInvoicePageView: FC<CheckoutInvoicePageViewProps> = ({
    invoiceCode,
    quickSellInvoiceJustCreated,
}) => {
    // -- state --
    // TODO PR2: Fetch actual invoice data based on invoiceCode
    const invoice = mockInvoice
    const [viewMode, setViewMode] = useState<'artist' | 'buyer'>('artist')

    // -- derived --
    const isArtistView = viewMode === 'artist'
    const isPaid = invoice.status === 'Paid'

    // -- handlers --

    // -- render --
    return (
        <div className="min-h-screen bg-slate-50">
            {/* Header */}
            <div className="border-b border-slate-200 bg-white px-6 py-4">
                <div className="mx-auto flex max-w-4xl items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold text-slate-900">
                            Invoice {invoice.invoiceCode}
                        </h1>
                        <p className="mt-1 text-sm text-slate-600">
                            Status: <span className="font-medium">{invoice.status}</span>
                        </p>
                    </div>

                    {/* DEV: View Mode Toggle */}
                    <div className="rounded-lg border border-slate-300 bg-slate-100 p-1">
                        <button
                            onClick={() => setViewMode('artist')}
                            className={`rounded px-3 py-1.5 text-sm font-medium transition-colors ${isArtistView ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                                }`}
                        >
                            Artist View
                        </button>
                        <button
                            onClick={() => setViewMode('buyer')}
                            className={`rounded px-3 py-1.5 text-sm font-medium transition-colors ${!isArtistView ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                                }`}
                        >
                            Buyer View
                        </button>
                    </div>
                </div>

                {quickSellInvoiceJustCreated && (
                    <div className="mx-auto mt-3 max-w-4xl rounded-md bg-green-50 p-3">
                        <p className="text-sm text-green-800">✓ Invoice created successfully!</p>
                    </div>
                )}
            </div>

            {/* Main Content */}
            <div className="mx-auto max-w-4xl px-6 py-8">
                {/* Artist View */}
                {isArtistView && (
                    <div className="space-y-6">
                        {/* Quick Sell QR Code Section */}
                        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="mb-4 text-lg font-semibold text-slate-900">Quick Sell</h2>
                            <div className="flex flex-col items-center space-y-4">
                                <div className="flex h-48 w-48 items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50">
                                    <span className="text-sm text-slate-500">QR Code</span>
                                </div>
                                <div className="flex gap-3">
                                    <button className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                                        Copy Link
                                    </button>
                                    <button className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
                                        Enter Payment for Buyer
                                    </button>
                                </div>
                            </div>
                            <p className="mt-3 text-center text-sm text-slate-500">
                                QR Modal coming in PR2
                            </p>
                        </div>

                        {/* Invoice Summary */}
                        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="mb-4 text-lg font-semibold text-slate-900">
                                Invoice Information
                            </h2>
                            <div className="space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-600">Buyer:</span>
                                    <span className="font-medium text-slate-900">
                                        {invoice.buyer?.name || 'Not specified'}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-600">Email:</span>
                                    <span className="font-medium text-slate-900">
                                        {invoice.buyer?.email || 'Not specified'}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-600">Items:</span>
                                    <span className="font-medium text-slate-900">{invoice.items.length}</span>
                                </div>
                                <div className="border-t border-slate-200 pt-3">
                                    <div className="flex justify-between text-base font-semibold">
                                        <span className="text-slate-900">Total:</span>
                                        <span className="text-slate-900">${invoice.totalAmount.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Buyer View */}
                {!isArtistView && (
                    <div className="space-y-6">
                        {/* Paid State */}
                        {isPaid ? (
                            <div className="rounded-lg border border-green-200 bg-green-50 p-8 text-center">
                                <div className="mb-4 text-5xl">✓</div>
                                <h2 className="text-2xl font-semibold text-green-900">Payment Complete</h2>
                                <p className="mt-2 text-sm text-green-700">
                                    This invoice has been paid. Thank you!
                                </p>
                            </div>
                        ) : (
                            <>
                                {/* Buyer Information Form Placeholder */}
                                <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                                    <h2 className="mb-4 text-lg font-semibold text-slate-900">
                                        Contact Information
                                    </h2>
                                    <div className="space-y-4">
                                        <div className="h-10 rounded border border-slate-300 bg-slate-50"></div>
                                        <div className="h-10 rounded border border-slate-300 bg-slate-50"></div>
                                    </div>
                                    <p className="mt-3 text-sm text-slate-500">Form inputs coming in PR2</p>
                                </div>

                                {/* Shipping Address Placeholder */}
                                <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                                    <h2 className="mb-4 text-lg font-semibold text-slate-900">
                                        Shipping Address
                                    </h2>
                                    <div className="space-y-4">
                                        <div className="h-10 rounded border border-slate-300 bg-slate-50"></div>
                                        <div className="h-10 rounded border border-slate-300 bg-slate-50"></div>
                                        <div className="h-10 rounded border border-slate-300 bg-slate-50"></div>
                                    </div>
                                    <p className="mt-3 text-sm text-slate-500">
                                        Shipping form coming in PR2
                                    </p>
                                </div>

                                {/* Payment Form Placeholder */}
                                <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                                    <h2 className="mb-4 text-lg font-semibold text-slate-900">Payment Method</h2>
                                    <div className="space-y-4">
                                        <div className="h-32 rounded border border-slate-300 bg-slate-50"></div>
                                    </div>
                                    <p className="mt-3 text-sm text-slate-500">
                                        Stripe Elements coming in PR2
                                    </p>
                                </div>

                                {/* Order Summary */}
                                <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                                    <h2 className="mb-4 text-lg font-semibold text-slate-900">Order Summary</h2>
                                    <div className="space-y-3">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">Subtotal:</span>
                                            <span className="text-slate-900">${invoice.subtotal.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">Tax:</span>
                                            <span className="text-slate-900">${invoice.tax.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">Shipping:</span>
                                            <span className="text-slate-900">${invoice.shipping.toFixed(2)}</span>
                                        </div>
                                        <div className="border-t border-slate-200 pt-3">
                                            <div className="flex justify-between text-lg font-semibold">
                                                <span className="text-slate-900">Total:</span>
                                                <span className="text-slate-900">${invoice.totalAmount.toFixed(2)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <button className="mt-6 w-full rounded-md bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700">
                                        Pay Now
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
