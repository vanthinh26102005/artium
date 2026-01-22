// @shared - components
import { Button } from '@shared/components/ui/button'

type UploadArtworkMenuProps = {
  triggerLabel?: string
  onClick?: () => void
}

export const UploadArtworkMenu = ({
  triggerLabel = 'Upload Artwork',
  onClick,
}: UploadArtworkMenuProps) => {
  // -- state --

  // -- derived --

  // -- handlers --
  const handleClick = () => {
    onClick?.()
  }

  // -- render --
  return (
    <Button
      variant="outline"
      size="lg"
      className="border-primary! text-primary! hover:bg-primary/10! font-bold!"
      onClick={handleClick}
    >
      {triggerLabel}
    </Button>
  )
}
