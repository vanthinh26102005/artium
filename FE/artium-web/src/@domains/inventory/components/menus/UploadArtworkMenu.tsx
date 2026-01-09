// @shared - components
import { Button } from "@shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@shared/components/ui/dropdown-menu";

type UploadArtworkMenuProps = {
  triggerLabel?: string;
};

export const UploadArtworkMenu = ({
  triggerLabel = "Upload Artwork",
}: UploadArtworkMenuProps) => {
  // -- state --

  // -- derived --

  // -- handlers --

  // -- render --
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="border-blue-500 bg-white text-blue-600 hover:bg-blue-50"
        >
          {triggerLabel}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-48" align="end">
        <DropdownMenuItem className="text-slate-700">
          Upload single artwork
        </DropdownMenuItem>
        <DropdownMenuItem className="text-slate-700">
          Bulk upload
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
