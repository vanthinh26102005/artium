// react
import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";

// next
import Image from "next/image";

// third-party
import { Check, ChevronDown, Search, X } from "lucide-react";
import { Controller, useForm, type FieldError } from "react-hook-form";

// @shared - utils
import { cn } from "@shared/lib/utils";

// @domains - events
import { DateTimePicker } from "@domains/events/components/fields/DateTimePicker";
import {
  EVENT_TYPE_OPTIONS,
  VISIBILITY_OPTIONS,
} from "@domains/events/constants/eventFormOptions";
import { useTimeZoneOptions } from "@domains/events/hooks/useTimeZoneOptions";

type CreateEventFormValues = {
  title: string;
  startDateTime: string;
  endDateTime: string;
  timeZone: string;
  locationType: "in-person" | "online";
  types: string[];
  address: string;
  venueDetails: string;
  onlineUrl: string;
  visibility: "public" | "private";
  description: string;
  coverImage: File | null;
};

type CreateEventFormProps = {
  onCancel: () => void;
  onSubmitSuccess?: (values: CreateEventFormValues) => void;
};

const TITLE_LIMIT = 255;
const VENUE_LIMIT = 255;
const DESCRIPTION_LIMIT = 10000;
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg"];

export const CreateEventForm = ({
  onCancel,
  onSubmitSuccess,
}: CreateEventFormProps) => {
  // -- state --
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { options: timeZoneOptions, isLoading } = useTimeZoneOptions();

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateEventFormValues>({
    defaultValues: {
      title: "",
      startDateTime: "",
      endDateTime: "",
      timeZone: "",
      locationType: "in-person",
      types: [],
      address: "",
      venueDetails: "",
      onlineUrl: "",
      visibility: "public",
      description: "",
      coverImage: null,
    },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  const titleValue = watch("title") ?? "";
  const venueValue = watch("venueDetails") ?? "";
  const descriptionValue = watch("description") ?? "";
  const locationType = watch("locationType");
  const coverImage = watch("coverImage");
  const timeZoneValue = watch("timeZone");

  // -- effects --
  useEffect(() => {
    register("coverImage", {
      required: "Cover image is required",
      validate: (file) => {
        if (!file) {
          return true;
        }
        if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
          return "Only PNG or JPG files are allowed";
        }
        return file.size <= MAX_IMAGE_SIZE
          ? true
          : "Max file size is 2MB";
      },
    });
  }, [register]);

  useEffect(() => {
    if (!coverImage) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(coverImage);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [coverImage]);

  useEffect(() => {
    if (!timeZoneOptions.length || timeZoneValue) {
      return;
    }
    const preferredZone =
      timeZoneOptions.find((option) =>
        option.value.includes("Asia/Ho_Chi_Minh"),
      ) ?? timeZoneOptions.find((option) => option.value.includes("Asia/Saigon"));
    if (preferredZone) {
      setValue("timeZone", preferredZone.value, { shouldValidate: true });
      return;
    }
    const current = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const matched = timeZoneOptions.find((option) => option.value === current);
    if (matched) {
      setValue("timeZone", matched.value, { shouldValidate: true });
    }
  }, [setValue, timeZoneOptions, timeZoneValue]);

  useEffect(() => {
    if (locationType === "online") {
      setValue("address", "");
      setValue("venueDetails", "");
    } else {
      setValue("onlineUrl", "");
    }
  }, [locationType, setValue]);


  // -- handlers --
  const handleFileSelect = (files: File[]) => {
    const file = files[0];
    if (!file) {
      return;
    }
    setValue("coverImage", file, { shouldValidate: true });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.length) {
      return;
    }
    handleFileSelect(Array.from(event.target.files));
    event.target.value = "";
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect([file]);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleRemoveImage = () => {
    setValue("coverImage", null, { shouldValidate: true });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmitForm = (values: CreateEventFormValues) => {
    onSubmitSuccess?.(values);
    onCancel();
  };

  // -- render --
  return (
    <form
      onSubmit={handleSubmit(handleSubmitForm)}
      className="flex max-h-[75vh] flex-col overflow-hidden"
    >
      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-8 pb-8 pt-6">
        <FieldBlock>
          <FieldHeader
            label="Event Title"
            required
            counter={`${titleValue.length}/${TITLE_LIMIT}`}
          />
          <EventInput
            placeholder="Enter event title"
            maxLength={TITLE_LIMIT}
            {...register("title", {
              required: "Event title is required",
              maxLength: {
                value: TITLE_LIMIT,
                message: `Max ${TITLE_LIMIT} characters`,
              },
            })}
          />
          <FieldErrorMessage error={errors.title} />
        </FieldBlock>
  
        <FieldBlock>
          <FieldHeader label="Type" required />
          <Controller
            name="types"
            control={control}
            rules={{
              validate: (value) =>
                value && value.length > 0
                  ? true
                  : "Event type is required",
            }}
            render={({ field }) => (
              <TypeMultiSelect
                options={EVENT_TYPE_OPTIONS}
                value={field.value ?? []}
                onChange={field.onChange}
                placeholder="Select event type"
              />
            )}
          />
          <FieldErrorMessage error={errors.types} />
        </FieldBlock>
  
        <div className="flex flex-col gap-4">
          <FieldBlock>
            <FieldHeader label="Start Date" required />
            <Controller
              name="startDateTime"
              control={control}
              rules={{ required: "Start date is required" }}
              render={({ field }) => (
                <DateTimePicker
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Select start date"
                />
              )}
            />
            <FieldErrorMessage error={errors.startDateTime} />
          </FieldBlock>
          <FieldBlock>
            <FieldHeader label="End Date" required />
            <Controller
              name="endDateTime"
              control={control}
              rules={{
                required: "End date is required",
                validate: (value) => {
                  const start = watch("startDateTime");
                  if (start && value) {
                    return new Date(value) > new Date(start)
                      ? true
                      : "End date must be after start";
                  }
                  return true;
                },
              }}
              render={({ field }) => (
                <DateTimePicker
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Select end date"
                />
              )}
            />
            <FieldErrorMessage error={errors.endDateTime} />
          </FieldBlock>
        </div>
  
        <FieldBlock>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-slate-500">
              Time Zone<span className="ml-1 text-rose-500">*</span>
            </span>
            <div className="min-w-[240px]">
              <Controller
                name="timeZone"
                control={control}
                rules={{ required: "Time zone is required" }}
                render={({ field }) => (
                  <TimeZoneSelect
                    options={timeZoneOptions}
                    value={field.value}
                    onChange={field.onChange}
                    isLoading={isLoading}
                    placeholder="Search..."
                  />
                )}
              />
            </div>
          </div>
          <FieldErrorMessage error={errors.timeZone} />
        </FieldBlock>
  
        <FieldBlock>
          <FieldHeader label="Location" required />
          <div className="flex flex-wrap gap-6">
            <EventRadioLabel>
              <input
                type="radio"
                value="in-person"
                className="h-4 w-4 accent-blue-600"
                {...register("locationType", { required: "Location is required" })}
              />
              In-person
            </EventRadioLabel>
            <EventRadioLabel>
              <input
                type="radio"
                value="online"
                className="h-4 w-4 accent-blue-600"
                {...register("locationType", { required: "Location is required" })}
              />
              Online
            </EventRadioLabel>
          </div>
          <FieldErrorMessage error={errors.locationType} />
        </FieldBlock>
  
        {locationType === "online" ? (
          <FieldBlock>
            <EventInput
              placeholder="https://www.example.com"
              {...register("onlineUrl", {
                validate: (value) =>
                  locationType === "online" && !value
                    ? "Event URL is required"
                    : true,
              })}
            />
            <FieldErrorMessage error={errors.onlineUrl} />
          </FieldBlock>
        ) : (
          <>
            <FieldBlock>
              <EventInput
                placeholder="Search address"
                {...register("address", {
                  validate: (value) =>
                    locationType === "in-person" && !value
                      ? "Address is required"
                      : true,
                })}
              />
              <FieldErrorMessage error={errors.address} />
            </FieldBlock>
            <FieldBlock>
              <div className="relative">
                <EventInput
                  placeholder="Venue details (Optional)"
                  maxLength={VENUE_LIMIT}
                  className="pr-14"
                  {...register("venueDetails", {
                    maxLength: {
                      value: VENUE_LIMIT,
                      message: `Max ${VENUE_LIMIT} characters`,
                    },
                  })}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                  {venueValue.length}/{VENUE_LIMIT}
                </span>
              </div>
              <FieldErrorMessage error={errors.venueDetails} />
            </FieldBlock>
          </>
        )}
  
        <FieldBlock>
          <FieldHeader label="Visibility" />
          <div className="flex flex-wrap gap-6">
            {VISIBILITY_OPTIONS.map((option) => (
              <EventRadioLabel key={option.value}>
                <input
                  type="radio"
                  value={option.value}
                  className="h-4 w-4 accent-blue-600"
                  {...register("visibility", { required: "Visibility is required" })}
                />
                {option.label}
              </EventRadioLabel>
            ))}
          </div>
          <FieldErrorMessage error={errors.visibility} />
        </FieldBlock>
  
        <FieldBlock>
          <FieldHeader
            label="Description"
            required
            counter={`${descriptionValue.length}/${DESCRIPTION_LIMIT}`}
          />
          <EventTextarea
            rows={5}
            placeholder="Tell people a little more about your event"
            maxLength={DESCRIPTION_LIMIT}
            {...register("description", {
              required: "Description is required",
              maxLength: {
                value: DESCRIPTION_LIMIT,
                message: `Max ${DESCRIPTION_LIMIT} characters`,
              },
            })}
          />
          <FieldErrorMessage error={errors.description} />
        </FieldBlock>
  
        <FieldBlock>
          <FieldHeader label="Cover Image" required />
          <div
            className={cn(
              "rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center transition",
              isDragging ? "border-blue-500 bg-blue-50" : null,
            )}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <div className="flex w-full flex-col items-center gap-2">
              {previewUrl ? (
                <div className="flex w-full items-center justify-start gap-4">
                  <div className="relative h-24 w-32 overflow-hidden rounded-lg border border-slate-200 bg-white">
                    <Image
                      src={previewUrl}
                      alt="Cover preview"
                      fill
                      className="object-cover"
                      sizes="128px"
                      unoptimized
                    />
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="absolute right-1 top-1 inline-flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-xs text-slate-600 shadow-sm"
                      aria-label="Remove image"
                    >
                      ×
                    </button>
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-semibold text-slate-700">
                      Cover image selected
                    </div>
                    <div className="text-xs text-slate-500">
                      PNG, JPG. Max 2MB.
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="text-sm font-semibold text-slate-700">
                    Drag image or upload from device
                  </div>
                  <div className="text-xs text-slate-500">
                    Supported formats: PNG, JPG. Max: 2MB. A high-resolution image
                    is recommended.
                  </div>
                  <EventButton
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-2"
                  >
                    Upload file
                  </EventButton>
                </>
              )}
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_IMAGE_TYPES.join(",")}
            className="hidden"
            onChange={handleFileChange}
          />
          <FieldErrorMessage error={errors.coverImage} />
        </FieldBlock>
      </div>

      <div className="border-t border-slate-200 bg-white px-8 py-6">
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <EventButton
            type="button"
            variant="outline"
            onClick={onCancel}
            className="h-11 w-[140px]"
          >
            Close
          </EventButton>
          <EventButton type="submit" className="h-11 w-[140px]">
            Create
          </EventButton>
        </div>
      </div>
    </form>
  );
};

type FieldHeaderProps = {
  label: string;
  required?: boolean;
  counter?: string;
};

const FieldHeader = ({ label, required, counter }: FieldHeaderProps) => {
  return (
    <div className="flex items-center justify-between">
      <label className="text-xs font-semibold uppercase text-slate-500">
        {label}
        {required ? <span className="ml-1 text-rose-500">*</span> : null}
      </label>
      {counter ? (
        <span className="text-xs text-slate-400">{counter}</span>
      ) : null}
    </div>
  );
};

const FieldBlock = ({ children }: { children: ReactNode }) => {
  return <div className="space-y-2">{children}</div>;
};

const FieldErrorMessage = ({ error }: { error?: FieldError }) => {
  if (!error) {
    return null;
  }
  return (
    <p className="text-xs font-medium text-rose-500">
      {String(error.message)}
    </p>
  );
};

const EventInput = forwardRef<HTMLInputElement, ComponentProps<"input">>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        {...props}
        className={cn(
          "h-[44px] w-full rounded-[8px] border border-slate-200 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none",
          className,
        )}
      />
    );
  },
);
EventInput.displayName = "EventInput";

