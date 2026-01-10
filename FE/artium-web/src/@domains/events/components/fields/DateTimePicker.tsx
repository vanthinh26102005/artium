// react
import { useMemo } from "react";

// third-party
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";

// @shared - components
import { Popover, PopoverContent, PopoverTrigger } from "@shared/components/ui/popover";

// @shared - utils
import { cn } from "@shared/lib/utils";

type DateTimePickerProps = {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
};

const TIME_STEP_MINUTES = 5;

const HOURS = Array.from({ length: 24 }, (_, index) =>
  String(index).padStart(2, "0"),
);
const MINUTES = Array.from(
  { length: 60 / TIME_STEP_MINUTES },
  (_, index) => String(index * TIME_STEP_MINUTES).padStart(2, "0"),
);

const formatDateTimeValue = (date: Date) => {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
};

const formatDisplay = (value?: string) => {
  if (!value) {
    return "";
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }
  const dd = String(parsed.getDate()).padStart(2, "0");
  const mm = String(parsed.getMonth() + 1).padStart(2, "0");
  const yyyy = parsed.getFullYear();
  const hh = String(parsed.getHours()).padStart(2, "0");
  const min = String(parsed.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
};

export const DateTimePicker = ({
  value,
  onChange,
  placeholder = "Select date & time",
  className,
}: DateTimePickerProps) => {
  // -- derived --
  const selectedDate = useMemo(() => {
    if (!value) {
      return undefined;
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return undefined;
    }
    return parsed;
  }, [value]);

  const selectedTime = useMemo(() => {
    if (!value) {
      return { hour: "", minute: "" };
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return { hour: "", minute: "" };
    }
    const hh = String(parsed.getHours()).padStart(2, "0");
    const min = String(parsed.getMinutes()).padStart(2, "0");
    return { hour: hh, minute: min };
  }, [value]);

  // -- handlers --
  const handleDateSelect = (date?: Date) => {
    if (!date) {
      onChange("");
      return;
    }
    const hours = selectedTime.hour || "00";
    const minutes = selectedTime.minute || "00";
    const nextDate = new Date(date);
    nextDate.setHours(Number(hours), Number(minutes), 0, 0);
    onChange(formatDateTimeValue(nextDate));
  };

  const handleHourSelect = (hour: string) => {
    const baseDate = selectedDate ? new Date(selectedDate) : new Date();
    baseDate.setHours(Number(hour), Number(selectedTime.minute || "00"), 0, 0);
    onChange(formatDateTimeValue(baseDate));
  };

  const handleMinuteSelect = (minute: string) => {
    const baseDate = selectedDate ? new Date(selectedDate) : new Date();
    baseDate.setHours(Number(selectedTime.hour || "00"), Number(minute), 0, 0);
    onChange(formatDateTimeValue(baseDate));
  };

  // -- render --
  return (
    <Popover modal={false}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex h-[44px] w-full items-center gap-3 rounded-[8px] border border-slate-200 bg-white px-4 text-left text-sm font-medium text-slate-900 transition-colors hover:bg-slate-50",
            className,
          )}
        >
          <CalendarDays className="h-4 w-4 text-slate-500" />
          {value ? (
            <span>{formatDisplay(value)}</span>
          ) : (
            <span className="text-slate-400">{placeholder}</span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={8}
        collisionPadding={16}
        portal={false}
        className="z-[220] w-[560px] max-w-[calc(100vw-32px)] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl"
      >
        <div className="grid items-start gap-4 sm:grid-cols-[minmax(0,1fr)_88px_88px]">
          <DayPicker
            mode="single"
            selected={selectedDate}
            onSelect={handleDateSelect}
            showOutsideDays
            className="w-full p-0"
            classNames={{
              root: "w-full",
              months: "flex flex-col gap-4",
              month: "space-y-4",
              month_caption: "flex items-center justify-center relative",
              caption_label: "text-sm font-semibold text-slate-900",
              nav: "flex items-center justify-between absolute inset-x-0",
              button_previous:
                "h-7 w-7 rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-100",
              button_next:
                "h-7 w-7 rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-100",
              month_grid: "w-full table-fixed border-collapse",
              weekdays: "text-center",
              weekday: "py-1 text-xs font-medium text-slate-400",
              weeks: "text-center",
              week: "h-9",
              day: "p-0 text-center",
              day_button:
                "h-9 w-9 rounded-full text-sm font-medium text-slate-900 hover:bg-slate-100",
              selected:
                "bg-blue-600 text-white hover:bg-blue-600 hover:text-white",
              today: "bg-slate-100 text-slate-900",
              outside: "text-slate-300",
              disabled: "text-slate-300 opacity-50",
            }}
            components={{
              Chevron: ({ orientation, ...props }) =>
                orientation === "left" ? (
                  <ChevronLeft {...props} className="h-4 w-4" />
                ) : (
                  <ChevronRight {...props} className="h-4 w-4" />
                ),
            }}
          />
          <div className="flex flex-col border-t border-slate-200 pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
            <span className="mb-2 text-xs font-semibold text-slate-400">
              Hour
            </span>
            <div className="max-h-[260px] space-y-1 overflow-y-auto pr-1">
              {HOURS.map((hour) => {
                const isActive = hour === selectedTime.hour;
                return (
                  <button
                    key={hour}
                    type="button"
                    onClick={() => handleHourSelect(hour)}
                    className={cn(
                      "w-14 rounded-full px-3 py-1 text-sm font-medium text-slate-700 transition",
                      isActive
                        ? "bg-blue-600 text-white"
                        : "hover:bg-slate-100",
                    )}
                  >
                    {hour}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex flex-col border-t border-slate-200 pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
            <span className="mb-2 text-xs font-semibold text-slate-400">
              Minute
            </span>
            <div className="max-h-[260px] space-y-1 overflow-y-auto pr-1">
              {MINUTES.map((minute) => {
                const isActive = minute === selectedTime.minute;
                return (
                  <button
                    key={minute}
                    type="button"
                    onClick={() => handleMinuteSelect(minute)}
                    className={cn(
                      "w-14 rounded-full px-3 py-1 text-sm font-medium text-slate-700 transition",
                      isActive
                        ? "bg-blue-600 text-white"
                        : "hover:bg-slate-100",
                    )}
                  >
                    {minute}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};
