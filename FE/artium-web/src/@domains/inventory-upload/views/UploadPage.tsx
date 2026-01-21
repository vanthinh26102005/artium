// react
import { useEffect } from "react";

// next
import { useRouter } from "next/router";

// @shared - seo
import { Metadata } from "@/components/SEO/Metadata";

// @domains - inventory upload
import { UploadFooterNav } from "@domains/inventory-upload/components/UploadFooterNav";
import { UploadHeader } from "@domains/inventory-upload/components/UploadHeader";
import { UploadStep1Media } from "@domains/inventory-upload/components/step-1/UploadStep1Media";
import { useUploadDraftStore } from "@domains/inventory-upload/stores/useUploadDraftStore";

const TOTAL_STEPS = 2;

const createDraftArtworkId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `draft-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;
};

export const UploadPage = () => {
  // -- router --
  const router = useRouter();

  // -- state --
  const step = useUploadDraftStore((state) => state.step);
  const draftArtworkId = useUploadDraftStore((state) => state.draftArtworkId);
  const isHydrated = useUploadDraftStore((state) => state.isHydrated);
  const coverImage = useUploadDraftStore((state) => state.coverImage);
  const images = useUploadDraftStore((state) => state.images);
  const video = useUploadDraftStore((state) => state.video);
  const setStep = useUploadDraftStore((state) => state.setStep);
  const setDraftArtworkId = useUploadDraftStore((state) => state.setDraftArtworkId);
  const setIsHydrated = useUploadDraftStore((state) => state.setIsHydrated);
  const clearMedia = useUploadDraftStore((state) => state.clearMedia);
  const validateStep1 = useUploadDraftStore((state) => state.validateStep1);

  // -- effects --
  useEffect(() => {
    if (!router.isReady) {
      return;
    }

    const draftArtworkIdParam = Array.isArray(router.query.draftArtworkId)
      ? router.query.draftArtworkId[0]
      : router.query.draftArtworkId;

    if (!draftArtworkIdParam) {
      const nextDraftId = createDraftArtworkId();
      router.replace(
        {
          pathname: router.pathname,
          query: { ...router.query, draftArtworkId: nextDraftId },
        },
        undefined,
        { shallow: true },
      );
      setDraftArtworkId(nextDraftId);
      setIsHydrated(true);
      return;
    }

    setDraftArtworkId(draftArtworkIdParam);
    setIsHydrated(true);
  }, [
    router.isReady,
    router.pathname,
    router.query,
    router.replace,
    setDraftArtworkId,
    setIsHydrated,
  ]);

  useEffect(() => {
    return () => clearMedia();
  }, [clearMedia]);

  // -- handlers --
  const handlePrevStep = () => {
    setStep(Math.max(1, step - 1));
  };

  const handleNextStep = () => {
    if (step === 1) {
      const isValid = validateStep1();
      if (!isValid) {
        return;
      }
    }
    setStep(Math.min(TOTAL_STEPS, step + 1));
  };

  const handleClose = () => {
    router.push("/inventory");
  };

  // -- render --
  return (
    <div className="min-h-screen bg-[#FDFDFD] text-[#191414]">
      <Metadata title="Upload Artwork | Artium" />
      <UploadHeader
        title="Upload Artwork"
        draftArtworkId={isHydrated ? draftArtworkId : null}
        onClose={handleClose}
      />
      <main className="pb-[70px] pt-[76px] lg:pt-4">
        <div className="mx-auto w-full max-w-6xl px-4 lg:px-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-black/50">
                Step {step} of {TOTAL_STEPS}
              </p>
              <h1 className="text-2xl font-semibold text-[#191414]">
                {step === 1
                  ? "Artwork details & listing"
                  : "Storytelling & media"}
              </h1>
            </div>
            <span className="rounded-full border border-black/10 bg-[#F5F5F5] px-3 py-1 text-xs font-semibold text-[#191414]">
              Draft: {draftArtworkId ? draftArtworkId.slice(0, 8) : "Pending"}
            </span>
          </div>

          {step === 1 ? (
            <UploadStep1Media />
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-8">
              <div className="rounded-3xl border border-black/10 bg-white p-4 lg:p-6">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-black/50">
                  Tags
                </p>
                <div className="mt-4 flex h-40 items-center justify-center rounded-2xl border border-dashed border-black/10 bg-[#F5F5F5] text-sm text-[#898788]">
                  Vibes & values placeholder
                </div>
              </div>
              <div className="space-y-4">
                <div className="rounded-3xl border border-black/10 bg-white p-4 lg:p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-black/50">
                    Moments
                  </p>
                  <div className="mt-4 flex h-32 items-center justify-center rounded-2xl border border-dashed border-black/10 bg-[#F5F5F5] text-sm text-[#898788]">
                    Video upload placeholder
                  </div>
                </div>
                <div className="rounded-3xl border border-black/10 bg-white p-4 lg:p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-black/50">
                    Trivia
                  </p>
                  <div className="mt-4 flex h-32 items-center justify-center rounded-2xl border border-dashed border-black/10 bg-[#F5F5F5] text-sm text-[#898788]">
                    Q&A placeholder
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <UploadFooterNav
        activeStep={step}
        totalSteps={TOTAL_STEPS}
        onPrev={handlePrevStep}
        onNext={handleNextStep}
      />
      {process.env.NODE_ENV !== "production" ? (
        <div className="fixed bottom-[88px] right-4 z-30 rounded-2xl border border-black/10 bg-white/95 px-3 py-2 text-xs text-[#191414] shadow-sm">
          <p className="font-semibold">Upload debug</p>
          <p>Step: {step}</p>
          <p>Cover: {coverImage.file ? "1" : "0"}</p>
          <p>Images: {images.length}</p>
          <p>Video: {video?.file ? "1" : "0"}</p>
        </div>
      ) : null}
    </div>
  );
};