const EventTextarea = forwardRef<HTMLTextAreaElement, ComponentProps<"textarea">>(
  ({ className, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      {...props}
      className={cn(
        "min-h-[120px] w-full rounded-[8px] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none",
        className,
      )}
    />
  );
});
EventTextarea.displayName = "EventTextarea";

const EventRadioLabel = ({ children }: { children: ReactNode }) => {
  return (
    <label className="flex items-center gap-2 text-sm text-slate-900">
      {children}
    </label>
  );
};

type EventButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline";
};

const EventButton = ({
  variant = "primary",
  className,
  ...props
}: EventButtonProps) => {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full px-6 py-2 text-sm font-semibold transition",
        variant === "primary"
          ? "bg-blue-600 text-white hover:bg-blue-700"
          : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
        className,
      )}
    />
  );
};

type TimeZoneSelectProps = {
  options: Array<{ value: string; label: string }>;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  isLoading?: boolean;
};

const TimeZoneSelect = ({
  options,
  value,
  onChange,
  placeholder,
  isLoading,
}: TimeZoneSelectProps) => {
  // -- state --
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  // -- effects --
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (wrapperRef.current && wrapperRef.current.contains(target)) {
        return;
      }
      setIsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // -- derived --
  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const selectedOption = options.find((option) => option.value === value);

  // -- handlers --
  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  // -- render --
  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex h-9 w-full items-center justify-between rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900"
      >
        <span className={cn(selectedOption ? "text-slate-900" : "text-slate-400")}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown className="h-4 w-4 text-slate-400" />
      </button>
      {isOpen ? (
        <div className="absolute left-0 top-full z-30 mt-2 min-w-[280px] rounded-xl border border-slate-200 bg-white shadow-lg">
          <div className="flex items-center gap-2 border-b border-slate-200 px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={placeholder}
              className="w-full border-none bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />
          </div>
          <div className="max-h-72 overflow-y-auto p-2">
            {isLoading ? (
              <div className="px-3 py-4 text-sm text-slate-500">Loading...</div>
            ) : filteredOptions.length ? (
              filteredOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleSelect(option.value)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm text-slate-900 hover:bg-slate-50",
                    option.value === value ? "bg-slate-50" : null,
                  )}
                >
                  <span
                    className={cn(
                      "flex h-4 w-4 items-center justify-center rounded border border-slate-300",
                      option.value === value
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "bg-white",
                    )}
                  >
                    {option.value === value ? (
                      <Check className="h-3 w-3" />
                    ) : null}
                  </span>
                  <span className="truncate">{option.label}</span>
                </button>
              ))
            ) : (
              <div className="px-3 py-4 text-sm text-slate-500">
                No results found.
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};

