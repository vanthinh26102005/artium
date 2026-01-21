// @domains - inventory upload
import { AdditionalImagesPicker } from "@domains/inventory-upload/components/step-1/AdditionalImagesPicker";
import { CoverDropzone } from "@domains/inventory-upload/components/step-1/CoverDropzone";
import { VideoPicker } from "@domains/inventory-upload/components/step-1/VideoPicker";
import {
  UPLOAD_MEDIA_RULES,
  useUploadDraftStore,
} from "@domains/inventory-upload/stores/useUploadDraftStore";

export const UploadStep1Media = () => {
  // -- state --
  const coverImage = useUploadDraftStore((state) => state.coverImage);
  const images = useUploadDraftStore((state) => state.images);
  const video = useUploadDraftStore((state) => state.video);
  const errors = useUploadDraftStore((state) => state.errors);
  const setCoverImage = useUploadDraftStore((state) => state.setCoverImage);
  const addImages = useUploadDraftStore((state) => state.addImages);
  const removeImage = useUploadDraftStore((state) => state.removeImage);
  const setVideo = useUploadDraftStore((state) => state.setVideo);

  const maxImageLabel = `Max ${UPLOAD_MEDIA_RULES.MAX_IMAGE_SIZE_MB}MB`;
  const maxVideoLabel = `Max ${UPLOAD_MEDIA_RULES.MAX_VIDEO_SIZE_MB}MB`;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-8">
      <div className="space-y-4">
        <CoverDropzone
          coverImage={coverImage}
          error={errors.coverImage}
          accept={UPLOAD_MEDIA_RULES.IMAGE_ACCEPT}
          maxSizeLabel={maxImageLabel}
          onSelect={setCoverImage}
          onRemove={() => setCoverImage(null)}
        />
        <AdditionalImagesPicker
          images={images}
          error={errors.images}
          accept={UPLOAD_MEDIA_RULES.IMAGE_ACCEPT}
          maxCount={UPLOAD_MEDIA_RULES.MAX_ADDITIONAL_IMAGES}
          maxSizeLabel={maxImageLabel}
          onAdd={addImages}
          onRemove={removeImage}
        />
      </div>
      <div className="space-y-4">
        <VideoPicker
          video={video}
          error={errors.video}
          accept={UPLOAD_MEDIA_RULES.VIDEO_ACCEPT}
          maxSizeLabel={maxVideoLabel}
          disabled
          onSelect={setVideo}
          onRemove={() => setVideo(null)}
        />
        <div className="rounded-3xl border border-black/10 bg-white p-4 lg:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-black/50">
            Details preview
          </p>
          <p className="mt-2 text-sm text-[#898788]">
            Artwork details and listing fields will appear here in the next PR.
          </p>
        </div>
      </div>
    </div>
  );
};
