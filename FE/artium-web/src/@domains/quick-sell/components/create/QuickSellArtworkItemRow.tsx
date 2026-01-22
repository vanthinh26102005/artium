// react
import { useCallback } from 'react'

// icons
import { Trash2 } from 'lucide-react'

// @shared - components
import { Button } from '@shared/components/ui/button'
import { Input } from '@shared/components/ui/input'

// @domains - quick-sell
import type { ArtworkLineItem } from '../../types/quickSellDraft'
import { formatMoney, calculateItemTotal } from '../../utils/pricing'

type QuickSellArtworkItemRowProps = {
    item: ArtworkLineItem
    index: number
    onUpdate: (index: number, updates: Partial<ArtworkLineItem>) => void
    onRemove: (index: number) => void
    errors?: { [key: string]: string }
}

export const QuickSellArtworkItemRow = ({
    item,
    index,
    onUpdate,
    onRemove,
    errors = {},
}: QuickSellArtworkItemRowProps) => {
    // -- handlers --
    const handlePriceChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const value = parseFloat(e.target.value) || 0
            onUpdate(index, { price: value })
        },
        [index, onUpdate],
    )

    const handleDiscountChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const value = parseFloat(e.target.value) || 0
            onUpdate(index, { discountPercent: Math.min(100, Math.max(0, value)) })
        },
        [index, onUpdate],
    )

    const handleQuantityChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const value = parseInt(e.target.value) || 1
            onUpdate(index, { quantity: Math.max(1, value) })
        },
        [index, onUpdate],
    )

    const handleRemove = useCallback(() => {
        onRemove(index)
    }, [index, onRemove])

    // -- derived --
    const itemTotal = calculateItemTotal(item)
    const priceError = errors[`items.${index}.price`]
    const discountError = errors[`items.${index}.discountPercent`]

    // -- render --
    return (
        <div className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex items-start gap-4">
                {/* Artwork Image */}
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    {item.artworkImageUrl ? (
                        <img
                            src={item.artworkImageUrl}
                            alt={item.artworkName}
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
                    <h4 className="font-medium text-slate-900">{item.artworkName}</h4>
                    {item.artistName && (
                        <p className="text-sm text-slate-500">{item.artistName}</p>
                    )}

                    {/* Price, Discount, Quantity row */}
                    <div className="mt-3 grid grid-cols-3 gap-3">
                        <div>
                            <label className="mb-1 block text-xs font-medium text-slate-600">
                                Price ($)
                            </label>
                            <Input
                                type="number"
                                min="0"
                                step="0.01"
                                value={item.price}
                                onChange={handlePriceChange}
                                className={`h-8 text-sm ${priceError ? 'border-red-500' : ''}`}
                            />
                            {priceError && (
                                <p className="mt-0.5 text-xs text-red-500">{priceError}</p>
                            )}
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium text-slate-600">
                                Discount (%)
                            </label>
                            <Input
                                type="number"
                                min="0"
                                max="100"
                                value={item.discountPercent}
                                onChange={handleDiscountChange}
                                className={`h-8 text-sm ${discountError ? 'border-red-500' : ''}`}
                            />
                            {discountError && (
                                <p className="mt-0.5 text-xs text-red-500">{discountError}</p>
                            )}
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-medium text-slate-600">
                                Qty
                            </label>
                            <Input
                                type="number"
                                min="1"
                                value={item.quantity}
                                onChange={handleQuantityChange}
                                className="h-8 text-sm"
                            />
                        </div>
                    </div>
                </div>

                {/* Remove button */}
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={handleRemove}
                    className="text-slate-400 hover:text-red-500"
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>

            {/* Item Total */}
            <div className="mt-3 flex justify-end border-t border-slate-100 pt-3">
                <span className="text-sm font-medium text-slate-900">
                    Item Total: {formatMoney(itemTotal)}
                </span>
            </div>
        </div>
    )
}
