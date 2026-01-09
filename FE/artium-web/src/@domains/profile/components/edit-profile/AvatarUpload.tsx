// react
import { ChangeEvent, RefObject } from "react";

// next
import Image from "next/image";

// third-party
import { Upload, X } from "lucide-react";

type AvatarUploadProps = {
  avatarSrc: string;
  inputRef: RefObject<HTMLInputElement | null>;
  onPick: () => void;
  onRemove: () => void;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  showError: boolean;
  error?: string;
};

export const AvatarUpload = ({
  avatarSrc,
  inputRef,
  onPick,
  onRemove,
  onChange,
  showError,
  error,
}: AvatarUploadProps) => {
  const hasAvatar = Boolean(avatarSrc);

  return (
    <div>
      <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
        Profile Picture <span className="text-rose-500">*</span>
      </label>
      <div className="mt-3">
        <div className="relative">
          <button
            type="button"
            onClick={onPick}
            className="group relative h-40 w-40 overflow-hidden rounded-2xl bg-slate-200 shadow-sm transition hover:shadow-md"
            aria-label="Upload profile picture"
          >
            {hasAvatar ? (
              <Image
                src={avatarSrc}
                alt="Profile"
                fill
                sizes="160px"
                className="object-cover"
                unoptimized={avatarSrc.startsWith("blob:")}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-slate-500">
                <Upload className="h-6 w-6" />
              </div>
            )}
          </button>
          {hasAvatar ? (
            <button
              type="button"
              onClick={onRemove}
              className="absolute -right-2 -top-2 rounded-full bg-white p-1 text-slate-600 shadow-sm hover:text-slate-900"
              aria-label="Remove profile picture"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>
        {showError && error ? <p className="mt-2 text-xs text-rose-500">{error}</p> : null}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onChange}
        />
      </div>
    </div>
  );
};
