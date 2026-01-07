import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type FormEvent,
} from "react";
import { useRouter } from "next/router";
import { Metadata } from "@/components/SEO/Metadata";
import { AvatarUpload } from "@domains/profile/components/edit-profile/AvatarUpload";
import { EditProfileHeader } from "@domains/profile/components/edit-profile/EditProfileHeader";
import { SaveStatusToast } from "@domains/profile/components/edit-profile/SaveStatusToast";
import { profileOverviewData } from "@domains/profile/constants/mockProfileData";
import { useProfileDraftData } from "@domains/profile/hooks/useProfileDraftData";
import type { ProfileUser } from "@domains/profile/types";
import { saveProfileDraft } from "@domains/profile/utils/profileDraftStorage";
import countryList from "react-select-country-list";
import Select from "react-select";
import { PhoneInput } from "react-international-phone";

interface ProfileEditPageViewProps {
  username?: string | string[];
}

interface FormValues {
  avatarUrl: string;
  username: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  addressLine1: string;
  addressLine2: string;
  district: string;
  province: string;
  country: string;
  postalCode: string;
  headline: string;
  biography: string;
  websiteUrl: string;
  instagram: string;
  twitter: string;
  profileCategories: string[];
  roles: string[];
}

type FormErrors = Partial<Record<keyof FormValues, string>>;
type SaveStatus = "idle" | "saving" | "success";

const PROFILE_CATEGORY_OPTIONS = ["Artist", "Advisor", "Collector", "Gallery", "Art Lover"];
const ROLE_OPTIONS = [
  "Curator",
  "Designer",
  "Musician",
  "Collector",
  "Newbie",
  "Photographer",
  "Craftsman",
  "Jeweler",
  "Explorer",
  "Buyer",
];

interface CountryOption {
  value: string;
  label: string;
}

const splitName = (displayName: string) => {
  const parts = displayName.trim().split(" ");
  if (parts.length === 0) return { firstName: "", lastName: "" };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" "),
  };
};

const buildInitialValues = (user: ProfileUser, resolvedUsername: string): FormValues => {
  const { firstName, lastName } = splitName(user.displayName);
  return {
    avatarUrl: user.avatarUrl || "",
    username: resolvedUsername || user.username || "",
    firstName,
    lastName,
    phoneNumber: "+84901234567",
    addressLine1: "",
    addressLine2: "",
    district: "",
    province: "",
    country: "VN",
    postalCode: "",
    headline: user.headline || "",
    biography: user.bio || "",
    websiteUrl: "",
    instagram: "",
    twitter: "",
    profileCategories: [],
    roles: [],
  };
};

const getInputClasses = (hasError?: boolean) =>
  [
    "w-full rounded-2xl border bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition",
    hasError
      ? "border-rose-300 focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
      : "border-slate-200 focus:border-slate-300 focus:ring-2 focus:ring-slate-200",
  ].join(" ");

const getChipClasses = (selected: boolean) =>
  [
    "rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wide transition",
    selected
      ? "border-slate-900 bg-slate-900 text-white"
      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-800",
  ].join(" ");

export const ProfileEditPageView = ({ username: _username }: ProfileEditPageViewProps) => {
  const profileData = useProfileDraftData(profileOverviewData);
  const usernameFromRoute = Array.isArray(_username) ? _username[0] : _username;
  const resolvedUsername = profileData.user.username || usernameFromRoute || "";
  const pageTitle = `Edit Profile | ${profileData.user.displayName}`;
  const initialValues = useMemo(
    () => buildInitialValues(profileData.user, resolvedUsername),
    [profileData.user, resolvedUsername],
  );
  const formKey = useMemo(
    () =>
      [
        initialValues.username,
        initialValues.firstName,
        initialValues.lastName,
        initialValues.avatarUrl,
      ].join("|"),
    [initialValues],
  );

  return (
    <>
      <Metadata title={pageTitle} />
      <ProfileEditForm key={formKey} initialValues={initialValues} />
    </>
  );
};

interface ProfileEditFormProps {
  initialValues: FormValues;
}

