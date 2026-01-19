// react
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  ChangeEvent,
  FormEvent,
} from "react";

// next
import { useRouter } from "next/router";

// third-party
import { useController, useForm, useWatch, SubmitHandler } from "react-hook-form";

// internal - components
import { Metadata } from "@/components/SEO/Metadata";

// @shared - ui
import { Portal } from "@shared/components/ui/Portal";

// @domains - profile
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
import { FormValues } from "@domains/profile/types/editProfile";
import { ProfileAbout, ProfileUser } from "@domains/profile/types";
import { saveProfileDraft } from "@domains/profile/utils/profileDraftStorage";

type ProfileEditPageViewProps = {
  username?: string | string[];
};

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

type ProfileEditFormProps = {
  initialValues: FormValues;
};

const ProfileEditForm = ({ initialValues }: ProfileEditFormProps) => {
  const router = useRouter();

  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const pendingRouteRef = useRef<string | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting, submitCount },
  } = useForm<FormValues>({
    defaultValues: initialValues,
    mode: "onChange",
  });
  const { field: avatarField } = useController({
    control,
    name: "avatarUrl",
    rules: {
      required: "Profile picture is required.",
    },
  });
  const avatarValue = useWatch({ control, name: "avatarUrl" });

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

  // Intercept all navigation attempts via links
  useEffect(() => {
    const handleRouteChangeStart = (url: string) => {
      // Allow navigation if no unsaved changes
      if (!isDirty) return;

      // Check if navigating to same page
      if (router.asPath === url) return;

      // Prevent navigation and show confirmation modal
      pendingRouteRef.current = url;
      setShowExitConfirm(true);
      router.events.emit('routeChangeError');
      throw 'Route change aborted by user confirmation';
    };

    router.events.on('routeChangeStart', handleRouteChangeStart);

    return () => {
      router.events.off('routeChangeStart', handleRouteChangeStart);
    };
  }, [isDirty, router]);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (showExitConfirm) {
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
      document.body.style.overflow = 'hidden';

      return () => {
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.width = '';
        document.body.style.overflow = '';
        window.scrollTo(0, scrollY);
      };
    }
  }, [showExitConfirm]);

  const handleFormSubmit: SubmitHandler<FormValues> = async (data) => {
    const payload = { ...data };
    setSaveStatus("saving");
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    await new Promise<void>((resolve) => {
      saveTimerRef.current = window.setTimeout(() => {
        resolve();
      }, 1200);
    });
    reset(payload, { keepSubmitCount: true });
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
  };

  const handleFormSubmitEvent = (event: FormEvent<HTMLFormElement>) => {
    void handleSubmit(handleFormSubmit)(event);
  };

  const handleFormChange = () => {
    if (saveStatus === "success") {
      setSaveStatus("idle");
    }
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
      avatarField.onChange(result);
    };
    reader.readAsDataURL(file);
  };

  const handleAvatarRemove = () => {
    setAvatarPreview(null);
    avatarField.onChange("");
  };

  const avatarSrc = avatarPreview || avatarValue || "";
  const showErrors = submitCount > 0;
  const isSaving = saveStatus === "saving" || isSubmitting;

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
        <form
          onSubmit={handleFormSubmitEvent}
          onChange={handleFormChange}
          className="container py-8 lg:py-10"
        >
          <EditProfileHeader isDirty={isDirty} isSaving={isSaving} />

          <div className="mt-6 flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:gap-6">
            <div className="space-y-6">
              <BasicInformationSection
                register={register}
                control={control}
                errors={errors}
                showErrors={showErrors}
                avatarSrc={avatarSrc}
                avatarInputRef={avatarInputRef}
                onAvatarPick={handleAvatarPick}
                onAvatarRemove={handleAvatarRemove}
                onAvatarChange={handleAvatarChange}
              />
              <ArtisticDirectionSection control={control} />
              <WhatInspiresMeSection control={control} />
            </div>
            <div className="space-y-6">
              <AboutMeSection
                register={register}
                control={control}
                errors={errors}
                showErrors={showErrors}
              />
              <ArtWorldConnectionSection register={register} control={control} />
              <BankDetailsSection register={register} />
            </div>
          </div>
        </form>
      </div>

      {saveStatus !== "idle" ? (
        <Portal>
          <SaveStatusToast
            status={saveStatus === "saving" ? "saving" : "success"}
            onClose={() => setSaveStatus("idle")}
          />
        </Portal>
      ) : null}

      {showExitConfirm ? (
        <Portal>
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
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
        </Portal>
      ) : null}
    </>
  );
};
