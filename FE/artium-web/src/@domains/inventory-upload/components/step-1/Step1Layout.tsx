// react
import React, { useRef, useState } from "react";

// third-party
import { ChevronDownIcon, XMarkIcon } from "@heroicons/react/24/outline";

// @shared - components
import { Button } from "@shared/components/ui/button";
import { Checkbox } from "@shared/components/ui/checkbox";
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
  const emptyInputRef = useRef<HTMLInputElement>(null);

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

  const handleEmptyChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) {
      return;
    }
    const [coverFile, ...additionalFiles] = files;
    if (coverFile) {
      setCoverImage(coverFile);
    }
    if (additionalFiles.length > 0) {
      addImages(additionalFiles);
    }
    event.target.value = "";
  };

  const handleEmptyKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      emptyInputRef.current?.click();
    }
  };

  const canAddMore = images.length < UPLOAD_MEDIA_RULES.MAX_ADDITIONAL_IMAGES;
  const isEmptyState = !coverImage.previewUrl && images.length === 0;

  return (
    <div className={cn("space-y-4 lg:space-y-8", className)}>
      <div className="rounded-3xl border border-black/10 bg-white p-4 lg:p-6">
        <p className="text-[12px] font-extrabold uppercase tracking-[0.05em] text-black/50 lg:text-[13px]">
          Artist name <span className="text-red-500">*</span>
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-[#F5F5F5]" />
            <div>
              <p className="text-sm font-semibold text-[#191414] lg:text-base">
                Thinh Van
              </p>
              <p className="text-sm text-[#898788]">That's you!</p>
            </div>
          </div>
          <Button type="button" variant="ghost" size="sm" className="text-[#0F6BFF]">
            Change
          </Button>
        </div>
      </div>

      <div className="rounded-3xl border border-black/10 bg-white p-4 lg:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[12px] font-extrabold uppercase tracking-[0.05em] text-black/50 lg:text-[13px]">
            Artwork images <span className="text-red-500">*</span>
          </p>
          <span className="text-sm text-[#898788]">
            Upload up to 5 images.
          </span>
        </div>
        {isEmptyState ? (
          <div
            role="button"
            tabIndex={0}
            onClick={() => emptyInputRef.current?.click()}
            onKeyDown={handleEmptyKeyDown}
            className="mt-4 rounded-3xl border border-dashed border-black/10 bg-white p-6 text-center lg:p-10"
          >
            <div className="mx-auto flex min-h-[320px] max-w-[460px] flex-col items-center justify-center">
              <img
                src="/images/upload-inventory/upload-and-drag.svg"
                alt=""
                className="h-24 w-24 lg:h-40 lg:w-40 2xl:h-50 2xl:w-50"
              />
              <p className="mt-6 text-[18px] font-semibold text-[#191414] lg:text-[20px]">
                Drag images of your artwork here,
                <br />
                or upload from your device
              </p>
              <p className="mt-4 text-sm text-[#898788]">
                Supported formats: GIF, PNG, JPG, JPEG, HEIC.
              </p>
              <p className="text-sm text-[#898788]">
                Maximum file size: {UPLOAD_MEDIA_RULES.MAX_IMAGE_SIZE_MB}MB
              </p>
              <p className="mt-3 text-sm text-[#898788]">
                View our{" "}
                <a href="#" className="font-semibold text-[#0F6BFF] underline">
                  Uploading Guidelines
                </a>{" "}
                and{" "}
                <a href="#" className="font-semibold text-[#0F6BFF] underline">
                  Shipping Guidelines
                </a>{" "}
                for more details.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={(event) => {
                  event.stopPropagation();
                  emptyInputRef.current?.click();
                }}
                className="mt-6 rounded-full px-6 text-[13px] font-semibold"
              >
                Upload Images
              </Button>
            </div>
          </div>
        ) : (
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
                <span className="text-sm font-semibold text-[#191414] lg:text-base">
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
                  <span className="text-sm text-[#898788]">Preview</span>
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
                className="flex aspect-[3/4] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-black/10 bg-white text-sm font-semibold text-[#191414]"
              >
                <span className="text-lg font-semibold">+</span>
                Add image
              </button>
              ) : null}
            </div>
          </div>
        )}
        {errors.coverImage ? (
          <p className="mt-3 text-sm text-red-600">{errors.coverImage}</p>
        ) : null}
        {errors.images ? (
          <p className="mt-2 text-sm text-red-600">{errors.images}</p>
        ) : null}
        <p className="mt-3 text-sm text-[#898788]">
          Additional images will maintain their original aspect ratio.
        </p>
        <input
          ref={emptyInputRef}
          type="file"
          accept={UPLOAD_MEDIA_RULES.IMAGE_ACCEPT}
          multiple
          className="hidden"
          onChange={handleEmptyChange}
        />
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
  const [listingStatus, setListingStatus] = useState<"sale" | "inquire" | "sold">(
    "sale",
  );
  const [allowOffers, setAllowOffers] = useState(true);
  const [hidePrice, setHidePrice] = useState(false);
  const inputBaseClassName = "h-[52px] text-[15px] lg:h-[56px] lg:text-[16px]";
  const textareaBaseClassName =
    "min-h-[140px] text-[15px] lg:min-h-[160px] lg:text-[16px]";
  const labelClassName =
    "text-[11px] font-semibold uppercase tracking-[0.2em] text-black/50 lg:text-[12px] rounded-[16px]!";
  const sectionTitleClassName =
    "text-[13px] font-extrabold uppercase tracking-[0.05em] text-black/50 lg:text-[17px]";

  return (
    <div className={cn("space-y-4 lg:space-y-8 mt-4", className)}>
      <div className="rounded-[32px] border border-black/10 bg-white p-4 lg:p-6">
        <p className={sectionTitleClassName}>
          Artwork details
        </p>
        <div className="mt-4 space-y-4 lg:space-y-6">
          <div>
            <label className={labelClassName}>
              Artwork title <span className="text-red-500">*</span>
            </label>
            <Input placeholder="Enter a title" className={cn("mt-2", inputBaseClassName)} />
          </div>
          <div>
            <label className={labelClassName}>
              Description
            </label>
            <Textarea
              placeholder="Share a brief description"
              className={cn("mt-2", textareaBaseClassName)}
            />
            <p className="mt-1 text-right text-[11px] uppercase tracking-[0.2em] text-black/30">
              0/5000 characters
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <label className={labelClassName}>
                Year <span className="text-red-500">*</span>
              </label>
              <Input placeholder="2024" className={cn("mt-2", inputBaseClassName)} />
            </div>
            <div>
              <label className={labelClassName}>
                Total edition run
              </label>
              <Input placeholder="1 of 12" className={cn("mt-2", inputBaseClassName)} />
            </div>
          </div>
          <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
            <div>
              <label className={labelClassName}>
                Dimensions <span className="text-red-500">*</span>
              </label>
              <div className="mt-2 flex items-center gap-3 text-sm">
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
                <Input placeholder="Height" className={inputBaseClassName} />
                <span className="text-xs text-black/40">x</span>
                <Input placeholder="Width" className={inputBaseClassName} />
                <span className="text-xs text-black/40">x</span>
                <Input placeholder="Depth" className={inputBaseClassName} />
              </div>
            </div>
            <div>
              <label className={labelClassName}>
                Weight
              </label>
              <div className="mt-2 flex items-center gap-3 text-sm">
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
              <Input
                placeholder={`Weight (${weightUnit})`}
                className={cn("mt-3", inputBaseClassName)}
              />
            </div>
          </div>
          <div>
            <label className={labelClassName}>
              Materials
            </label>
            <Input placeholder="Oil on canvas" className={cn("mt-2", inputBaseClassName)} />
          </div>
          <div>
            <label className={labelClassName}>
              Artwork location
            </label>
            <select className="mt-2 h-[52px] w-full rounded-[8px] border border-input bg-background px-[16px] text-[15px] text-foreground lg:h-[56px] lg:text-[16px]">
              <option>Select artwork location</option>
              <option>Studio</option>
              <option>Gallery</option>
              <option>Warehouse</option>
            </select>
          </div>
        </div>
      </div>

      <div className="rounded-[32px] border border-black/10 bg-white p-4 lg:p-6">
        <p className={sectionTitleClassName}>
          Listing information
        </p>
        <p className="mt-2 text-[15px] text-[#898788]">
          Choose whether to list this artwork&apos;s availability status for sale,
          allow for inquiry to purchase, or mark it as sold.
        </p>
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {[
            { id: "sale", label: "For Sale" },
            { id: "inquire", label: "Inquire to Purchase" },
            { id: "sold", label: "Sold" },
          ].map((option) => {
            const isActive = listingStatus === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() =>
                  setListingStatus(option.id as "sale" | "inquire" | "sold")
                }
                className={cn(
                  "flex items-center gap-3 rounded-2xl border px-4 py-3 text-[15px] font-semibold transition",
                  isActive
                    ? "border-[#0F6BFF] text-[#0F6BFF]"
                    : "border-black/10 text-black/60 hover:border-[#0F6BFF] hover:text-[#0F6BFF]",
                )}
              >
                <span
                  className={cn(
                    "flex h-4 w-4 items-center justify-center rounded-full border",
                    isActive
                      ? "border-[#0F6BFF]"
                      : "border-black/20 bg-white",
                  )}
                >
                  {isActive ? (
                    <span className="h-2 w-2 rounded-full bg-[#0F6BFF]" />
                  ) : null}
                </span>
                {option.label}
              </button>
            );
          })}
        </div>
        <div className="mt-4 rounded-2xl border border-black/10 bg-[#FDFDFD] p-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <label className={labelClassName}>
                Artwork price <span className="text-red-500">*</span>
              </label>
              <Input placeholder="US$" className={cn("mt-2", inputBaseClassName)} />
            </div>
            <div>
              <label className={labelClassName}>
                Quantity available <span className="text-red-500">*</span>
              </label>
              <Input placeholder="1" className={cn("mt-2", inputBaseClassName)} />
            </div>
          </div>
          <p className="mt-3 text-sm text-[#898788]">
            For your reference only. Price and quantity will appear in your
            Inventory but won&apos;t be visible to buyers.
          </p>
          <div className="mt-4 space-y-3">
            <label className="flex items-start gap-3 text-[15px] text-[#191414]">
              <Checkbox
                checked={allowOffers}
                onCheckedChange={(checked) =>
                  setAllowOffers(Boolean(checked))
                }
              />
              <span>
                Allow offers
                <span className="mt-1 block text-sm text-[#898788]">
                  Buyers interested in your item can make you offers.
                </span>
              </span>
            </label>
            <label className="flex items-start gap-3 text-[15px] text-[#191414]">
              <Checkbox
                checked={hidePrice}
                onCheckedChange={(checked) =>
                  setHidePrice(Boolean(checked))
                }
              />
              <span>
                Hide price from public view
                <span className="mt-1 block text-sm text-[#898788]">
                  Price remains visible to you until checkout.
                </span>
              </span>
            </label>
          </div>
        </div>
      </div>

      <div className="rounded-[32px] border border-black/10 bg-white p-4 lg:p-6">
        <p className={sectionTitleClassName}>
          Custom tag
        </p>
        <p className="mt-2 text-[15px] text-[#898788]">
          Add a personal status or note for this artwork. Tags don&apos;t affect
          checkout but help you organize and filter in Inventory.
        </p>
        <p className={cn("mt-4", labelClassName)}>
          Artwork tags
        </p>
        <div className="mt-3 flex items-center justify-between rounded-2xl border border-black/10 bg-white px-4 py-3">
          <span className="text-[15px] text-black/40">Add tags</span>
          <div className="flex items-center gap-2 text-black/40">
            <button type="button" className="rounded-full p-1 transition hover:text-black">
              <XMarkIcon className="h-4 w-4" />
            </button>
            <span className="h-5 w-px bg-black/10" />
            <button type="button" className="rounded-full p-1 transition hover:text-black">
              <ChevronDownIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-[32px] border border-black/10 bg-white p-4 lg:p-6">
        <p className={sectionTitleClassName}>
          Custom delivery note
        </p>
        <p className="mt-2 text-[15px] text-[#898788]">
          Add a personal message to include with this artwork shipment. This
          note is for buyers and does not affect pricing or checkout.
        </p>
        <Textarea
          placeholder="Share a note..."
          className={cn("mt-4", textareaBaseClassName)}
        />
        <p className="mt-2 text-right text-[11px] uppercase tracking-[0.2em] text-black/30">
          0/5000 characters
        </p>
      </div>
    </div>
  );
};

export const Step1Layout = ({ className }: Step1LayoutProps) => {
  return (
    <section
      className={cn(
        "grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start lg:gap-8",
        className,
      )}
    >
      <Step1LeftColumn className="lg:sticky lg:top-[96px] lg:self-start" />
      <Step1RightColumn className="lg:self-start" />
    </section>
  );
};

export { Step1LeftColumn, Step1RightColumn };
