// @domains - inventory upload
import { DropzoneBase } from "@domains/inventory-upload/components/shared/DropzoneBase";
import { MediaPreviewCard } from "@domains/inventory-upload/components/shared/MediaPreviewCard";

type VideoPickerProps = {
  video?: {
    previewUrl?: string;
    name?: string;
    size?: number;
    type?: string;
  };
  error?: string;
  accept: string;
  maxSizeLabel: string;
  disabled?: boolean;
  title?: string;
  description?: string;
  helperText?: string;
  variant?: "card" | "inline";
  containerClassName?: string;
  dropzoneClassName?: string;
  onSelect: (file: File) => void;
  onRemove: () => void;
};

export const VideoPicker = ({
  video,
  error,
  accept,
  maxSizeLabel,
  disabled = false,
  title = "Moment video",
  description = "Add a short behind-the-scenes clip.",
  helperText,
  variant,
  containerClassName,
  dropzoneClassName,
  onSelect,
  onRemove,
}: VideoPickerProps) => {
  return (
    <DropzoneBase
      title={title}
      description={description}
      helperText={
        helperText ??
        (disabled
          ? "Video uploads are available in Step 2."
          : `Supported MP4, MOV, WEBM. ${maxSizeLabel}`)
      }
      accept={accept}
      multiple={false}
      disabled={disabled}
      variant={variant}
      containerClassName={containerClassName}
      dropzoneClassName={dropzoneClassName}
      error={error}
      onFiles={(files) => {
        if (files[0]) {
          onSelect(files[0]);
        }
      }}
    >
      {video?.previewUrl ? (
        <MediaPreviewCard
          previewUrl={video.previewUrl}
          name={video.name}
          size={video.size}
          type={video.type}
          variant="video"
          onRemove={onRemove}
        />
      ) : (
        <p className="text-[15px] text-[#898788]">
          Optional: share a quick story about this work.
        </p>
      )}
    </DropzoneBase>
  );
};
