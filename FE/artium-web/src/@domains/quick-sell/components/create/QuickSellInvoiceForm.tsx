// react
import { useCallback, useState, useMemo } from 'react'

// icons
import { Plus, Image, FileText } from 'lucide-react'

// @shared - components
import { Button } from '@shared/components/ui/button'
import { Input } from '@shared/components/ui/input'
import { Textarea } from '@shared/components/ui/textarea'
import { Switch } from '@shared/components/ui/switch'
import { Label } from '@shared/components/ui/label'

// @domains - quick-sell
import type {
    QuickSellInvoiceDraft,
    QuickSellLineItem,
    CustomLineItem,
    ArtworkLineItem,
} from '../../types/quickSellDraft'
import { createCustomLineItem, createArtworkLineItem } from '../../types/quickSellDraft'
import { validateInvoiceDraft } from '../../types/quickSellValidation'
import type { MockArtwork } from '../../mocks/mockArtworks'
import { QuickSellCustomItemRow } from './QuickSellCustomItemRow'
import { QuickSellArtworkItemRow } from './QuickSellArtworkItemRow'
import { QuickSellArtworkPickerModal } from './QuickSellArtworkPickerModal'

type QuickSellInvoiceFormProps = {
    draft: QuickSellInvoiceDraft
    onChange: (draft: QuickSellInvoiceDraft) => void
}

