// react
import React, { useRef, useState } from "react";

// @shared - utils
import { cn } from "@shared/lib/utils";

type DropzoneBaseProps = {
  title: string;
  description?: string;
  helperText?: string;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  error?: string;
  variant?: "card" | "inline";
  containerClassName?: string;
  dropzoneClassName?: string;
  onFiles: (files: File[]) => void;
  children?: React.ReactNode;
};

export const DropzoneBase = ({
  title,
  description,
  helperText,
  accept,
  multiple = false,
  disabled = false,
  error,
  variant = "card",
  containerClassName,
  dropzoneClassName,
  onFiles,
  children,
}: DropzoneBaseProps) => {
  // -- state --
  const [isDragging, setIsDragging] = useState(false);

  // -- refs --
  const inputRef = useRef<HTMLInputElement>(null);

  // -- handlers --
  const handleFiles = (files: FileList | null) => {
    if (!files || disabled) {
      return;
    }
    onFiles(Array.from(files));
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    handleFiles(event.dataTransfer.files);
  };

  const handleClick = () => {
    if (disabled) {
      return;
    }
    inputRef.current?.click();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) {
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      inputRef.current?.click();
    }
  };

  // -- render --
  const wrapperClassName = cn(
    variant === "card"
      ? "rounded-3xl border border-black/10 bg-white p-4 lg:p-6"
      : "space-y-3",
    containerClassName,
  );

  return (
    <section className={wrapperClassName}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-black/50">
            {title}
          </p>
          {description ? (
            <p className="mt-1 text-sm font-medium text-[#191414]">{description}</p>
          ) : null}
          {helperText ? (
            <p className="mt-1 text-xs text-[#898788]">{helperText}</p>
          ) : null}
        </div>
      </div>

      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) {
            setIsDragging(true);
          }
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "mt-4 flex min-h-[140px] w-full cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-black/10 bg-[#F5F5F5] px-4 text-center text-sm text-[#898788] transition",
          isDragging && "border-[#0F6BFF] bg-[#0F6BFF]/5 text-[#0F6BFF]",
          disabled && "cursor-not-allowed opacity-60",
          dropzoneClassName,
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          className="hidden"
          onChange={(event) => {
            handleFiles(event.target.files);
            event.target.value = "";
          }}
        />
        <span className="font-semibold text-[#191414]">
          {disabled ? "Uploads disabled" : "Drag & drop or click to upload"}
        </span>
        <span className="mt-1 text-xs text-[#898788]">
          {multiple ? "Select multiple files if needed." : "Single file only."}
        </span>
      </div>

      {children ? <div className="mt-4">{children}</div> : null}
      {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
    </section>
  );
};
