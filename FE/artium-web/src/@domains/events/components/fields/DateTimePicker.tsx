// react
import { useMemo, useState } from "react";

// third-party
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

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

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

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

const getDaysInMonth = (year: number, month: number) => {
  return new Date(year, month + 1, 0).getDate();
};

const getFirstDayOfMonth = (year: number, month: number) => {
  return new Date(year, month, 1).getDay();
};

const isSameDay = (date1: Date, date2: Date) => {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
};

export const DateTimePicker = ({
  value,
  onChange,
  placeholder = "Select date & time",
  className,
}: DateTimePickerProps) => {
  // -- state --
  const [viewDate, setViewDate] = useState(() => {
    if (value) {
      const parsed = new Date(value);
      if (!Number.isNaN(parsed.getTime())) {
        return parsed;
      }
    }
    return new Date();
  });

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

  const calendarDays = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);

    const days: Array<{
      date: number;
      isCurrentMonth: boolean;
      fullDate: Date;
    }> = [];

    // Previous month days
    const prevMonth = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    const daysInPrevMonth = getDaysInMonth(prevYear, prevMonth);

    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({
        date: daysInPrevMonth - i,
        isCurrentMonth: false,
        fullDate: new Date(prevYear, prevMonth, daysInPrevMonth - i),
      });
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        date: i,
        isCurrentMonth: true,
        fullDate: new Date(year, month, i),
      });
    }

    // Next month days
    const remainingDays = 42 - days.length; // 6 rows * 7 days
    const nextMonth = month === 11 ? 0 : month + 1;
    const nextYear = month === 11 ? year + 1 : year;

    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        date: i,
        isCurrentMonth: false,
        fullDate: new Date(nextYear, nextMonth, i),
      });
    }

    return days;
  }, [viewDate]);

  // -- handlers --
  const handlePrevMonth = () => {
    setViewDate((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() - 1);
      return newDate;
    });
  };

  const handleNextMonth = () => {
    setViewDate((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + 1);
      return newDate;
    });
  };

  const handleDateSelect = (day: Date) => {
    const hours = selectedTime.hour || "00";
    const minutes = selectedTime.minute || "00";
    const nextDate = new Date(day);
    nextDate.setHours(Number(hours), Number(minutes), 0, 0);
    onChange(formatDateTimeValue(nextDate));

    // Update view date to selected date
    setViewDate(nextDate);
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

  const today = new Date();

  // -- render --
  return (
    <>
      <style>{`
        .time-scroll-container::-webkit-scrollbar {
          width: 6px;
        }
        .time-scroll-container::-webkit-scrollbar-track {
          background: transparent;
        }
        .time-scroll-container::-webkit-scrollbar-thumb {
          background: transparent;
          border-radius: 10px;
        }
        .time-scroll-container:hover::-webkit-scrollbar-thumb {
          background: rgb(203, 213, 225);
        }
      `}</style>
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
        align="center"
        side="bottom"
        sideOffset={8}
        collisionPadding={16}
        className="z-[9999] w-auto max-w-[calc(100vw-32px)] rounded-xl border border-slate-200 bg-white p-3 shadow-xl"
      >
        <div className="grid items-start gap-3 sm:grid-cols-[minmax(0,1fr)_64px_64px]">
          {/* Calendar */}
          <div className="w-full">
            {/* Header */}
            <div className="mb-3 flex items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="flex h-7 w-7 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 active:bg-slate-200"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <div className="min-w-[120px] text-center text-[13px] font-semibold text-slate-900">
                {MONTH_NAMES[viewDate.getMonth()]} {viewDate.getFullYear()}
              </div>
              <button
                type="button"
                onClick={handleNextMonth}
                className="flex h-7 w-7 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 active:bg-slate-200"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Weekdays */}
            <div className="mb-1.5 grid grid-cols-7 gap-0.5">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="flex h-6 items-center justify-center text-[11px] font-medium text-slate-500"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Days */}
            <div className="grid grid-cols-7 gap-0.5">
              {calendarDays.map((day, index) => {
                const isSelected = selectedDate && isSameDay(day.fullDate, selectedDate);
                const isToday = isSameDay(day.fullDate, today);

                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleDateSelect(day.fullDate)}
                    className={cn(
                      "flex h-8 w-full items-center justify-center rounded-md text-[13px] transition-colors",
                      day.isCurrentMonth
                        ? "font-normal text-slate-900 hover:bg-slate-100 active:bg-slate-200"
                        : "font-normal text-slate-400 hover:bg-slate-50",
                      isSelected &&
                        "!bg-blue-600 !font-medium !text-white hover:!bg-blue-700 active:!bg-blue-700",
                      isToday && !isSelected && "bg-slate-100 font-medium",
                    )}
                  >
                    {day.date}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hours */}
          <div className="flex flex-col border-t border-slate-200 pt-2 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
            <div
              className="time-scroll-container relative max-h-[260px] overflow-y-auto pr-0.5"
              style={{
                scrollbarWidth: 'thin',
                scrollbarColor: 'transparent transparent',
                overscrollBehavior: 'contain',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.scrollbarColor = 'rgb(203 213 225) transparent';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.scrollbarColor = 'transparent transparent';
              }}
              onWheel={(e) => {
                e.stopPropagation();
              }}
            >
              <div className="space-y-0.5">
                {HOURS.map((hour) => {
                  const isActive = hour === selectedTime.hour;
                  return (
                    <button
                      key={hour}
                      type="button"
                      onClick={() => handleHourSelect(hour)}
                      className={cn(
                        "w-full rounded-full px-2 py-1 text-center text-[13px] font-medium transition-colors",
                        isActive
                          ? "bg-blue-600 text-white"
                          : "text-slate-700 hover:bg-slate-100 active:bg-slate-200",
                      )}
                    >
                      {hour}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Minutes */}
          <div className="flex flex-col border-t border-slate-200 pt-2 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
            <div
              className="time-scroll-container relative max-h-[260px] overflow-y-auto pr-0.5"
              style={{
                scrollbarWidth: 'thin',
                scrollbarColor: 'transparent transparent',
                overscrollBehavior: 'contain',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.scrollbarColor = 'rgb(203 213 225) transparent';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.scrollbarColor = 'transparent transparent';
              }}
              onWheel={(e) => {
                e.stopPropagation();
              }}
            >
              <div className="space-y-0.5">
                {MINUTES.map((minute) => {
                  const isActive = minute === selectedTime.minute;
                  return (
                    <button
                      key={minute}
                      type="button"
                      onClick={() => handleMinuteSelect(minute)}
                      className={cn(
                        "w-full rounded-full px-2 py-1 text-center text-[13px] font-medium transition-colors",
                        isActive
                          ? "bg-blue-600 text-white"
                          : "text-slate-700 hover:bg-slate-100 active:bg-slate-200",
                      )}
                    >
                      {minute}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
    </>
  );
};
