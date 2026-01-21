// third-party
import { create } from "zustand";

type UploadDraftState = {
  draftArtworkId: string | null;
  activeStep: number;
  isHydrated: boolean;
  setDraftArtworkId: (draftArtworkId: string) => void;
  setActiveStep: (activeStep: number) => void;
  setIsHydrated: (isHydrated: boolean) => void;
  reset: () => void;
};

export const useUploadDraftStore = create<UploadDraftState>((set) => ({
  draftArtworkId: null,
  activeStep: 1,
  isHydrated: false,
  setDraftArtworkId: (draftArtworkId) => set({ draftArtworkId }),
  setActiveStep: (activeStep) => set({ activeStep }),
  setIsHydrated: (isHydrated) => set({ isHydrated }),
  reset: () =>
    set({
      draftArtworkId: null,
      activeStep: 1,
      isHydrated: false,
    }),
}));
