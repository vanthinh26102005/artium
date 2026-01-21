// react
import { useEffect } from "react";

// next
import { useRouter } from "next/router";

// @shared - seo
import { Metadata } from "@/components/SEO/Metadata";

// @domains - inventory upload
import { UploadWizardShell } from "@domains/inventory-upload/components/layout/UploadWizardShell";
import { Step1Layout } from "@domains/inventory-upload/components/step-1/Step1Layout";
import { Step2Layout } from "@domains/inventory-upload/components/step-2/Step2Layout";
import { useInventoryUploadStore } from "@domains/inventory-upload/stores/useInventoryUploadStore";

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
  const step = useInventoryUploadStore((state) => state.step);
  const draftArtworkId = useInventoryUploadStore((state) => state.draftArtworkId);
  const isHydrated = useInventoryUploadStore((state) => state.isHydrated);
  const coverImage = useInventoryUploadStore((state) => state.coverImage);
  const images = useInventoryUploadStore((state) => state.images);
  const video = useInventoryUploadStore((state) => state.video);
  const detailsDraft = useInventoryUploadStore((state) => state.detailsDraft);
  const setDraftArtworkId = useInventoryUploadStore((state) => state.setDraftArtworkId);
  const setIsHydrated = useInventoryUploadStore((state) => state.setIsHydrated);
  const clearMedia = useInventoryUploadStore((state) => state.clearMedia);
  const nextStep = useInventoryUploadStore((state) => state.nextStep);
  const prevStep = useInventoryUploadStore((state) => state.prevStep);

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
    prevStep();
  };

  const handleNextStep = () => {
    nextStep();
  };

  const handleClose = () => {
    router.push("/inventory");
  };

  // -- render --
  return (
    <>
      <Metadata title="Upload Artwork | Artium" />
      <UploadWizardShell
        title="Upload Artwork"
        step={step}
        totalSteps={TOTAL_STEPS}
        onCancel={handleClose}
        onPrev={handlePrevStep}
        onNext={handleNextStep}
      >
        {step === 1 ? <Step1Layout /> : <Step2Layout />}
      </UploadWizardShell>
      {process.env.NODE_ENV !== "production" ? (
        <div className="fixed bottom-[96px] right-4 z-30 rounded-2xl border border-black/10 bg-white/95 px-3 py-2 text-xs text-[#191414] shadow-sm">
          <p className="font-semibold">Upload debug</p>
          <p>Step: {step}</p>
          <p>Cover: {coverImage.file ? "1" : "0"}</p>
          <p>Images: {images.length}</p>
          <p>Video: {video?.file ? "1" : "0"}</p>
          <p>Vibes: {detailsDraft.tags.vibes.length}</p>
          <p>Values: {detailsDraft.tags.values.length}</p>
          <p>Mediums: {detailsDraft.tags.mediums.length}</p>
          <p>Trivias: {detailsDraft.trivias.length}</p>
          <p>Hydrated: {isHydrated ? "yes" : "no"}</p>
        </div>
      ) : null}
    </>
  );
};