export const QuickSellInvoiceForm = ({
    draft,
    onChange,
}: QuickSellInvoiceFormProps) => {
    // -- state --
    const [isArtworkPickerOpen, setIsArtworkPickerOpen] = useState(false)

    // -- derived --
    const validation = useMemo(() => validateInvoiceDraft(draft), [draft])
    const errorMap = useMemo(() => {
        const map: { [key: string]: string } = {}
        validation.errors.forEach((error) => {
            map[error.field] = error.message
        })
        return map
    }, [validation])

    // -- handlers --
    const handleBuyerChange = useCallback(
        (field: keyof QuickSellInvoiceDraft['buyer'], value: string) => {
            onChange({
                ...draft,
                buyer: { ...draft.buyer, [field]: value },
            })
        },
        [draft, onChange],
    )

    const handleAddCustomItem = useCallback(() => {
        const newItem = createCustomLineItem()
        onChange({
            ...draft,
            items: [...draft.items, newItem],
        })
    }, [draft, onChange])

    const handleSelectArtwork = useCallback(
        (artwork: MockArtwork) => {
            const newItem = createArtworkLineItem({
                id: artwork.id,
                name: artwork.name,
                imageUrl: artwork.imageUrl,
                artistName: artwork.artistName,
                price: artwork.price,
            })
            onChange({
                ...draft,
                items: [...draft.items, newItem],
            })
        },
        [draft, onChange],
    )

    const handleUpdateItem = useCallback(
        (index: number, updates: Partial<QuickSellLineItem>) => {
            const newItems = draft.items.map((item, i) => {
                if (i === index) {
                    return { ...item, ...updates } as QuickSellLineItem
                }
                return item
            })
            onChange({ ...draft, items: newItems })
        },
        [draft, onChange],
    )

    const handleRemoveItem = useCallback(
        (index: number) => {
            const newItems = draft.items.filter((_, i) => i !== index)
            onChange({ ...draft, items: newItems })
        },
        [draft, onChange],
    )

    const handleTaxToggle = useCallback(
        (checked: boolean) => {
            onChange({ ...draft, isApplySalesTax: checked })
        },
        [draft, onChange],
    )

    const handleTaxPercentChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const value = parseFloat(e.target.value) || 0
            onChange({ ...draft, taxPercent: Math.min(100, Math.max(0, value)) })
        },
        [draft, onChange],
    )

    const handleShippingToggle = useCallback(
        (checked: boolean) => {
            onChange({ ...draft, isArtistHandlesShipping: checked })
        },
        [draft, onChange],
    )

    const handleShippingFeeChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const value = parseFloat(e.target.value) || 0
            onChange({ ...draft, shippingFee: Math.max(0, value) })
        },
        [draft, onChange],
    )

    // -- render --
    return (
        <div className="space-y-6">
            {/* Buyer Information Section */}
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-semibold text-slate-900">Buyer Information</h2>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="buyer-name" className="text-sm font-medium text-slate-700">
                            Name
                        </Label>
                        <Input
                            id="buyer-name"
                            type="text"
                            value={draft.buyer.name}
                            onChange={(e) => handleBuyerChange('name', e.target.value)}
                            placeholder="Enter buyer's name"
                            className="mt-1"
                        />
                    </div>
                    <div>
                        <Label htmlFor="buyer-email" className="text-sm font-medium text-slate-700">
                            Email
                        </Label>
                        <Input
                            id="buyer-email"
                            type="email"
                            value={draft.buyer.email}
                            onChange={(e) => handleBuyerChange('email', e.target.value)}
                            placeholder="Enter buyer's email"
                            className={`mt-1 ${errorMap['buyer.email'] ? 'border-red-500' : ''}`}
                        />
                        {errorMap['buyer.email'] && (
                            <p className="mt-1 text-sm text-red-500">{errorMap['buyer.email']}</p>
                        )}
                    </div>
                    <div>
                        <Label htmlFor="buyer-message" className="text-sm font-medium text-slate-700">
                            Message (optional)
                        </Label>
                        <Textarea
                            id="buyer-message"
                            value={draft.buyer.message || ''}
                            onChange={(e) => handleBuyerChange('message', e.target.value)}
                            placeholder="Add a personal message..."
                            className="mt-1"
                            rows={3}
                        />
                    </div>
                </div>
            </div>

            {/* Line Items Section */}
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-semibold text-slate-900">Items</h2>

                {/* Items Error */}
                {errorMap['items'] && (
                    <div className="mb-4 rounded-lg bg-red-50 p-3">
                        <p className="text-sm text-red-600">{errorMap['items']}</p>
                    </div>
                )}

                {/* Items List */}
                {draft.items.length > 0 && (
                    <div className="mb-4 space-y-3">
                        {draft.items.map((item, index) =>
                            item.type === 'artwork' ? (
                                <QuickSellArtworkItemRow
                                    key={item.id}
                                    item={item as ArtworkLineItem}
                                    index={index}
                                    onUpdate={handleUpdateItem as any}
                                    onRemove={handleRemoveItem}
                                    errors={errorMap}
                                />
                            ) : (
                                <QuickSellCustomItemRow
                                    key={item.id}
                                    item={item as CustomLineItem}
                                    index={index}
                                    onUpdate={handleUpdateItem as any}
                                    onRemove={handleRemoveItem}
                                    errors={errorMap}
                                />
                            ),
                        )}
                    </div>
                )}

                {/* Add Item Buttons */}
                <div className="flex gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsArtworkPickerOpen(true)}
                        className="flex-1 h-10 border-dashed border-2"
                    >
                        <Image className="mr-2 h-4 w-4" />
                        Add Artwork
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleAddCustomItem}
                        className="flex-1 h-10 border-dashed border-2"
                    >
                        <FileText className="mr-2 h-4 w-4" />
                        Add Custom Item
                    </Button>
                </div>
            </div>

            {/* Tax & Shipping Section */}
            <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-semibold text-slate-900">Tax & Shipping</h2>
                <div className="space-y-4">
                    {/* Tax Toggle */}
                    <div className="flex items-center justify-between">
                        <Label htmlFor="apply-tax" className="text-sm font-medium text-slate-700">
                            Apply Sales Tax
                        </Label>
                        <Switch
                            id="apply-tax"
                            checked={draft.isApplySalesTax}
                            onCheckedChange={handleTaxToggle}
                        />
                    </div>

                    {/* Tax Percent */}
                    {draft.isApplySalesTax && (
                        <div>
                            <Label htmlFor="tax-percent" className="text-sm font-medium text-slate-700">
                                Tax Rate (%)
                            </Label>
                            <Input
                                id="tax-percent"
                                type="number"
                                min="0"
                                max="100"
                                step="0.01"
                                value={draft.taxPercent}
                                onChange={handleTaxPercentChange}
                                className="mt-1 w-32"
                            />
                        </div>
                    )}

                    {/* Shipping Toggle */}
                    <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                        <div>
                            <Label htmlFor="artist-shipping" className="text-sm font-medium text-slate-700">
                                Artist Handles Shipping
                            </Label>
                            <p className="text-xs text-slate-500">
                                {draft.isArtistHandlesShipping
                                    ? 'Shipping is free for the buyer'
                                    : 'Buyer will pay shipping'}
                            </p>
                        </div>
                        <Switch
                            id="artist-shipping"
                            checked={draft.isArtistHandlesShipping}
                            onCheckedChange={handleShippingToggle}
                        />
                    </div>

                    {/* Shipping Fee */}
                    {!draft.isArtistHandlesShipping && (
                        <div>
                            <Label htmlFor="shipping-fee" className="text-sm font-medium text-slate-700">
                                Shipping Fee ($)
                            </Label>
                            <Input
                                id="shipping-fee"
                                type="number"
                                min="0"
                                step="0.01"
                                value={draft.shippingFee}
                                onChange={handleShippingFeeChange}
                                className="mt-1 w-32"
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* Artwork Picker Modal */}
            <QuickSellArtworkPickerModal
                isOpen={isArtworkPickerOpen}
                onClose={() => setIsArtworkPickerOpen(false)}
                onSelect={handleSelectArtwork}
            />
        </div>
    )
}
