// react
import type { ReactNode } from 'react'
import Link from 'next/link'

// icons
import { X } from 'lucide-react'

// shared
import { Button } from '@shared/components/ui/button'

type BuyerCheckoutLayoutProps = {
    children: ReactNode
    orderSummary: ReactNode
    onCancel?: () => void
    onContinue?: () => void
    continueLabel?: string
    isContinueDisabled?: boolean
    isLoading?: boolean
}

export const BuyerCheckoutLayout = ({
    children,
    orderSummary,
    onCancel,
    onContinue,
    continueLabel = 'Continue',
    isContinueDisabled = false,
    isLoading = false,
}: BuyerCheckoutLayoutProps) => {
    return (
        <div className="flex min-h-screen flex-col bg-[#FDFDFD] font-sans text-[#191414]">
            {/* Header - Full Width */}
            <header className="fixed top-0 left-0 right-0 z-30 border-b border-black/10 bg-white">
                <div className="flex h-[60px] w-full items-center justify-center px-4 lg:h-[80px] lg:px-8">
                    {/* X Button - Far Left */}
                    <div className="absolute left-4 lg:left-8">
                        <Link href="/">
                            <button className="flex h-10 w-10 items-center justify-center rounded-full text-[#191414] transition hover:bg-black/5">
                                <X className="h-5 w-5" />
                            </button>
                        </Link>
                    </div>

                    {/* Title - Centered */}
                    <h1 className="text-[16px] font-bold text-[#191414] lg:text-[22px]">Checkout</h1>
                </div>
            </header>

            {/* Main Content - Full Width with padding, added more top margin */}
            <main className="w-full px-4 pt-[90px] pb-[100px] lg:px-8 lg:pt-[112px] lg:pb-[120px]">
                <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-[1fr_420px] xl:grid-cols-[1fr_480px]">
                    {/* Left Column - Forms */}
                    <div className="space-y-6">
                        {children}
                    </div>

                    {/* Right Column - Order Summary */}
                    <div className="lg:sticky lg:top-[112px] lg:self-start">
                        {orderSummary}
                    </div>
                </div>
            </main>

            {/* Footer - Full Width Edge to Edge */}
            <footer className="fixed bottom-0 left-0 right-0 z-20 w-full">
                <div className="flex h-[60px] w-full items-center justify-between gap-4 border-t border-black/10 bg-white px-4 py-4 lg:h-[80px] lg:px-8">
                    {/* Cancel/Previous - Far Left */}
                    <div className="flex flex-1 items-center">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onCancel}
                            className="h-[40px] rounded-full border-black/10 px-6 text-[14px] font-semibold text-[#191414] hover:shadow disabled:opacity-40 lg:h-[44px]"
                        >
                            Cancel
                        </Button>
                    </div>

                    {/* Continue - Far Right */}
                    <div className="flex flex-1 items-center justify-end">
                        <Button
                            type="button"
                            onClick={onContinue}
                            disabled={isContinueDisabled || isLoading}
                            className="h-[40px] rounded-full bg-[#0066FF] px-6 text-[14px] font-semibold text-white hover:bg-blue-700 hover:shadow disabled:opacity-40 lg:h-[44px]"
                        >
                            {isLoading ? 'Processing...' : continueLabel}
                        </Button>
                    </div>
                </div>
            </footer>
        </div>
    )
}
