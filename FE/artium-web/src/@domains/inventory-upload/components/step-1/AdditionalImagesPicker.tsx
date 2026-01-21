// @domains - inventory upload
import { DropzoneBase } from "@domains/inventory-upload/components/shared/DropzoneBase";
import { MediaPreviewCard } from "@domains/inventory-upload/components/shared/MediaPreviewCard";

type AdditionalImagesPickerProps = {
  images: Array<{
    id: string;
    previewUrl?: string;
    name?: string;
    size?: number;
    type?: string;
  }>;
  error?: string;
  accept: string;
  maxCount: number;
  maxSizeLabel: string;
  onAdd: (files: File[]) => void;
  onRemove: (id: string) => void;
};

export const AdditionalImagesPicker = ({
  images,
  error,
  accept,
  maxCount,
  maxSizeLabel,
  onAdd,
  onRemove,
}: AdditionalImagesPickerProps) => {
  const isAtLimit = images.length >= maxCount;

  return (
    <DropzoneBase
      title="Additional images"
      description={`Add up to ${maxCount} supporting images.`}
      helperText={`Supports GIF, PNG, JPG, JPEG, HEIC. ${maxSizeLabel}`}
      accept={accept}
      multiple
      disabled={isAtLimit}
      error={error}
      onFiles={onAdd}
    >
      {images.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((image) => (
            <MediaPreviewCard
              key={image.id}
              previewUrl={image.previewUrl}
              name={image.name}
              size={image.size}
              type={image.type}
              onRemove={() => onRemove(image.id)}
            />
          ))}
        </div>
      ) : (
        <p className="text-sm text-[#898788]">
          Optional: add detail shots, alternate angles, or installation views.
        </p>
      )}
    </DropzoneBase>
  );
};
