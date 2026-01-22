import { type ReactNode } from "react";
import { Controller, useForm, type FieldError } from "react-hook-form";

// @shared
import { cn } from "@shared/lib/utils";

// @domains - events
import { type InviteEventFormValues } from "@domains/events/types/invitation";
import type { HostingEvent } from "@domains/events/state/useHostingEventsStore";
import { UserMultiSelect } from "@domains/events/components/invitations/UserMultiSelect";

type InviteEventFormProps = {
  event: HostingEvent;
  onCancel: () => void;
  onPreview: (recipientIds: string[]) => void;
  onSubmitSuccess: (recipientIds: string[]) => Promise<void>;
};

export function InviteEventForm({
  event,
  onCancel,
  onPreview,
  onSubmitSuccess,
}: InviteEventFormProps) {
  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<InviteEventFormValues>({
    defaultValues: {
      recipientIds: [],
      personalMessage: "",
    },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  const recipientIds = watch("recipientIds") ?? [];

  const handleFormSubmit = async (values: InviteEventFormValues) => {
    await onSubmitSuccess(values.recipientIds);
  };

  const handlePreviewClick = () => {
    onPreview(recipientIds);
  };

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className="flex max-h-[75vh] flex-col overflow-hidden"
    >
      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-8 pb-8 pt-6">
        <FieldBlock>
          <FieldHeader
            label="Select Recipients"
            required
            helper="Choose users from your network to invite to this event"
          />
          <Controller
            name="recipientIds"
            control={control}
            rules={{
              validate: (value) =>
                value && value.length > 0
                  ? true
                  : "At least one recipient is required",
            }}
            render={({ field }) => (
              <UserMultiSelect
                value={field.value ?? []}
                onChange={field.onChange}
                placeholder="Search users to invite..."
              />
            )}
          />
          <FieldErrorMessage error={errors.recipientIds} />
          {recipientIds.length > 0 && (
            <p className="text-xs text-slate-600">
              {recipientIds.length} {recipientIds.length === 1 ? "person" : "people"} selected
            </p>
          )}
        </FieldBlock>

        {/* Future: Personal message field
        <FieldBlock>
          <FieldHeader label="Personal Message" helper="Optional message to include in the invitation" />
          <EventTextarea
            {...register("personalMessage")}
            placeholder="Add a personal note to your invitation..."
            rows={3}
          />
        </FieldBlock>
        */}
      </div>

      <div className="border-t border-slate-200 bg-white px-8 py-6">
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <EventButton
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </EventButton>
          <EventButton
            type="button"
            variant="outline"
            onClick={handlePreviewClick}
            disabled={recipientIds.length === 0 || isSubmitting}
          >
            Preview Email
          </EventButton>
          <EventButton
            type="submit"
            disabled={recipientIds.length === 0 || isSubmitting}
          >
            {isSubmitting ? "Sending..." : "Send Invitations"}
          </EventButton>
        </div>
      </div>
    </form>
  );
}

// --- Helper Components ---

type FieldHeaderProps = {
  label: string;
  required?: boolean;
  helper?: string;
};

const FieldHeader = ({ label, required, helper }: FieldHeaderProps) => {
  return (
    <div className="space-y-1">
      <label className="text-xs font-semibold uppercase text-slate-500">
        {label}
        {required ? <span className="ml-1 text-rose-500">*</span> : null}
      </label>
      {helper && <p className="text-xs text-slate-600">{helper}</p>}
    </div>
  );
};

const FieldBlock = ({ children }: { children: ReactNode }) => {
  return <div className="space-y-2">{children}</div>;
};

const FieldErrorMessage = ({
  error,
}: {
  error?: FieldError | { message?: string };
}) => {
  if (!error) {
    return null;
  }
  return (
    <p className="text-xs font-medium text-rose-500">{String(error.message)}</p>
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
        "inline-flex items-center justify-center gap-2 rounded-full px-6 py-2 text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed",
        variant === "primary"
          ? "bg-blue-600 text-white hover:bg-blue-700"
          : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
        className
      )}
    />
  );
};
