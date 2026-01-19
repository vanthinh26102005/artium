// @shared - components
import { Button } from "@shared/components/ui/button";

type UploadArtworkMenuProps = {
  triggerLabel?: string;
  onClick?: () => void;
};

export const UploadArtworkMenu = ({
  triggerLabel = "Upload Artwork",
  onClick,
}: UploadArtworkMenuProps) => {
  // -- state --

  // -- derived --

  // -- handlers --
  const handleClick = () => {
    onClick?.();
  };

  // -- render --
  return (
    <Button
      variant="outline"
      size="lg"
      className="border-primary! font-bold! text-primary! hover:bg-primary/10!"
      onClick={handleClick}
    >
      {triggerLabel}
    </Button>
  );
};
