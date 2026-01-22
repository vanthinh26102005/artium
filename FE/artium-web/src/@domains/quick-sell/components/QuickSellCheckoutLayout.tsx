// react
import { ReactNode } from 'react'

// @domains - quick-sell
import { QuickSellHeader } from './layout/QuickSellHeader'

type QuickSellCheckoutLayoutProps = {
    header: ReactNode
    content: ReactNode
}

export const QuickSellCheckoutLayout = ({ header, content }: QuickSellCheckoutLayoutProps) => {
    return (
        <div className="flex min-h-screen flex-col bg-[#FDFDFD] text-[#191414]">
            <QuickSellHeader title="Invoice Checkout" />

            {/* Custom Header Section (with status/toggle) */}
            <div className="w-full pt-[60px] lg:pt-[80px]">
                {header}
            </div>

            {/* Main Content */}
            <main className="w-full px-4 pb-8 lg:px-8">
                <div className="mx-auto max-w-4xl">{content}</div>
            </main>
        </div>
    )
}
