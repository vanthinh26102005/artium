// react
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'

// @domains - quick-sell
import { QuickSellCheckoutLayout } from '../components/QuickSellCheckoutLayout'
import { QuickSellCheckoutSidebar } from '../components/checkout/QuickSellCheckoutSidebar'
import { QuickSellCheckoutMainContent } from '../components/checkout/QuickSellCheckoutMainContent'
import { QuickSellArtistSharePanel } from '../components/checkout/QuickSellArtistSharePanel'
import { QuickSellCheckoutStatusBanner } from '../components/checkout/QuickSellCheckoutStatusBanner'
import { QuickSellPaidState } from '../components/checkout/QuickSellPaidState'

// shared
import { Button } from '@shared/components/ui/button'
import { Dialog, DialogContent } from '@shared/components/ui/dialog'
import invoiceApis from '@shared/apis/invoiceApis'

// types & utils
import type { CheckoutInvoice, CheckoutDraft, CheckoutBuyerAddress } from '../types/checkoutTypes'
import { defaultCheckoutDraft } from '../types/checkoutTypes'
import {
    getInvoiceFromStorage,
    updateInvoiceStatus,
    getCheckoutDraft,
    saveCheckoutDraft,
    deleteInvoiceFromStorage,
    saveInvoiceToStorage,
} from '../utils/checkoutStorage'
import { calculateMockShipping, calculateMockTax, isAddressValidForPricing } from '../utils/mockPricingServices'
import { mapInvoiceResponseToCheckoutInvoice } from '../utils/mapInvoiceResponse'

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
    const [showCancelModal, setShowCancelModal] = useState(false)

    // -- effects --
    useEffect(() => {
        let isMounted = true

        const loadData = async () => {
            try {
                const apiInvoice = await invoiceApis.getInvoiceByCode(invoiceCode)
                const mappedInvoice = mapInvoiceResponseToCheckoutInvoice(apiInvoice)

                if (!isMounted) return
                setInvoice(mappedInvoice)
                saveInvoiceToStorage(mappedInvoice)
            } catch (err) {
                const storedInvoice = getInvoiceFromStorage(invoiceCode)
                if (storedInvoice && isMounted) {
                    setInvoice(storedInvoice)
                }
            } finally {
                const storedDraft = getCheckoutDraft(invoiceCode)
                if (storedDraft && isMounted) setCheckoutDraft(storedDraft)
                if (isMounted) setIsLoading(false)
            }
        }

        setTimeout(() => {
            loadData()
        }, 300)

        return () => {
            isMounted = false
        }
    }, [invoiceCode])

    // -- effect: handle pending state from payment return --
    useEffect(() => {
        if (isPending && invoice && invoice.status !== 'PAID') {
            const updated = updateInvoiceStatus(invoiceCode, 'PENDING')
            if (updated) setInvoice(updated)

            // Polling simulation: check after 2s if it's paid
            const timer = setTimeout(() => {
                const paidInvoice = updateInvoiceStatus(invoiceCode, 'PAID')
                if (paidInvoice) setInvoice(paidInvoice)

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

    // -- totals calculation --
    const totals = useMemo(() => {
        if (!invoice) return { subtotal: 0, discountTotal: 0, shipping: 0, taxPercent: 0, tax: 0, total: 0 }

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

        return {
            subtotal,
            discountTotal,
            shipping,
            taxPercent,
            tax,
            total: subtotalAfterDiscount + shipping + tax
        }
    }, [invoice, checkoutDraft.address])

    // -- handlers --
    const handleAddressChange = useCallback((address: CheckoutBuyerAddress) => {
        setCheckoutDraft(prev => {
            const newDraft = { ...prev, address }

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

            saveCheckoutDraft(invoiceCode, newDraft)
            return newDraft
        })
    }, [invoice, invoiceCode])

    const handleSendInvoice = () => {
        alert('Invoice sent!')
    }

    const handleExit = () => {
        router.push('/artist/invoices')
    }

    const handleDelete = useCallback(() => {
        if (confirm('Are you sure you want to delete this invoice?')) {
            const isUuid = invoice?.id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(invoice.id)
            if (isUuid) {
                invoiceApis.deleteInvoice(invoice.id).catch(() => undefined)
            }
            deleteInvoiceFromStorage(invoiceCode)
            router.push('/artist/invoices')
        }
    }, [invoiceCode, router, invoice?.id])

    // -- LOADING --
    if (isLoading) {
        return <div className="flex min-h-screen items-center justify-center">Loading...</div>
    }

    // -- NOT FOUND --
    if (!invoice) {
        return (
            <div className="flex min-h-screen items-center justify-center flex-col gap-4">
                <h1 className="text-xl font-semibold">Invoice Not Found</h1>
                <Link href="/artist/invoices/create" className="text-blue-600 underline">Create New</Link>
            </div>
        )
    }

    const isArtistMode = !isBuyerMode
    const status = invoice.status || 'UNPAID'

    // -- PAID STATE --
    if (status === 'PAID') {
        return (
            <QuickSellCheckoutLayout
                invoiceCode={invoice.invoiceCode}
                sidebar={
                    <QuickSellCheckoutSidebar invoice={invoice} totals={totals} />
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

    // -- ARTIST MODE --
    if (isArtistMode) {
        return (
            <QuickSellCheckoutLayout
                invoiceCode={invoice.invoiceCode}
                onSendInvoice={handleSendInvoice}
                onDelete={handleDelete}
                sidebar={
                    <QuickSellCheckoutSidebar
                        invoice={invoice}
                        totals={totals}
                    />
                }
                content={
                    <div className="space-y-8">
                        {/* Status Banner */}
                        <QuickSellCheckoutStatusBanner status={status} invoiceCode={invoice.invoiceCode} />

                        {/* Artist specific: Share Panel */}
                        <div className="rounded-xl border border-blue-100 bg-blue-50 p-6">
                            <QuickSellArtistSharePanel
                                invoiceCode={invoice.invoiceCode}
                                onEnterPaymentForBuyer={() => router.push(`/artist/invoices/checkout/${invoiceCode}?buyer=true`)}
                            />
                        </div>

                        {/* Preview of what buyer sees */}
                        <div className="opacity-75 pointer-events-none relative select-none">
                            <div className="absolute inset-0 z-10 flex items-center justify-center">
                                <span className="bg-black/80 text-white px-4 py-2 rounded-full text-sm font-medium">Buyer View Preview</span>
                            </div>
                            <QuickSellCheckoutMainContent
                                address={checkoutDraft.address}
                                onAddressChange={handleAddressChange}
                            />
                        </div>
                    </div>
                }
            />
        )
    }

    // -- BUYER MODE --
    return (
        <>
            <QuickSellCheckoutLayout
                invoiceCode={invoice.invoiceCode}
                sidebar={
                    <QuickSellCheckoutSidebar
                        invoice={invoice}
                        totals={totals}
                    />
                }
                content={
                    <div className="space-y-6">
                        {/* Payment Failed Banner */}
                        {redirect_status === 'failed' && (
                            <div className="rounded-lg border border-red-200 bg-red-50 p-4 mb-4">
                                <p className="font-medium text-red-900">Payment Failed</p>
                                <p className="text-sm text-red-700">Please try again or use a different card.</p>
                            </div>
                        )}

                        <QuickSellCheckoutMainContent
                            address={checkoutDraft.address}
                            onAddressChange={handleAddressChange}
                        />
                    </div>
                }
                footer={
                    <>
                        <Button
                            variant="ghost"
                            className="h-[44px] rounded-full text-[14px] font-bold text-[#191414] hover:bg-[#F5F5F5]"
                            onClick={() => setShowCancelModal(true)}
                        >
                            Cancel
                        </Button>
                        <Button className="h-[44px] rounded-full bg-[#0066FF] px-8 text-[14px] font-bold text-white hover:bg-blue-700">
                            Pay Now
                        </Button>
                    </>
                }
            />

            <Dialog open={showCancelModal} onOpenChange={setShowCancelModal}>
                <DialogContent size="4xl" className="overflow-hidden rounded-[32px] bg-white p-0">
                    <div className="px-8 py-6">
                        <h2 className="text-[22px] font-bold text-[#191414] uppercase">
                            ARE YOU SURE YOU WANT TO EXIT?
                        </h2>
                        <p className="mt-4 text-[18px] text-[#191414]">
                            If you leave this page, your information won't be saved
                        </p>
                    </div>
                    <div className="grid grid-cols-2 border-t border-black/10 text-[18px] font-semibold">
                        <button
                            type="button"
                            onClick={() => setShowCancelModal(false)}
                            className="px-6 py-5 text-center text-[#191414] transition hover:bg-black/5"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={handleExit}
                            className="border-l border-black/10 px-6 py-5 text-center text-red-500 transition hover:bg-red-50"
                        >
                            Yes, exit flow
                        </button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    )
}
