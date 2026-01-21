// @shared - components
import { Button } from "@shared/components/ui/button";

type UploadFooterNavProps = {
  activeStep: number;
  totalSteps: number;
  onPrev: () => void;
  onNext: () => void;
};

export const UploadFooterNav = ({
  activeStep,
  totalSteps,
  onPrev,
  onNext,
}: UploadFooterNavProps) => {
  const isFirstStep = activeStep <= 1;
  const isLastStep = activeStep >= totalSteps;

  return (
    <footer className="fixed bottom-0 left-0 right-0 z-20 border-t border-black/10 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[64px] w-full max-w-6xl items-center justify-between gap-4 px-4 lg:px-10">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-black/50">
          Step {activeStep} of {totalSteps}
        </span>
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onPrev}
            disabled={isFirstStep}
            className="border-black/10"
          >
            Back
          </Button>
          <Button type="button" size="lg" onClick={onNext}>
            {isLastStep ? "Done" : "Next"}
          </Button>
        </div>
      </div>
    </footer>
  );
};
