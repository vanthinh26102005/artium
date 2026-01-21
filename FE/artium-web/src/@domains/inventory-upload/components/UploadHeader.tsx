// third-party
import { XMarkIcon } from "@heroicons/react/24/outline";

// @shared - components
import { Button } from "@shared/components/ui/button";

type UploadHeaderProps = {
  title?: string;
  draftArtworkId?: string | null;
  onClose?: () => void;
};

export const UploadHeader = ({
  title = "Upload Artwork",
  draftArtworkId,
  onClose,
}: UploadHeaderProps) => {
  return (
    <header className="fixed left-0 right-0 top-0 z-10 border-b border-black/10 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[72px] w-full max-w-6xl items-center justify-between px-4 lg:px-10">
        <div className="flex flex-col">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-black/50">
            Artwork upload
          </span>
          <span className="text-lg font-semibold text-[#191414]">{title}</span>
        </div>
        <div className="flex items-center gap-3">
          {draftArtworkId ? (
            <span className="hidden rounded-full border border-black/10 bg-[#F5F5F5] px-3 py-1 text-xs font-semibold text-[#191414] sm:inline-flex">
              Draft {draftArtworkId.slice(0, 8)}
            </span>
          ) : null}
          <Button
            type="button"
            aria-label="Close upload"
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="rounded-full border border-black/10 bg-white hover:bg-[#F5F5F5]"
          >
            <XMarkIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
};
