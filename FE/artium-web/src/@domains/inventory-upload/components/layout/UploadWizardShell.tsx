// react
import React from "react";

// @domains - inventory upload
import { UploadStepHeader } from "@domains/inventory-upload/components/layout/UploadStepHeader";
import { UploadStickyFooter } from "@domains/inventory-upload/components/layout/UploadStickyFooter";

type UploadWizardShellProps = {
  title: string;
  step: number;
  totalSteps: number;
  onCancel: () => void;
  onPrev: () => void;
  onNext: () => void;
  children: React.ReactNode;
};

export const UploadWizardShell = ({
  title,
  step,
  totalSteps,
  onCancel,
  onPrev,
  onNext,
  children,
}: UploadWizardShellProps) => {
  return (
    <div className="flex min-h-screen flex-col bg-[#FDFDFD] text-[#191414]">
      <UploadStepHeader title={title} />
      <main className="w-full px-4 pb-[70px] pt-[60px] lg:px-8 lg:pb-[80px] lg:pt-[80px]">
        <div className="mx-auto w-full max-w-[1200px]">
          {children}
        </div>
      </main>
      <UploadStickyFooter
        step={step}
        totalSteps={totalSteps}
        onCancel={onCancel}
        onPrev={onPrev}
        onNext={onNext}
      />
    </div>
  );
};