const ProfileEditForm = ({ initialValues }: ProfileEditFormProps) => {
  const router = useRouter();
  const countryOptions = useMemo<CountryOption[]>(
    () => countryList().setLabel("VN", "Viet Nam").getData(),
    [],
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

  const [formValues, setFormValues] = useState<FormValues>(initialValues);
  const [savedValues, setSavedValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const pendingRouteRef = useRef<string | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const isDirty = useMemo(
    () => JSON.stringify(formValues) !== JSON.stringify(savedValues),
    [formValues, savedValues],
  );

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!isDirty) return;
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isDirty]);

  useEffect(() => {
    router.beforePopState(({ as }) => {
      if (!isDirty) return true;
      pendingRouteRef.current = as;
      setShowExitConfirm(true);
      return false;
    });

    return () => {
      router.beforePopState(() => true);
    };
  }, [isDirty, router]);

  const validateForm = (values: FormValues) => {
    const nextErrors: FormErrors = {};
    if (!values.avatarUrl) nextErrors.avatarUrl = "Profile picture is required.";
    if (!values.username.trim()) nextErrors.username = "Username is required.";
    if (!values.firstName.trim()) nextErrors.firstName = "First name is required.";
    if (values.profileCategories.length === 0)
      nextErrors.profileCategories = "Pick at least one option.";
    return nextErrors;
  };

  const updateField = (field: keyof FormValues, value: FormValues[keyof FormValues]) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (saveStatus === "success") {
      setSaveStatus("idle");
    }
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitAttempted(true);
    const nextErrors = validateForm(formValues);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    const payload = { ...formValues };
    setSaveStatus("saving");
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      setSavedValues(payload);
      saveProfileDraft(
        {
          avatarUrl: payload.avatarUrl,
          username: payload.username.trim(),
          firstName: payload.firstName.trim(),
          lastName: payload.lastName.trim(),
        },
        { emit: false },
      );
      setSaveStatus("success");
      toastTimerRef.current = window.setTimeout(() => {
        setSaveStatus("idle");
      }, 2400);
    }, 1200);
  };

  const handleAvatarPick = () => {
    avatarInputRef.current?.click();
  };

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result) return;
      setAvatarPreview(result);
      updateField("avatarUrl", result);
    };
    reader.readAsDataURL(file);
  };

  const handleAvatarRemove = () => {
    setAvatarPreview(null);
    updateField("avatarUrl", "");
  };

  const avatarSrc = avatarPreview || formValues.avatarUrl;
  const showErrors = submitAttempted;
  const selectedCountry = useMemo(
    () => countryOptions.find((option) => option.value === formValues.country) || null,
    [countryOptions, formValues.country],
  );
  const isSaving = saveStatus === "saving";

  const handleConfirmExit = () => {
    setShowExitConfirm(false);
    const nextRoute = pendingRouteRef.current;
    pendingRouteRef.current = null;
    if (nextRoute) {
      router.push(nextRoute);
      return;
    }
    router.back();
  };

  const handleCancelExit = () => {
    pendingRouteRef.current = null;
    setShowExitConfirm(false);
  };

  return (
    <>
      <div className="min-h-screen bg-slate-50/60">
        <form onSubmit={handleSubmit} className="container py-8 lg:py-10">
          <EditProfileHeader isDirty={isDirty} isSaving={isSaving} />

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
                Basic Information
              </h2>

              <div className="mt-6 grid gap-6 lg:grid-cols-[180px_minmax(0,1fr)]">
                <AvatarUpload
                  avatarSrc={avatarSrc}
                  inputRef={avatarInputRef}
                  onPick={handleAvatarPick}
                  onRemove={handleAvatarRemove}
                  onChange={handleAvatarChange}
                  showError={showErrors}
                  error={errors.avatarUrl}
                />

                <div className="space-y-4">
                  <div>
                    <label htmlFor="username" className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Username <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="username"
                      value={formValues.username}
                      onChange={(event) => updateField("username", event.target.value)}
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
                    <label htmlFor="firstName" className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      First name / Brand name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="firstName"
                      value={formValues.firstName}
                      onChange={(event) => updateField("firstName", event.target.value)}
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
                    <label htmlFor="lastName" className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                      Last name (optional)
                    </label>
                    <input
                      id="lastName"
                      value={formValues.lastName}
                      onChange={(event) => updateField("lastName", event.target.value)}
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
                      onChange={(phone) => updateField("phoneNumber", phone)}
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
                  <p className="mt-1 text-xs text-slate-400">
                    We only use this number for delivery updates.
                  </p>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Address
                  </label>
                  <input
                    value={formValues.addressLine1}
                    onChange={(event) => updateField("addressLine1", event.target.value)}
                    placeholder="Street, Ward/Commune"
                    className={`${getInputClasses()} mt-2`}
                  />
                  <input
                    value={formValues.addressLine2}
                    onChange={(event) => updateField("addressLine2", event.target.value)}
                    placeholder="Apartment, suite, building (optional)"
                    className={`${getInputClasses()} mt-3`}
                  />
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <input
                      value={formValues.district}
                      onChange={(event) => updateField("district", event.target.value)}
                      placeholder="District"
                      className={getInputClasses()}
                    />
                    <input
                      value={formValues.province}
                      onChange={(event) => updateField("province", event.target.value)}
                      placeholder="Province / City"
                      className={getInputClasses()}
                    />
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <Select<CountryOption, false>
                      instanceId="country-select"
                      options={countryOptions}
                      value={selectedCountry}
                      onChange={(option) => updateField("country", option?.value ?? "")}
                      placeholder="Select country"
                      unstyled
                      className="w-full"
                      classNames={{
                        control: (state) =>
                          [
                            "flex min-h-[48px] w-full items-center rounded-2xl border bg-white px-4 py-3 shadow-sm transition",
                            state.isFocused
                              ? "border-slate-300 ring-2 ring-slate-200"
                              : "border-slate-200",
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
                      onChange={(event) => updateField("postalCode", event.target.value)}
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

            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
                About Me
              </h2>

              <div className="mt-6 space-y-4">
                <div>
                  <label htmlFor="headline" className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Headline
                  </label>
                  <input
                    id="headline"
                    value={formValues.headline}
                    onChange={(event) => updateField("headline", event.target.value)}
                    maxLength={100}
                    placeholder="Exploring art and building communities"
                    className={getInputClasses()}
                  />
                  <div className="mt-1 flex min-h-[16px] items-center justify-end text-xs text-slate-400">
                    <span>{formValues.headline.length}/100 characters</span>
                  </div>
                </div>

                <div>
                  <label htmlFor="biography" className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Biography
                  </label>
                  <textarea
                    id="biography"
                    value={formValues.biography}
                    onChange={(event) => updateField("biography", event.target.value)}
                    maxLength={1000}
                    placeholder="Share a bit about yourself"
                    rows={4}
                    className={`${getInputClasses()} resize-none`}
                  />
                  <div className="mt-1 flex min-h-[16px] items-center justify-end text-xs text-slate-400">
                    <span>{formValues.biography.length}/1000 characters</span>
                  </div>
                </div>

                <div>
                  <label htmlFor="websiteUrl" className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Website URL
                  </label>
                  <input
                    id="websiteUrl"
                    value={formValues.websiteUrl}
                    onChange={(event) => updateField("websiteUrl", event.target.value)}
                    placeholder="https://"
                    className={getInputClasses()}
                  />
                </div>

                <div>
                  <label htmlFor="instagram" className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Instagram
                  </label>
                  <input
                    id="instagram"
                    value={formValues.instagram}
                    onChange={(event) => updateField("instagram", event.target.value)}
                    placeholder="instagram.com/"
                    className={getInputClasses()}
                  />
                </div>

                <div>
                  <label htmlFor="twitter" className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Twitter
                  </label>
                  <input
                    id="twitter"
                    value={formValues.twitter}
                    onChange={(event) => updateField("twitter", event.target.value)}
                    placeholder="x.com/"
                    className={getInputClasses()}
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Choose what best describes you <span className="text-rose-500">*</span>
                  </label>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {PROFILE_CATEGORY_OPTIONS.map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => {
                          const selected = formValues.profileCategories.includes(option);
                          const nextCategories = selected
                            ? formValues.profileCategories.filter((item) => item !== option)
                            : [...formValues.profileCategories, option];
                          updateField("profileCategories", nextCategories);
                        }}
                        className={getChipClasses(formValues.profileCategories.includes(option))}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                  {showErrors && errors.profileCategories ? (
                    <p className="mt-2 text-xs text-rose-500">{errors.profileCategories}</p>
                  ) : null}
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    My roles
                  </label>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {ROLE_OPTIONS.map((option) => {
                      const selected = formValues.roles.includes(option);
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => {
                            const nextRoles = selected
                              ? formValues.roles.filter((role) => role !== option)
                              : [...formValues.roles, option];
                            updateField("roles", nextRoles);
                          }}
                          className={getChipClasses(selected)}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </form>
      </div>

      {saveStatus !== "idle" ? (
        <SaveStatusToast
          status={saveStatus === "saving" ? "saving" : "success"}
          onClose={() => setSaveStatus("idle")}
        />
      ) : null}

      {showExitConfirm ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-slate-900">Leave without saving?</h3>
            <p className="mt-2 text-sm text-slate-600">
              You have unsaved changes. Are you sure you want to leave this page?
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleCancelExit}
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-300"
              >
                Stay
              </button>
              <button
                type="button"
                onClick={handleConfirmExit}
                className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Leave
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};
