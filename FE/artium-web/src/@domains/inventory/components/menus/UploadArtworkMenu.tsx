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
      className="border-blue-500 bg-white font-bold! text-blue-600 hover:bg-blue-50"
      onClick={handleClick}
    >
      {triggerLabel}
    </Button>
  );
};
