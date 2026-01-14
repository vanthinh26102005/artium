// next
import Image from "next/image";

type SocialAuthButtonsProps = {
  onGoogleClick?: () => void;
  isGoogleLoading?: boolean;
};

export const SocialAuthButtons = ({
  onGoogleClick,
  isGoogleLoading = false,
}: SocialAuthButtonsProps) => {
  // -- render --
  return (
    <div className="inline-flex w-full flex-col gap-3 sm:flex-row sm:gap-4">
      {/* google */}
      <button
        type="button"
        onClick={onGoogleClick}
        disabled={isGoogleLoading}
        className="flex flex-1 items-center justify-center gap-2 rounded-[32px] border border-black/10 px-4 py-2.5 text-xs font-semibold text-[#191414] transition hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Image
          src="/images/auth/google-icon-logo-svgrepo-com.svg"
          alt="Google"
          width={18}
          height={18}
        />
        <span>{isGoogleLoading ? "Connecting..." : "Continue with Google"}</span>
      </button>

      {/* apple */}
      <button
        type="button"
        className="flex flex-1 items-center justify-center gap-2 rounded-[32px] border border-black/10 px-4 py-2.5 text-xs font-semibold text-[#191414] transition hover:bg-black/5"
      >
        <Image
          src="/images/auth/apple-svgrepo-com.svg"
          alt="Apple"
          width={18}
          height={18}
        />
        <span className="pt-1">Apple</span>
      </button>
    </div>
  );
};
