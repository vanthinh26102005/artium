'use client'

import { useState } from 'react'
import { Heart, Bookmark, Share2 } from 'lucide-react'
import { cn } from '@shared/lib/utils'
import { ToastPortal } from '@domains/events/components/ui/ToastPortal'

type ArtworkActionsProps = {
    likesCount: number
    isLiked?: boolean
    isSaved?: boolean
    onLike?: () => void
    onSave?: () => void
    onShare?: () => void
}

export const ArtworkActions = ({
    likesCount,
    isLiked = false,
    isSaved = false,
    onLike,
    onSave,
    onShare,
}: ArtworkActionsProps) => {
    const [liked, setLiked] = useState(isLiked)
    const [saved, setSaved] = useState(isSaved)
    const [currentLikes, setCurrentLikes] = useState(likesCount)
    const [showToast, setShowToast] = useState(false)

    const handleLike = () => {
        setLiked((prev) => !prev)
        setCurrentLikes((prev) => (liked ? prev - 1 : prev + 1))
        onLike?.()
    }

    const handleSave = () => {
        setSaved((prev) => !prev)
        onSave?.()
    }

    const handleShare = () => {
        // Copy link to clipboard
        navigator.clipboard.writeText(window.location.href)
        setShowToast(true)
        // Auto hide toast after 3 seconds
        setTimeout(() => {
            setShowToast(false)
        }, 3000)
        onShare?.()
    }

    return (
        <>
            <div className="flex items-center justify-center gap-8 py-4">
                {/* Like Button */}
                <button
                    onClick={handleLike}
                    className="flex cursor-pointer items-center gap-2 text-slate-600 transition-colors hover:text-slate-900"
                    style={{ fontFamily: 'Inter', fontSize: '14px', lineHeight: '20px', fontWeight: 500, letterSpacing: '0%' }}
                >
                    <Heart
                        className={cn(
                            'h-5 w-5 transition-all duration-200',
                            liked ? 'fill-rose-500 text-rose-500' : 'text-slate-600',
                        )}
                    />
                    <span>{currentLikes} Likes</span>
                </button>

                {/* Save Button */}
                <button
                    onClick={handleSave}
                    className="flex cursor-pointer items-center gap-2 text-slate-600 transition-colors hover:text-slate-900"
                    style={{ fontFamily: 'Inter', fontSize: '14px', lineHeight: '20px', fontWeight: 500, letterSpacing: '0%' }}
                >
                    <Bookmark
                        className={cn(
                            'h-5 w-5 transition-all duration-200',
                            saved ? 'fill-blue-500 text-blue-500' : 'text-slate-600',
                        )}
                    />
                    <span>Save</span>
                </button>

                {/* Share Button */}
                <button
                    onClick={handleShare}
                    className="flex cursor-pointer items-center gap-2 text-slate-600 transition-colors hover:text-slate-900"
                    style={{ fontFamily: 'Inter', fontSize: '14px', lineHeight: '20px', fontWeight: 500, letterSpacing: '0%' }}
                >
                    <Share2 className="h-5 w-5 text-slate-600" />
                    <span>Share</span>
                </button>
            </div>

            {/* Toast Notification */}
            {showToast && (
                <ToastPortal
                    message="Share link copied to the clipboard"
                    variant="success"
                    onClose={() => setShowToast(false)}
                />
            )}
        </>
    )
}
