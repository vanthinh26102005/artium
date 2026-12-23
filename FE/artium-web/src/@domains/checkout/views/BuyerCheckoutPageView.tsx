// react
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/router'

// @domains - checkout
import { BuyerCheckoutLayout } from '../components/BuyerCheckoutLayout'
import { BuyerCheckoutContactForm } from '../components/BuyerCheckoutContactForm'
import { BuyerCheckoutOrderSummary } from '../components/BuyerCheckoutOrderSummary'
import {
    defaultBuyerCheckoutDraft,
    type BuyerCheckoutDraft,
    type BuyerContactInfo,
    type BuyerShippingAddress,
    type DeliveryMethod,
    type ArtworkForCheckout,
    type CheckoutPricing,
} from '../types/buyerCheckoutTypes'

// @domains - auth
import { useAuthStore } from '@domains/auth/stores/useAuthStore'

// @shared - apis
import artworkApis, { type ArtworkApiItem } from '@shared/apis/artworkApis'
import messagingApis from '@shared/apis/messagingApis'

type BuyerCheckoutPageViewProps = {
    artworkId: string
}

const mapArtworkForCheckout = (artwork: ArtworkApiItem): ArtworkForCheckout => {
    const price = Number(artwork.price) || 0

    return {
        id: artwork.id,
        sellerId: artwork.sellerId,
        isSold: artwork.status !== 'ACTIVE',
        title: artwork.title,
        artistName: artwork.creatorName || 'Artist',
        price,
        priceLabel: `$${price.toLocaleString('en-US')}`,
        coverUrl:
            artwork.thumbnailUrl || artwork.images?.[0]?.secureUrl || artwork.images?.[0]?.url || '',
        medium: artwork.materials ?? undefined,
    }
}

// Payment happens later: the seller answers the request with a Quick Sell invoice.
const buildPurchaseRequest = (
    artwork: ArtworkForCheckout,
    pricing: CheckoutPricing,
    { contact, deliveryMethod, shippingAddress }: BuyerCheckoutDraft,
) => {
    const address = [
        shippingAddress.addressLine1,
        shippingAddress.addressLine2,
        shippingAddress.city,
        shippingAddress.state,
        shippingAddress.postalCode,
        shippingAddress.country,
    ]
        .filter(Boolean)
        .join(', ')

    return [
        `Purchase request: "${artwork.title}"`,
        `Total with shipping: $${pricing.total.toLocaleString('en-US', { maximumFractionDigits: 2 })}`,
        `Name: ${contact.firstName} ${contact.lastName}`,
        `Email: ${contact.email}`,
        `Phone: ${contact.phoneCountryCode} ${contact.phone}`,
        deliveryMethod === 'pickup' ? 'Delivery: pickup' : `Ship to: ${address}`,
        `${window.location.origin}/artworks/${artwork.id}`,
    ].join('\n')
}

