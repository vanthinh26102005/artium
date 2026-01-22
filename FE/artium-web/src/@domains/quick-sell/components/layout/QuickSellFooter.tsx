// @shared - components
import { Button } from '@shared/components/ui/button'

type QuickSellFooterProps = {
    onCancel?: () => void
    onSaveDraft?: () => void
    onSendToBuyer?: () => void
    onTakePayment?: () => void
    isLoading?: boolean
    isTakePaymentDisabled?: boolean
}

export const QuickSellFooter = ({
    onCancel,
    onSaveDraft,
    onSendToBuyer,
    onTakePayment,
    isLoading = false,
    isTakePaymentDisabled = false,
}: QuickSellFooterProps) => {
    return (
        <footer className="fixed right-0 bottom-0 left-0 z-20 w-full">
            <div className="flex h-[60px] w-full items-center justify-between gap-4 border-t border-black/10 bg-white px-4 py-4 lg:h-[80px] lg:px-8">
                {/* Left: Cancel/Save Draft */}
                <div className="flex flex-1 items-center gap-3">
                    {onCancel && (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onCancel}
                            disabled={isLoading}
                            className="h-[40px] rounded-full border-black/10 px-6 text-[14px] font-semibold text-[#191414] hover:shadow disabled:opacity-40 lg:h-[44px]"
                        >
                            Cancel
                        </Button>
                    )}
                    {onSaveDraft && (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onSaveDraft}
                            disabled={isLoading}
                            className="h-[40px] rounded-full border-black/10 px-6 text-[14px] font-semibold text-[#191414] hover:shadow disabled:opacity-40 lg:h-[44px]"
                        >
                            Save Draft
                        </Button>
                    )}
                </div>

                {/* Right: Action Buttons */}
                <div className="flex flex-1 items-center justify-end gap-3">
                    {onSendToBuyer && (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onSendToBuyer}
                            disabled={isLoading}
                            className="h-[40px] rounded-full border-black/10 px-6 text-[14px] font-semibold text-[#191414] hover:shadow disabled:opacity-40 lg:h-[44px]"
                        >
                            Send to Buyer
                        </Button>
                    )}
                    <Button
                        type="button"
                        onClick={onTakePayment}
                        disabled={isLoading || isTakePaymentDisabled || !onTakePayment}
                        className="flex h-[40px] items-center justify-center rounded-full bg-blue-600 px-6 text-[14px] font-semibold text-white hover:bg-blue-700 hover:shadow disabled:opacity-40 lg:h-[44px]"
                    >
                        Take Payment
                    </Button>
                </div>
            </div>
        </footer>
    )
}

