// @domains - inventory upload
import { DropzoneBase } from "@domains/inventory-upload/components/shared/DropzoneBase";
import { MediaPreviewCard } from "@domains/inventory-upload/components/shared/MediaPreviewCard";

type CoverDropzoneProps = {
  coverImage: {
    previewUrl?: string;
    name?: string;
    size?: number;
    type?: string;
  };
  error?: string;
  accept: string;
  maxSizeLabel: string;
  onSelect: (file: File) => void;
  onRemove: () => void;
};

export const CoverDropzone = ({
  coverImage,
  error,
  accept,
  maxSizeLabel,
  onSelect,
  onRemove,
}: CoverDropzoneProps) => {
  return (
    <DropzoneBase
      title="Cover image"
      description="Select a primary image for your artwork."
      helperText={`Supports GIF, PNG, JPG, JPEG, HEIC. ${maxSizeLabel}`}
      accept={accept}
      multiple={false}
      error={error}
      onFiles={(files) => {
        if (files[0]) {
          onSelect(files[0]);
        }
      }}
    >
      {coverImage.previewUrl ? (
        <MediaPreviewCard
          previewUrl={coverImage.previewUrl}
          name={coverImage.name}
          size={coverImage.size}
          type={coverImage.type}
          onRemove={onRemove}
        />
      ) : (
        <p className="text-sm text-[#898788]">
          A cover image is required to publish your artwork.
        </p>
      )}
    </DropzoneBase>
  );
};
