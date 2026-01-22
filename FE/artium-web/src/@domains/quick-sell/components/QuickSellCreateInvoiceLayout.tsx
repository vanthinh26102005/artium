// react
import { ReactNode } from 'react'

// @domains - quick-sell
import { QuickSellHeader } from './layout/QuickSellHeader'
import { QuickSellFooter } from './layout/QuickSellFooter'

type QuickSellCreateInvoiceLayoutProps = {
    leftColumn: ReactNode
    rightColumn: ReactNode
    onCancel?: () => void
    onSaveDraft?: () => void
    onSendToBuyer?: () => void
    onTakePayment?: () => void
    isTakePaymentDisabled?: boolean
    isLoading?: boolean
}

export const QuickSellCreateInvoiceLayout = ({
    leftColumn,
    rightColumn,
    onCancel,
    onSaveDraft,
    onSendToBuyer,
    onTakePayment,
    isTakePaymentDisabled = false,
    isLoading = false,
}: QuickSellCreateInvoiceLayoutProps) => {
    return (
        <div className="flex min-h-screen flex-col bg-[#FDFDFD] text-[#191414]">
            <QuickSellHeader title="Create Invoice" />

            <main className="w-full px-4 pt-[80px] pb-[100px] lg:px-8 lg:pt-[100px] lg:pb-[120px]">
                <div className="mx-auto max-w-7xl">
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                        {/* Left Column - Form */}
                        <div className="space-y-6">{leftColumn}</div>

                        {/* Right Column - Preview (Sticky) */}
                        <div className="lg:sticky lg:top-[100px] lg:h-fit">{rightColumn}</div>
                    </div>
                </div>
            </main>

            <QuickSellFooter
                onCancel={onCancel}
                onSaveDraft={onSaveDraft}
                onSendToBuyer={onSendToBuyer}
                onTakePayment={onTakePayment}
                isTakePaymentDisabled={isTakePaymentDisabled}
                isLoading={isLoading}
            />
        </div>
    )
}


