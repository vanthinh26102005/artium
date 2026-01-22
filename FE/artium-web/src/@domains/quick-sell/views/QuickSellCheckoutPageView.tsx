// react
import { useCallback, useEffect, useMemo, useState } from 'react'

// next
import Link from 'next/link'
import { useRouter } from 'next/router'

// @domains - quick-sell
import { QuickSellCheckoutLayout } from '../components/QuickSellCheckoutLayout'
import { QuickSellCheckoutStatusBanner } from '../components/checkout/QuickSellCheckoutStatusBanner'
import { QuickSellArtistSharePanel } from '../components/checkout/QuickSellArtistSharePanel'
import { QuickSellBuyerAddressForm, validateBuyerAddress } from '../components/checkout/QuickSellBuyerAddressForm'
import { QuickSellPaymentForm } from '../components/checkout/QuickSellPaymentForm'
import { QuickSellCheckoutOrderSummary } from '../components/checkout/QuickSellCheckoutOrderSummary'
import { QuickSellPaidState } from '../components/checkout/QuickSellPaidState'

import type { CheckoutInvoice, CheckoutDraft, CheckoutBuyerAddress } from '../types/checkoutTypes'
import { defaultCheckoutDraft } from '../types/checkoutTypes'
import {
    getInvoiceFromStorage,
    updateInvoiceStatus,
    getCheckoutDraft,
    saveCheckoutDraft,
} from '../utils/checkoutStorage'
import { calculateMockShipping, calculateMockTax, isAddressValidForPricing } from '../utils/mockPricingServices'
import { formatMoney } from '../utils/pricing'

type QuickSellCheckoutPageViewProps = {
    invoiceCode: string
    isBuyerMode?: boolean
    isPending?: boolean
    quickSellInvoiceJustCreated?: boolean
}

