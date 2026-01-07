import { useMemo, type CSSProperties, type ChangeEvent, type RefObject } from "react";
import Select from "react-select";
import countryList from "react-select-country-list";
import { PhoneInput } from "react-international-phone";
import { AvatarUpload } from "@domains/profile/components/edit-profile/AvatarUpload";
import { getInputClasses } from "@domains/profile/components/edit-profile/editProfileStyles";
import type { FormErrors, FormValues } from "@domains/profile/types/editProfile";

interface CountryOption {
  value: string;
  label: string;
}

interface BasicInformationSectionProps {
  formValues: FormValues;
  errors: FormErrors;
  showErrors: boolean;
  onUpdateField: (field: keyof FormValues, value: FormValues[keyof FormValues]) => void;
  avatarSrc: string;
  avatarInputRef: RefObject<HTMLInputElement | null>;
  onAvatarPick: () => void;
  onAvatarRemove: () => void;
  onAvatarChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

export const BasicInformationSection = ({
  formValues,
  errors,
  showErrors,
  onUpdateField,
  avatarSrc,
  avatarInputRef,
  onAvatarPick,
  onAvatarRemove,
  onAvatarChange,
}: BasicInformationSectionProps) => {
  const countryOptions = useMemo<CountryOption[]>(
    () => countryList().setLabel("VN", "Viet Nam").getData(),
    [],
  );
  const selectedCountry = useMemo(
    () => countryOptions.find((option) => option.value === formValues.country) || null,
    [countryOptions, formValues.country],
  );
  const phoneInputStyle = useMemo(
    () =>
      ({
        "--react-international-phone-border-radius": "16px",
        "--react-international-phone-border-color": "#e2e8f0",
        "--react-international-phone-height": "48px",
        "--react-international-phone-font-size": "14px",
        "--react-international-phone-background-color": "#ffffff",
        "--react-international-phone-text-color": "#0f172a",
        "--react-international-phone-selected-dropdown-item-background-color": "#f1f5f9",
        "--react-international-phone-dropdown-shadow": "0 18px 32px rgba(15, 23, 42, 0.12)",
      }) as CSSProperties,
    [],
  );

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
        Basic Information
      </h2>

      <div className="mt-6 grid gap-6 lg:grid-cols-[180px_minmax(0,1fr)]">
        <AvatarUpload
          avatarSrc={avatarSrc}
          inputRef={avatarInputRef}
          onPick={onAvatarPick}
          onRemove={onAvatarRemove}
          onChange={onAvatarChange}
          showError={showErrors}
          error={errors.avatarUrl}
        />

        <div className="space-y-4">
          <div>
            <label
              htmlFor="username"
              className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400"
            >
              Username <span className="text-rose-500">*</span>
            </label>
            <input
              id="username"
              value={formValues.username}
              onChange={(event) => onUpdateField("username", event.target.value)}
              maxLength={30}
              className={getInputClasses(showErrors && !!errors.username)}
            />
            <div className="mt-1 flex min-h-[16px] items-center justify-between text-xs text-slate-400">
              <span className={errors.username && showErrors ? "text-rose-500" : ""}>
                {showErrors ? errors.username : ""}
              </span>
              <span>{formValues.username.length}/30 characters</span>
            </div>
          </div>

          <div>
            <label
              htmlFor="firstName"
              className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400"
            >
              First name / Brand name <span className="text-rose-500">*</span>
            </label>
            <input
              id="firstName"
              value={formValues.firstName}
              onChange={(event) => onUpdateField("firstName", event.target.value)}
              maxLength={30}
              className={getInputClasses(showErrors && !!errors.firstName)}
            />
            <div className="mt-1 flex min-h-[16px] items-center justify-between text-xs text-slate-400">
              <span className={errors.firstName && showErrors ? "text-rose-500" : ""}>
                {showErrors ? errors.firstName : ""}
              </span>
              <span>{formValues.firstName.length}/30 characters</span>
            </div>
          </div>

          <div>
            <label
              htmlFor="lastName"
              className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400"
            >
              Last name (optional)
            </label>
            <input
              id="lastName"
              value={formValues.lastName}
              onChange={(event) => onUpdateField("lastName", event.target.value)}
              maxLength={30}
              className={getInputClasses()}
            />
            <div className="mt-1 flex min-h-[16px] items-center justify-end text-xs text-slate-400">
              <span>{formValues.lastName.length}/30 characters</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        <div>
          <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
            Phone number
          </label>
          <div className="mt-2">
            <PhoneInput
              defaultCountry="vn"
              preferredCountries={["vn", "us", "jp", "kr", "sg"]}
              value={formValues.phoneNumber}
              onChange={(phone) => onUpdateField("phoneNumber", phone)}
              placeholder="901234567"
              className="w-full"
              inputClassName="w-full text-sm text-slate-900 placeholder:text-slate-400"
              countrySelectorStyleProps={{
                buttonClassName: "rounded-l-2xl",
                buttonContentWrapperClassName: "px-3",
                dropdownStyleProps: {
                  className:
                    "rounded-2xl border border-slate-200 bg-white shadow-lg overflow-hidden",
                },
              }}
              inputProps={{
                name: "phoneNumber",
              }}
              style={phoneInputStyle}
            />
          </div>
          <p className="mt-1 text-xs text-slate-400">We only use this number for delivery updates.</p>
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
            Address
          </label>
          <input
            value={formValues.addressLine1}
            onChange={(event) => onUpdateField("addressLine1", event.target.value)}
            placeholder="Street, Ward/Commune"
            className={`${getInputClasses()} mt-2`}
          />
          <input
            value={formValues.addressLine2}
            onChange={(event) => onUpdateField("addressLine2", event.target.value)}
            placeholder="Apartment, suite, building (optional)"
            className={`${getInputClasses()} mt-3`}
          />
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <input
              value={formValues.district}
              onChange={(event) => onUpdateField("district", event.target.value)}
              placeholder="District"
              className={getInputClasses()}
            />
            <input
              value={formValues.province}
              onChange={(event) => onUpdateField("province", event.target.value)}
              placeholder="Province / City"
              className={getInputClasses()}
            />
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Select<CountryOption, false>
              instanceId="country-select"
              options={countryOptions}
              value={selectedCountry}
              onChange={(option) => onUpdateField("country", option?.value ?? "")}
              placeholder="Select country"
              unstyled
              className="w-full"
              classNames={{
                control: (state) =>
                  [
                    "flex min-h-[48px] w-full items-center rounded-2xl border bg-white px-4 py-3 shadow-sm transition",
                    state.isFocused ? "border-slate-300 ring-2 ring-slate-200" : "border-slate-200",
                  ].join(" "),
                valueContainer: () => "flex h-full flex-1 items-center p-0",
                input: () => "text-sm text-slate-900",
                placeholder: () => "text-sm text-slate-400",
                singleValue: () => "text-sm text-slate-900",
                menu: () =>
                  "mt-2 rounded-2xl border border-slate-200 bg-white shadow-lg overflow-hidden",
                option: (state) =>
                  [
                    "px-3 py-2 text-sm",
                    state.isSelected
                      ? "bg-slate-100 font-semibold text-slate-900"
                      : state.isFocused
                        ? "bg-slate-50 text-slate-800"
                        : "text-slate-700",
                  ].join(" "),
              }}
            />
            <input
              value={formValues.postalCode}
              onChange={(event) => onUpdateField("postalCode", event.target.value)}
              placeholder="Postal code"
              className={getInputClasses()}
            />
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Your exact address will not be displayed publicly.
          </p>
        </div>
      </div>
    </section>
  );
};
