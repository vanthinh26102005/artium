// react
import { useState } from "react";

// @shared - components
import { Button } from "@shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@shared/components/ui/radio-group";

type InventoryExportModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

type ExportFormat = "csv" | "xlsx" | "pdf";

const EXPORT_OPTIONS: { value: ExportFormat; label: string }[] = [
  { value: "csv", label: "CSV" },
  { value: "xlsx", label: "XLSX" },
  { value: "pdf", label: "PDF" },
];

export const InventoryExportModal = ({
  isOpen,
  onClose,
}: InventoryExportModalProps) => {
  // -- state --
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>("csv");

  // -- derived --

  // -- handlers --
  const handleExport = () => {
    onClose();
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  // -- render --
  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="rounded-2xl border border-black/10 bg-white px-6 pb-6 pt-8">
        <DialogHeader className="px-0 text-left">
          <DialogTitle className="text-lg font-semibold text-slate-900">
            Export
          </DialogTitle>
        </DialogHeader>
        <div className="mt-2 space-y-3">
          <p className="text-sm text-slate-600">Choose a format</p>
          <RadioGroup
            value={selectedFormat}
            onValueChange={(value) => setSelectedFormat(value as ExportFormat)}
            className="gap-3"
          >
            {EXPORT_OPTIONS.map((option) => (
              <div
                key={option.value}
                className="flex items-center gap-3 rounded-xl border border-black/10 px-3 py-2"
              >
                <RadioGroupItem
                  value={option.value}
                  id={`inventory-export-${option.value}`}
                />
                <label
                  htmlFor={`inventory-export-${option.value}`}
                  className="text-sm font-medium text-slate-900"
                >
                  {option.label}
                </label>
              </div>
            ))}
          </RadioGroup>
        </div>
        <DialogFooter className="gap-2 px-0 pt-4">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleExport}>
            Export
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