type TypeMultiSelectProps = {
  options: Array<{ value: string; label: string }>;
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
};

const TypeMultiSelect = ({
  options,
  value,
  onChange,
  placeholder = "Select event type",
}: TypeMultiSelectProps) => {
  // -- state --
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  // -- effects --
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (wrapperRef.current && wrapperRef.current.contains(target)) {
        return;
      }
      setIsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // -- derived --
  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const selectedOptions = options
    .filter((option) => value.includes(option.value))
    .map((option) => option);

  // -- handlers --
  const handleToggle = (optionValue: string) => {
    if (value.includes(optionValue)) {
      onChange(value.filter((item) => item !== optionValue));
    } else {
      onChange([...value, optionValue]);
    }
  };

  // -- render --
  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[8px] border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
      >
        <div className="flex flex-1 flex-wrap items-center gap-2">
          {value.length ? (
            selectedOptions.map((option) => (
              <span
                key={option.value}
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white"
              >
                {option.label}
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    handleToggle(option.value);
                  }}
                  className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-white/60 text-[10px]"
                  aria-label={`Remove ${option.label}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))
          ) : (
            <span className="text-slate-400">{placeholder}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {value.length ? (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onChange([]);
                }}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 text-slate-400 hover:text-slate-600"
                aria-label="Clear selection"
              >
                <X className="h-4 w-4" />
              </button>
              <span className="h-5 w-px bg-slate-200" />
            </>
          ) : null}
          <ChevronDown className="h-4 w-4 text-slate-400" />
        </div>
      </button>
      {isOpen ? (
        <div className="absolute left-0 top-full z-20 mt-2 w-full rounded-xl border border-slate-200 bg-white shadow-lg">
          <div className="flex items-center gap-2 border-b border-slate-200 px-3 py-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search..."
              className="w-full border-none bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />
          </div>
          <div className="max-h-60 overflow-y-auto p-2">
            {filteredOptions.length ? (
              filteredOptions.map((option) => (
                <label
                  key={option.value}
                  onMouseDown={(event) => event.preventDefault()}
                  className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm text-slate-900 hover:bg-slate-50"
                >
                  <span
                    className={cn(
                      "flex h-4 w-4 items-center justify-center rounded border border-slate-300",
                      value.includes(option.value)
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "bg-white",
                    )}
                  >
                    {value.includes(option.value) ? (
                      <Check className="h-3 w-3" />
                    ) : null}
                  </span>
                  <input
                    type="checkbox"
                    checked={value.includes(option.value)}
                    onChange={() => handleToggle(option.value)}
                    className="sr-only"
                  />
                  {option.label}
                </label>
              ))
            ) : (
              <div className="px-3 py-4 text-sm text-slate-500">
                No results found.
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};
