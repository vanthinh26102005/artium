// react
import { useCallback } from 'react'

// @shared - components
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@shared/components/ui/dialog'
import { Button } from '@shared/components/ui/button'

// @domains - quick-sell
import type { MockArtwork } from '../../mocks/mockArtworks'
import { mockArtworks } from '../../mocks/mockArtworks'
import { formatMoney } from '../../utils/pricing'

type QuickSellArtworkPickerModalProps = {
    isOpen: boolean
    onClose: () => void
    onSelect: (artwork: MockArtwork) => void
}

export const QuickSellArtworkPickerModal = ({
    isOpen,
    onClose,
    onSelect,
}: QuickSellArtworkPickerModalProps) => {
    // -- handlers --
    const handleSelect = useCallback(
        (artwork: MockArtwork) => {
            onSelect(artwork)
            onClose()
        },
        [onSelect, onClose],
    )

    // -- render --
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Select Artwork</DialogTitle>
                </DialogHeader>

                <div className="mt-4 space-y-3">
                    {mockArtworks.map((artwork) => (
                        <button
                            key={artwork.id}
                            type="button"
                            onClick={() => handleSelect(artwork)}
                            className="flex w-full items-center gap-4 rounded-lg border border-slate-200 p-3 text-left transition hover:border-slate-300 hover:bg-slate-50"
                        >
                            {/* Artwork Image */}
                            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                                {artwork.imageUrl ? (
                                    <img
                                        src={artwork.imageUrl}
                                        alt={artwork.name}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                                        No image
                                    </div>
                                )}
                            </div>

                            {/* Artwork Info */}
                            <div className="flex-1">
                                <h4 className="font-medium text-slate-900">{artwork.name}</h4>
                                <p className="text-sm text-slate-500">{artwork.artistName}</p>
                                <p className="mt-1 text-sm font-semibold text-slate-900">
                                    {formatMoney(artwork.price)}
                                </p>
                            </div>
                        </button>
                    ))}
                </div>

                <div className="mt-4 flex justify-end">
                    <Button type="button" variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                </div>

                <p className="mt-2 text-center text-xs text-slate-500">
                    Real artwork search coming in PR3
                </p>
            </DialogContent>
        </Dialog>
    )
}
