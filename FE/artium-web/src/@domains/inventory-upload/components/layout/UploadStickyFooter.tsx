// @shared - components
import { Button } from "@shared/components/ui/button";

// @shared - utils
import { cn } from "@shared/lib/utils";

type UploadStickyFooterProps = {
  step: number;
  totalSteps: number;
  onCancel: () => void;
  onPrev: () => void;
  onNext: () => void;
};

export const UploadStickyFooter = ({
  step,
  totalSteps,
  onCancel,
  onPrev,
  onNext,
}: UploadStickyFooterProps) => {
  const isFirstStep = step <= 1;
  const isLastStep = step >= totalSteps;
  const progressPercent = Math.min(100, (step / totalSteps) * 100);

  return (
    <footer className="fixed bottom-0 left-0 right-0 z-20 border-t border-black/10 bg-white">
      <div className="mx-auto flex h-[60px] w-full max-w-[1200px] items-center px-4 lg:h-[80px] lg:px-8">
        <div className="flex flex-1 items-center">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={isFirstStep ? onCancel : onPrev}
            className="rounded-full border-black/10 px-4 text-[11px] font-semibold lg:text-[12px]"
          >
            {isFirstStep ? "Cancel" : "Previous"}
          </Button>
        </div>
        <div className="flex flex-col items-center gap-2 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-black/50 lg:text-[11px]">
          <div className="h-2 w-[110px] rounded-full bg-black/10 lg:w-[140px]">
            <div
              className={cn(
                "h-full rounded-full bg-emerald-500 transition-all",
                progressPercent === 0 && "w-0",
              )}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span>
            Step {step} of {totalSteps}
          </span>
        </div>
        <div className="flex flex-1 items-center justify-end">
          <Button
            type="button"
            size="sm"
            onClick={onNext}
            className="rounded-full px-5 text-[11px] font-semibold lg:text-[12px]"
          >
            {isLastStep ? "Done" : "Continue"}
          </Button>
        </div>
      </div>
    </footer>
  );
};
