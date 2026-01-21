// react
import React, { useRef, useState } from "react";

// third-party
import { XMarkIcon } from "@heroicons/react/24/outline";

// @shared - components
import { Button } from "@shared/components/ui/button";
import { Input } from "@shared/components/ui/input";
import { Textarea } from "@shared/components/ui/textarea";

// @shared - utils
import { cn } from "@shared/lib/utils";

// @domains - inventory upload
import {
  UPLOAD_MEDIA_RULES,
  useInventoryUploadStore,
} from "@domains/inventory-upload/stores/useInventoryUploadStore";

type Step1LayoutProps = {
  className?: string;
};

type Step1ColumnProps = {
  className?: string;
};

const Step1LeftColumn = ({ className }: Step1ColumnProps) => {
  // -- state --
  const coverImage = useInventoryUploadStore((state) => state.coverImage);
  const images = useInventoryUploadStore((state) => state.images);
  const errors = useInventoryUploadStore((state) => state.errors);
  const setCoverImage = useInventoryUploadStore((state) => state.setCoverImage);
  const addImages = useInventoryUploadStore((state) => state.addImages);
  const removeImage = useInventoryUploadStore((state) => state.removeImage);

  // -- refs --
  const coverInputRef = useRef<HTMLInputElement>(null);
  const additionalInputRef = useRef<HTMLInputElement>(null);

  // -- handlers --
  const handleCoverChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setCoverImage(file);
    }
    event.target.value = "";
  };

  const handleAdditionalChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length > 0) {
      addImages(files);
    }
    event.target.value = "";
  };

  const canAddMore = images.length < UPLOAD_MEDIA_RULES.MAX_ADDITIONAL_IMAGES;

  return (
    <div className={cn("space-y-4 lg:sticky lg:top-[96px] lg:space-y-8", className)}>
      <div className="rounded-3xl border border-black/10 bg-white p-4 lg:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.05em] text-black/50 lg:text-[12px]">
          Artist name <span className="text-red-500">*</span>
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-[#F5F5F5]" />
            <div>
              <p className="text-sm font-semibold text-[#191414] lg:text-base">
                Thinh Van
              </p>
              <p className="text-xs text-[#898788]">That's you!</p>
            </div>
          </div>
          <Button type="button" variant="ghost" size="sm" className="text-[#0F6BFF]">
            Change
          </Button>
        </div>
      </div>

      <div className="rounded-3xl border border-black/10 bg-white p-4 lg:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.05em] text-black/50 lg:text-[12px]">
            Artwork images <span className="text-red-500">*</span>
          </p>
          <span className="text-xs text-[#898788]">
            Upload up to 5 images.
          </span>
        </div>
        <div className="mt-4 rounded-2xl border border-dashed border-black/10 bg-[#FDFDFD] p-4 lg:p-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => coverInputRef.current?.click()}
              className={cn(
                "relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-2xl border border-black/10 bg-[#F5F5F5]",
                coverImage.previewUrl ? "border-solid" : "border-dashed",
              )}
            >
              {coverImage.previewUrl ? (
                <img
                  src={coverImage.previewUrl}
                  alt={coverImage.name ?? "Cover image"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-xs font-semibold text-[#191414] lg:text-sm">
                  Main image
                </span>
              )}
              <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold uppercase text-black/60">
                Main image
              </span>
              {coverImage.previewUrl ? (
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    setCoverImage(null);
                  }}
                  className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-black/60 shadow-sm transition hover:text-black"
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>
              ) : null}
            </button>
            {images.map((image) => (
              <div
                key={image.id}
                className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-2xl border border-black/10 bg-[#F5F5F5]"
              >
                {image.previewUrl ? (
                  <img
                    src={image.previewUrl}
                    alt={image.name ?? "Artwork image"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-xs text-[#898788]">Preview</span>
                )}
                <button
                  type="button"
                  onClick={() => removeImage(image.id)}
                  className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-black/60 shadow-sm transition hover:text-black"
                >
                  <XMarkIcon className="h-4 w-4" />
                </button>
              </div>
            ))}
            {canAddMore ? (
              <button
                type="button"
                onClick={() => additionalInputRef.current?.click()}
                className="flex aspect-[3/4] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-black/10 bg-white text-xs font-semibold text-[#191414]"
              >
                <span className="text-lg font-semibold">+</span>
                Add image
              </button>
            ) : null}
          </div>
        </div>
        {errors.coverImage ? (
          <p className="mt-3 text-sm text-red-600">{errors.coverImage}</p>
        ) : null}
        {errors.images ? (
          <p className="mt-2 text-sm text-red-600">{errors.images}</p>
        ) : null}
        <p className="mt-3 text-xs text-[#898788]">
          Additional images will maintain their original aspect ratio.
        </p>
        <input
          ref={coverInputRef}
          type="file"
          accept={UPLOAD_MEDIA_RULES.IMAGE_ACCEPT}
          className="hidden"
          onChange={handleCoverChange}
        />
        <input
          ref={additionalInputRef}
          type="file"
          accept={UPLOAD_MEDIA_RULES.IMAGE_ACCEPT}
          multiple
          className="hidden"
          onChange={handleAdditionalChange}
        />
      </div>
    </div>
  );
};

const Step1RightColumn = ({ className }: Step1ColumnProps) => {
  // -- state --
  const [dimensionUnit, setDimensionUnit] = useState("in");
  const [weightUnit, setWeightUnit] = useState("lbs");

  return (
    <div className={cn("space-y-4 lg:sticky lg:top-[96px] lg:space-y-8", className)}>
      <div className="rounded-3xl border border-black/10 bg-white p-4 lg:p-6">
        <p className="text-[12px] font-bold uppercase tracking-[0.05em] text-black/50 lg:text-[16px]">
          Artwork details
        </p>
        <div className="mt-4 space-y-4 lg:space-y-6">
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/50 lg:text-[11px]">
              Artwork title <span className="text-red-500">*</span>
            </label>
            <Input placeholder="Enter a title" className="mt-2" />
          </div>
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/50 lg:text-[11px]">
              Description
            </label>
            <Textarea placeholder="Share a brief description" className="mt-2 min-h-[120px]" />
            <p className="mt-1 text-right text-[10px] uppercase tracking-[0.2em] text-black/30">
              0/5000 characters
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/50 lg:text-[11px]">
                Year <span className="text-red-500">*</span>
              </label>
              <Input placeholder="2024" className="mt-2" />
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/50 lg:text-[11px]">
                Total edition run
              </label>
              <Input placeholder="1 of 12" className="mt-2" />
            </div>
          </div>
          <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/50 lg:text-[11px]">
                Dimensions <span className="text-red-500">*</span>
              </label>
              <div className="mt-2 flex items-center gap-3 text-xs">
                {["in", "cm"].map((unit) => (
                  <Button
                    key={unit}
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => setDimensionUnit(unit)}
                    className={cn(
                      "flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold uppercase",
                      dimensionUnit === unit
                        ? "border-[#0F6BFF] text-[#0F6BFF]"
                        : "border-black/10 text-black/60",
                    )}
                  >
                    {unit}
                  </Button>
                ))}
              </div>
              <div className="mt-3 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-2">
                <Input placeholder="Height" />
                <span className="text-xs text-black/40">x</span>
                <Input placeholder="Width" />
                <span className="text-xs text-black/40">x</span>
                <Input placeholder="Depth" />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/50 lg:text-[11px]">
                Weight
              </label>
              <div className="mt-2 flex items-center gap-3 text-xs">
                {["lbs", "kg"].map((unit) => (
                  <Button
                    key={unit}
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => setWeightUnit(unit)}
                    className={cn(
                      "flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold uppercase",
                      weightUnit === unit
                        ? "border-[#0F6BFF] text-[#0F6BFF]"
                        : "border-black/10 text-black/60",
                    )}
                  >
                    {unit}
                  </Button>
                ))}
              </div>
              <Input placeholder={`Weight (${weightUnit})`} className="mt-3" />
            </div>
          </div>
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/50 lg:text-[11px]">
              Materials
            </label>
            <Input placeholder="Oil on canvas" className="mt-2" />
          </div>
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/50 lg:text-[11px]">
              Artwork location
            </label>
            <select className="mt-2 h-[44px] w-full rounded-[8px] border border-input bg-background px-[16px] text-sm text-foreground">
              <option>Select artwork location</option>
              <option>Studio</option>
              <option>Gallery</option>
              <option>Warehouse</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

export const Step1Layout = ({ className }: Step1LayoutProps) => {
  return (
    <section className={cn("grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-8", className)}>
      <Step1LeftColumn />
      <Step1RightColumn />
    </section>
  );
};

export { Step1LeftColumn, Step1RightColumn };
