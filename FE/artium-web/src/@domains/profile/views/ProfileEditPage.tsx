import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useRouter } from "next/router";
import { Metadata } from "@/components/SEO/Metadata";
import { AboutMeSection } from "@domains/profile/components/edit-profile/AboutMeSection";
import { ArtisticDirectionSection } from "@domains/profile/components/edit-profile/ArtisticDirectionSection";
import { ArtWorldConnectionSection } from "@domains/profile/components/edit-profile/ArtWorldConnectionSection";
import { BankDetailsSection } from "@domains/profile/components/edit-profile/BankDetailsSection";
import { BasicInformationSection } from "@domains/profile/components/edit-profile/BasicInformationSection";
import { EditProfileHeader } from "@domains/profile/components/edit-profile/EditProfileHeader";
import { SaveStatusToast } from "@domains/profile/components/edit-profile/SaveStatusToast";
import { WhatInspiresMeSection } from "@domains/profile/components/edit-profile/WhatInspiresMeSection";
import { profileOverviewData } from "@domains/profile/constants/mockProfileData";
import { useProfileDraftData } from "@domains/profile/hooks/useProfileDraftData";
import type { FormErrors, FormValues } from "@domains/profile/types/editProfile";
import type { ProfileAbout, ProfileUser } from "@domains/profile/types";
import { saveProfileDraft } from "@domains/profile/utils/profileDraftStorage";

interface ProfileEditPageViewProps {
  username?: string | string[];
}

type SaveStatus = "idle" | "saving" | "success";

const splitName = (displayName: string) => {
  const parts = displayName.trim().split(" ");
  if (parts.length === 0) return { firstName: "", lastName: "" };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" "),
  };
};

const buildInitialValues = (
  user: ProfileUser,
  about: ProfileAbout,
  resolvedUsername: string,
): FormValues => {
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
    biography: about.biography || user.bio || "",
    websiteUrl: about.websiteUrl || "",
    instagram: about.instagram || "",
    twitter: about.twitter || "",
    profileCategories: about.profileCategories || [],
    roles: about.roles || [],
    artisticVibes: about.artisticVibes || [],
    artisticValues: about.artisticValues || [],
    artisticMediums: about.artisticMediums || [],
    connectionAffiliations: about.connectionAffiliations || "",
    connectionSeenAt: about.connectionSeenAt || "",
    connectionCurrently: about.connectionCurrently || "",
    inspireVibes: about.inspireVibes || [],
    inspireValues: about.inspireValues || [],
    inspireMediums: about.inspireMediums || [],
    bankName: "",
    bankAccountHolder: "",
    bankAccountNumber: "",
    bankBranch: "",
    bankSwiftCode: "",
    bankAddress: "",
  };
};

export const ProfileEditPageView = ({ username: _username }: ProfileEditPageViewProps) => {
  const profileData = useProfileDraftData(profileOverviewData);
  const usernameFromRoute = Array.isArray(_username) ? _username[0] : _username;
  const resolvedUsername = profileData.user.username || usernameFromRoute || "";
  const pageTitle = `Edit Profile | ${profileData.user.displayName}`;
  const initialValues = useMemo(
    () => buildInitialValues(profileData.user, profileData.about, resolvedUsername),
    [profileData.user, profileData.about, resolvedUsername],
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
      <div className="min-h-screen bg-slate-50/60 font-['Inter']">
        <form onSubmit={handleSubmit} className="container py-8 lg:py-10">
          <EditProfileHeader isDirty={isDirty} isSaving={isSaving} />

          <div className="mt-6 flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:gap-6">
            <div className="space-y-6">
              <BasicInformationSection
                formValues={formValues}
                errors={errors}
                showErrors={showErrors}
                onUpdateField={updateField}
                avatarSrc={avatarSrc}
                avatarInputRef={avatarInputRef}
                onAvatarPick={handleAvatarPick}
                onAvatarRemove={handleAvatarRemove}
                onAvatarChange={handleAvatarChange}
              />
              <ArtisticDirectionSection formValues={formValues} onUpdateField={updateField} />
              <WhatInspiresMeSection formValues={formValues} onUpdateField={updateField} />
            </div>
            <div className="space-y-6">
              <AboutMeSection
                formValues={formValues}
                errors={errors}
                showErrors={showErrors}
                onUpdateField={updateField}
              />
              <ArtWorldConnectionSection formValues={formValues} onUpdateField={updateField} />
              <BankDetailsSection formValues={formValues} onUpdateField={updateField} />
            </div>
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