export const BuyerCheckoutPageView = ({ artworkId }: BuyerCheckoutPageViewProps) => {
    const router = useRouter()
    const { user, isAuthenticated, isHydrated } = useAuthStore()

    // -- state --
    const [draft, setDraft] = useState<BuyerCheckoutDraft>(defaultBuyerCheckoutDraft)
    const [artwork, setArtwork] = useState<ArtworkForCheckout | null>(null)
    const [isFetching, setIsFetching] = useState(true)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (isHydrated && !isAuthenticated) {
            void router.replace(`/login?returnUrl=${encodeURIComponent(`/checkout/${artworkId}`)}`)
        }
    }, [artworkId, isAuthenticated, isHydrated, router])

    useEffect(() => {
        let cancelled = false

        artworkApis
            .getArtworkById(artworkId)
            .then((item) => {
                if (!cancelled) setArtwork(item ? mapArtworkForCheckout(item) : null)
            })
            .catch(() => {
                if (!cancelled) setArtwork(null)
            })
            .finally(() => {
                if (!cancelled) setIsFetching(false)
            })

        return () => {
            cancelled = true
        }
    }, [artworkId])

    // -- effect: prefill user info --
    useEffect(() => {
        if (isAuthenticated && user) {
            // Split display name into first/last if possible
            const nameParts = (user.displayName || user.username || '').split(' ')
            const firstName = nameParts[0] || ''
            const lastName = nameParts.slice(1).join(' ') || ''

            setDraft((prev) => ({
                ...prev,
                contact: {
                    ...prev.contact,
                    firstName,
                    lastName,
                    email: user.email || '',
                },
            }))
        }
    }, [isAuthenticated, user])

    // -- pricing calculation --
    const pricing: CheckoutPricing = useMemo(() => {
        if (!artwork) return { artworkPrice: 0, shippingFee: 0, discount: 0, total: 0 }

        const artworkPrice = artwork.price
        // 5% shipping for domestic, 8% for international
        const shippingRate = draft.shippingAddress.country === 'US' ? 0.05 : 0.08
        const shippingFee = draft.deliveryMethod === 'ship_by_platform' ? artworkPrice * shippingRate : 0
        const discount = 0
        const total = artworkPrice + shippingFee - discount

        return { artworkPrice, shippingFee, discount, total }
    }, [artwork, draft.deliveryMethod, draft.shippingAddress.country])

    // -- handlers --
    const handleContactChange = useCallback((contact: BuyerContactInfo) => {
        setDraft((prev) => ({ ...prev, contact }))
    }, [])

    const handleDeliveryMethodChange = useCallback((deliveryMethod: DeliveryMethod) => {
        setDraft((prev) => ({ ...prev, deliveryMethod }))
    }, [])

    const handleShippingAddressChange = useCallback((shippingAddress: BuyerShippingAddress) => {
        setDraft((prev) => ({ ...prev, shippingAddress }))
    }, [])

    const handleCancel = useCallback(() => {
        router.back()
    }, [router])

    // -- validation --
    const isFormValid = useMemo(() => {
        const { contact, deliveryMethod, shippingAddress } = draft
        const contactValid = !!(contact.firstName && contact.lastName && contact.email && contact.phone)

        if (deliveryMethod === 'pickup') return contactValid

        const addressValid = !!(
            shippingAddress.addressLine1 &&
            shippingAddress.city &&
            shippingAddress.state &&
            shippingAddress.postalCode
        )
        return contactValid && addressValid
    }, [draft])

    const handleSubmit = async () => {
        if (!artwork || !user?.id) return

        setIsLoading(true)
        setError(null)

        try {
            const conversation = await messagingApis.createConversation({
                participantIds: [user.id, artwork.sellerId],
            })
            await messagingApis.sendMessage({
                senderId: user.id,
                conversationId: conversation.id,
                content: buildPurchaseRequest(artwork, pricing, draft),
            })
            await router.push('/messages')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not send your request.')
            setIsLoading(false)
        }
    }

    if (isFetching) {
        return <div className="flex min-h-screen items-center justify-center">Loading...</div>
    }

    // -- not found --
    if (!artwork) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="text-center">
                    <h1 className="text-xl font-bold text-[#191414]">Artwork Not Found</h1>
                    <p className="mt-2 text-[#595959]">The artwork you're looking for doesn't exist.</p>
                    <button
                        onClick={() => router.push('/discover')}
                        className="mt-4 text-[#0066FF] hover:underline"
                    >
                        Go to Discover
                    </button>
                </div>
            </div>
        )
    }

    const isOwnArtwork = artwork.sellerId === user?.id

    return (
        <BuyerCheckoutLayout
            onCancel={handleCancel}
            onContinue={handleSubmit}
            continueLabel="Send purchase request"
            isContinueDisabled={!isFormValid || artwork.isSold || isOwnArtwork}
            isLoading={isLoading}
            orderSummary={<BuyerCheckoutOrderSummary artwork={artwork} pricing={pricing} />}
        >
            <p className="rounded-2xl bg-blue-50 p-4 text-sm text-slate-700">
                {artwork.isSold
                    ? 'This artwork is no longer available.'
                    : isOwnArtwork
                      ? 'This is your own artwork.'
                      : 'You are not charged now. Your details are sent to the seller, who replies with an invoice to pay.'}
            </p>
            {error && (
                <p role="alert" className="text-sm text-rose-600">
                    {error}
                </p>
            )}
            <BuyerCheckoutContactForm
                contact={draft.contact}
                deliveryMethod={draft.deliveryMethod}
                shippingAddress={draft.shippingAddress}
                onContactChange={handleContactChange}
                onDeliveryMethodChange={handleDeliveryMethodChange}
                onShippingAddressChange={handleShippingAddressChange}
            />
        </BuyerCheckoutLayout>
    )
}
