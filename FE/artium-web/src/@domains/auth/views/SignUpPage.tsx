// react
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";

// next
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";

// third-party
import { AlertCircle, Apple, Eye, EyeOff } from "lucide-react";

// internal - components
import { Metadata } from "@/components/SEO/Metadata";

// @shared - components
import { Button } from "@shared/components/ui/button";
import { Input } from "@shared/components/ui/input";

// @shared - utils
import { cn } from "@shared/lib/utils";

// @domains - auth
import { AuthShell } from "@domains/auth/components/AuthShell";

export const SignUpPage = () => {
  // -- routing --
  const router = useRouter();

  // -- state --
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // -- derived --
  const trimmedEmail = email.trim();
  const isFirstNameValid = firstName.trim().length > 0;
  const isEmailValid = trimmedEmail.length > 0 && trimmedEmail.includes("@");
  const isPasswordValid = password.length >= 6;
  const isFormValid = isFirstNameValid && isEmailValid && isPasswordValid;
  const hasInput = firstName.length > 0 || email.length > 0 || password.length > 0;
  const shouldShowValidation = (hasSubmitted || hasInput) && !isFormValid;
  const validationMessage = !isFirstNameValid
    ? "First name is required."
    : !isEmailValid
      ? "Email is required and must include @."
      : !isPasswordValid
        ? "Password must be at least 6 characters."
        : "";
  const inlineErrorMessage = shouldShowValidation ? validationMessage : "";
  const showFirstNameError = (hasSubmitted || firstName.length > 0) && !isFirstNameValid;
  const showEmailError = (hasSubmitted || email.length > 0) && !isEmailValid;
  const showPasswordError =
    (hasSubmitted || password.length > 0) && !isPasswordValid;
  const isSubmitDisabled = isSubmitting || !isFormValid;
  const shouldShowError = inlineErrorMessage.length > 0;

  // -- handlers --
  const handleFirstNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFirstName(event.target.value);
  };

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value);
  };

  const handlePasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value);
  };

  const handleTogglePassword = () => {
    setIsPasswordVisible((prev) => !prev);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);

    if (!isFormValid) {
      return;
    }

    setIsSubmitting(true);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      setIsSubmitting(false);
      void router.push("/discover");
    }, 400);
  };

  // -- effects --
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // -- render --
  return (
    <AuthShell>
      <Metadata title="Sign up | Artium" />
      <div className="mx-auto flex w-full max-w-[520px] flex-col space-y-4 rounded-[32px] bg-white px-8 py-8 text-black shadow-artium-xl sm:px-10 lg:space-y-6 lg:px-12 lg:py-12">
        <h1 className="text-center font-monument-grotes text-3xl text-[#191414] lg:text-[48px] font-bold">
          Sign up
        </h1>

        <div className="inline-flex w-full flex-col gap-3 sm:flex-row sm:gap-4">
          <button
            type="button"
            className="flex flex-1 items-center justify-center gap-2 rounded-[32px] border border-black/10 px-4 py-2.5 text-xs font-semibold text-[#191414] transition hover:bg-black/5"
          >
            <Image
              src="/images/auth/google-icon-logo-svgrepo-com.svg"
              alt="Google"
              width={18}
              height={18}
            />
            <span>Google</span>
          </button>
          <button
            type="button"
            className="flex flex-1 items-center justify-center gap-2 rounded-[32px] border border-black/10 px-4 py-2.5 text-xs font-semibold text-[#191414] transition hover:bg-black/5"
          >
            <Apple className="h-4 w-4" />
            <span>Apple</span>
          </button>
        </div>

        <div className="flex items-center gap-3 my-3">
          <div className="h-px flex-1 bg-[#191414]/50" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#868686]">
            Or sign up with
          </span>
          <div className="h-px flex-1 bg-[#191414]/50" />
        </div>

        <form className="space-y-4 mt-3" onSubmit={handleSubmit} noValidate>
          <div className="space-y-2">
            <label
              htmlFor="signup-first-name"
              className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6b6b6b]"
            >
              First name <span className="text-[#FF4337]">*</span>
            </label>
            <Input
              id="signup-first-name"
              name="firstName"
              type="text"
              autoComplete="given-name"
              placeholder="First name"
              value={firstName}
              onChange={handleFirstNameChange}
              aria-invalid={showFirstNameError}
              aria-describedby="signup-error"
              className={cn(
                "h-[50px] rounded-2xl! border border-black/10 px-4 text-xs text-[#191414] placeholder:text-black/20 focus-visible:ring-0 lg:px-6 lg:text-sm",
                showFirstNameError && "border-[#FF4337]",
              )}
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="signup-email"
              className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6b6b6b]"
            >
              Email address <span className="text-[#FF4337]">*</span>
            </label>
            <Input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Email address"
              value={email}
              onChange={handleEmailChange}
              aria-invalid={showEmailError}
              aria-describedby="signup-error"
              className={cn(
                "h-[50px] rounded-2xl! border border-black/10 px-4 text-xs text-[#191414] placeholder:text-black/20 focus-visible:ring-0 lg:px-6 lg:text-sm",
                showEmailError && "border-[#FF4337]",
              )}
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="signup-password"
              className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6b6b6b]"
            >
              Password <span className="text-[#FF4337]">*</span>
            </label>
            <div
              className={cn(
                "flex h-[50px] items-center rounded-2xl border border-black/10 px-4 lg:px-6",
                showPasswordError && "border-[#FF4337]",
              )}
            >
              <input
                id="signup-password"
                name="password"
                type={isPasswordVisible ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Password"
                value={password}
                onChange={handlePasswordChange}
                aria-invalid={showPasswordError}
                aria-describedby="signup-error"
                className="h-full flex-1 bg-transparent text-xs text-[#191414] placeholder:text-black/20 focus:outline-none lg:text-sm"
              />
              <button
                type="button"
                onClick={handleTogglePassword}
                className="ml-2 text-[#191414] transition hover:text-black"
                aria-label={
                  isPasswordVisible ? "Hide password" : "Show password"
                }
              >
                {isPasswordVisible ? (
                  <EyeOff className="h-5 w-5 lg:h-6 lg:w-6" />
                ) : (
                  <Eye className="h-5 w-5 lg:h-6 lg:w-6" />
                )}
              </button>
            </div>
          </div>

          <div
            id="signup-error"
            className={cn(
              "flex min-h-[20px] items-center gap-2 text-xs font-semibold text-[#FF4337]",
              !shouldShowError && "opacity-0",
            )}
            aria-live="polite"
          >
            <AlertCircle className="h-4 w-4" />
            <span>{shouldShowError ? inlineErrorMessage : ""}</span>
          </div>

          <Button
            className="h-[56px] w-full rounded-[40px] border border-black/10 text-base font-semibold uppercase tracking-[0.3em]"
            loading={isSubmitting}
            disabled={isSubmitDisabled}
            type="submit"
          >
            {isSubmitting ? "Signing up..." : "Sign up"}
          </Button>
        </form>

        <div className="space-y-3 text-center">
          <p className="text-sm text-[#191414]">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-primary">
              Sign in
            </Link>
          </p>
          <p className="text-xs text-[#898788]">
            By signing up, you agree to our{" "}
            <span className="font-semibold text-primary">Terms &amp; Conditions</span>
          </p>
        </div>

        <div className="pt-2 text-center">
          <p className="text-[8px] uppercase tracking-[0.3em] text-black/30">
            Powered by
          </p>
          <p className="font-beni text-[42px] tracking-[0.08em] text-[#191414]">
            ARTIUM
          </p>
        </div>
      </div>
    </AuthShell>
  );
};