export const QuickSellCheckoutPageView = ({
    invoiceCode,
    isBuyerMode = false,
    isPending = false,
    quickSellInvoiceJustCreated = false,
}: QuickSellCheckoutPageViewProps) => {
    // -- router --
    const router = useRouter()
    const { redirect_status } = router.query

    // -- state --
    const [isLoading, setIsLoading] = useState(true)
    const [invoice, setInvoice] = useState<CheckoutInvoice | null>(null)
    const [checkoutDraft, setCheckoutDraft] = useState<CheckoutDraft>(defaultCheckoutDraft)
    const [addressErrors, setAddressErrors] = useState<Record<string, string>>({})
    const [isProcessingPayment, setIsProcessingPayment] = useState(false)

    // -- effects: hydrate from storage --
    useEffect(() => {
        const loadData = () => {
            const storedInvoice = getInvoiceFromStorage(invoiceCode)
            const storedDraft = getCheckoutDraft(invoiceCode)

            if (storedInvoice) {
                setInvoice(storedInvoice)
            }
            if (storedDraft) {
                setCheckoutDraft(storedDraft)
            }

            setIsLoading(false)
        }

        // Small delay to simulate loading
        const timer = setTimeout(loadData, 300)
        return () => clearTimeout(timer)
    }, [invoiceCode])

    // -- effect: handle pending state from payment return --
    useEffect(() => {
        if (isPending && invoice && invoice.status !== 'PAID') {
            // Show pending spinner
            setIsProcessingPayment(true)
            const updated = updateInvoiceStatus(invoiceCode, 'PENDING')
            if (updated) setInvoice(updated)

            // Polling simulation: check after 2s if it's paid
            const timer = setTimeout(() => {
                const paidInvoice = updateInvoiceStatus(invoiceCode, 'PAID')
                if (paidInvoice) setInvoice(paidInvoice)
                setIsProcessingPayment(false)

                // Clean up URL
                router.replace(
                    `/artist/invoices/checkout/${invoiceCode}?buyer=true`,
                    undefined,
                    { shallow: true }
                )
            }, 2500)

            return () => clearTimeout(timer)
        }
    }, [isPending, invoice, invoiceCode, router])

    // -- derived --
    const isArtistMode = !isBuyerMode
    const status = invoice?.status ?? 'UNPAID'
    const isPaymentFailed = redirect_status === 'failed'

    // Calculate totals with address-based shipping/tax
    const totals = useMemo(() => {
        if (!invoice) {
            return { subtotal: 0, discountTotal: 0, shipping: 0, taxPercent: 0, tax: 0, total: 0 }
        }

        const subtotal = invoice.subtotal
        const discountTotal = invoice.discountTotal
        const subtotalAfterDiscount = subtotal - discountTotal

        let shipping = 0
        let taxPercent = 0
        let tax = 0

        if (isAddressValidForPricing(checkoutDraft.address)) {
            shipping = calculateMockShipping(checkoutDraft.address, subtotalAfterDiscount)
            const taxResult = calculateMockTax(
                checkoutDraft.address.postalCode,
                checkoutDraft.address.state,
                subtotalAfterDiscount,
                shipping,
            )
            taxPercent = taxResult.ratePercent
            tax = taxResult.taxAmount
        }

        const total = subtotalAfterDiscount + shipping + tax

        return { subtotal, discountTotal, shipping, taxPercent, tax, total }
    }, [invoice, checkoutDraft.address])

    // Form validation
    const isFormValid = useMemo(() => {
        if (!checkoutDraft.address) return false
        const errors = validateBuyerAddress(checkoutDraft.address)
        return Object.keys(errors).length === 0
    }, [checkoutDraft.address])

    // -- handlers --
    const handleAddressChange = useCallback(
        (address: CheckoutBuyerAddress) => {
            const newDraft = { ...checkoutDraft, address }

            // Recalculate shipping/tax if address is valid
            if (isAddressValidForPricing(address) && invoice) {
                const subtotalAfterDiscount = invoice.subtotal - invoice.discountTotal
                const shippingFee = calculateMockShipping(address, subtotalAfterDiscount)
                const { ratePercent, taxAmount } = calculateMockTax(
                    address.postalCode,
                    address.state,
                    subtotalAfterDiscount,
                    shippingFee,
                )
                newDraft.shippingFee = shippingFee
                newDraft.taxPercent = ratePercent
                newDraft.taxAmount = taxAmount
            }

            setCheckoutDraft(newDraft)
            saveCheckoutDraft(invoiceCode, newDraft)
            setAddressErrors({}) // Clear errors on change
        },
        [checkoutDraft, invoice, invoiceCode],
    )

    const handleEnterPaymentForBuyer = useCallback(() => {
        router.push(`/artist/invoices/checkout/${invoiceCode}?buyer=true`)
    }, [router, invoiceCode])

    const handleProcessingChange = useCallback((processing: boolean) => {
        setIsProcessingPayment(processing)
    }, [])

    // -- render: loading --
    if (isLoading) {
        return (
            <QuickSellCheckoutLayout
                header={
                    <div className="border-b border-slate-200 bg-white px-6 py-4">
                        <div className="mx-auto max-w-4xl">
                            <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
                            <div className="mt-2 h-4 w-32 animate-pulse rounded bg-slate-100" />
                        </div>
                    </div>
                }
                content={
                    <div className="space-y-6">
                        <div className="h-24 animate-pulse rounded-lg bg-slate-100" />
                        <div className="h-64 animate-pulse rounded-lg bg-slate-100" />
                        <div className="h-48 animate-pulse rounded-lg bg-slate-100" />
                    </div>
                }
            />
        )
    }

    // -- render: not found --
    if (!invoice) {
        return (
            <QuickSellCheckoutLayout
                header={
                    <div className="border-b border-slate-200 bg-white px-6 py-4">
                        <div className="mx-auto max-w-4xl">
                            <h1 className="text-xl font-semibold text-slate-900">Invoice Not Found</h1>
                        </div>
                    </div>
                }
                content={
                    <div className="rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
                        <div className="mb-4 text-5xl">🔍</div>
                        <h2 className="text-xl font-semibold text-slate-900">
                            Invoice "{invoiceCode}" not found
                        </h2>
                        <p className="mt-2 text-sm text-slate-600">
                            This invoice may have been deleted or doesn't exist.
                        </p>
                        <Link
                            href="/artist/invoices/create"
                            className="mt-6 inline-block rounded-md bg-blue-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-700"
                        >
                            Create New Invoice
                        </Link>
                    </div>
                }
            />
        )
    }

    // -- render: Paid State --
    if (status === 'PAID') {
        return (
            <QuickSellCheckoutLayout
                header={
                    <div className="border-b border-slate-200 bg-white px-6 py-4">
                        <div className="mx-auto max-w-4xl">
                            <h1 className="text-xl font-semibold text-slate-900">Invoice {invoice.invoiceCode}</h1>
                        </div>
                    </div>
                }
                content={
                    <QuickSellPaidState
                        invoiceCode={invoice.invoiceCode}
                        items={invoice.items}
                        totals={totals}
                    />
                }
            />
        )
    }

    // -- render: header --
    const header = (
        <div className="border-b border-slate-200 bg-white px-6 py-4">
            <div className="mx-auto max-w-4xl">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-semibold text-slate-900 lg:text-2xl">
                            Invoice {invoice.invoiceCode}
                        </h1>
                        <p className="mt-1 text-sm text-slate-600">
                            {isArtistMode ? 'Share this invoice with your buyer' : 'Complete your purchase'}
                        </p>
                    </div>

                    {/* Mode indicator */}
                    <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                        {isArtistMode ? '👨‍🎨 Artist View' : '🛒 Buyer Checkout'}
                    </div>
                </div>

                {quickSellInvoiceJustCreated && (
                    <div className="mt-3 rounded-md bg-green-50 p-3">
                        <p className="text-sm text-green-800">✓ Invoice created successfully!</p>
                    </div>
                )}
            </div>
        </div>
    )

    // -- render: artist mode --
    if (isArtistMode) {
        return (
            <QuickSellCheckoutLayout
                header={header}
                content={
                    <div className="space-y-6">
                        <QuickSellCheckoutStatusBanner status={status} invoiceCode={invoice.invoiceCode} />

                        <QuickSellArtistSharePanel
                            invoiceCode={invoice.invoiceCode}
                            onEnterPaymentForBuyer={handleEnterPaymentForBuyer}
                        />

                        {/* Invoice Summary */}
                        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="mb-4 text-lg font-semibold text-slate-900">Invoice Details</h2>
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
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-600">Subtotal:</span>
                                    <span className="font-medium text-slate-900">
                                        {formatMoney(invoice.subtotal)}
                                    </span>
                                </div>
                                <div className="border-t border-slate-200 pt-3">
                                    <div className="flex justify-between text-base font-semibold">
                                        <span className="text-slate-900">Total:</span>
                                        <span className="text-slate-900">{formatMoney(invoice.total)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                }
            />
        )
    }

    // -- render: buyer mode --
    return (
        <QuickSellCheckoutLayout
            header={header}
            content={
                <div className="space-y-6">
                    {/* Status / Error Banner */}
                    {isPaymentFailed ? (
                        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                            <p className="font-medium text-red-900">Payment Failed</p>
                            <p className="text-sm text-red-700">Please try again or use a different card.</p>
                        </div>
                    ) : (
                        <QuickSellCheckoutStatusBanner status={status} invoiceCode={invoice.invoiceCode} />
                    )}

                    {/* Processing Overlay */}
                    {isProcessingPayment && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm">
                            <div className="text-center">
                                <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
                                <h3 className="text-lg font-semibold text-slate-900">Processing Payment</h3>
                                <p className="text-sm text-slate-500">Please do not close this window...</p>
                            </div>
                        </div>
                    )}

                    {/* Checkout Form */}
                    <>
                        <QuickSellBuyerAddressForm
                            address={checkoutDraft.address}
                            onChange={handleAddressChange}
                            errors={addressErrors}
                        />

                        <QuickSellCheckoutOrderSummary
                            items={invoice.items}
                            subtotal={totals.subtotal}
                            discountTotal={totals.discountTotal}
                            shipping={totals.shipping}
                            taxPercent={totals.taxPercent}
                            tax={totals.tax}
                            total={totals.total}
                        />

                        <QuickSellPaymentForm
                            invoiceCode={invoice.invoiceCode}
                            total={totals.total}
                            isFormValid={isFormValid}
                            onProcessingChange={handleProcessingChange}
                        />
                    </>
                </div>
            }
        />
    )
}

