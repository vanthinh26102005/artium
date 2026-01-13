// react
import { useEffect, useRef, useState, ChangeEvent, FormEvent } from "react";

// next
import Link from "next/link";
import { useRouter } from "next/router";

// internal - components
import { Metadata } from "@/components/SEO/Metadata";

// @shared - components
import { Button } from "@shared/components/ui/button";

// @domains - auth
import {
  AuthDivider,
  AuthFooter,
  AuthFormCard,
  AuthInput,
  AuthShell,
  FormErrorMessage,
  PasswordInput,
  SocialAuthButtons,
} from "@domains/auth/components";

export const SignUpPage = () => {
  // -- routing --
  const router = useRouter();

  // -- state --
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
  const showPasswordError = (hasSubmitted || password.length > 0) && !isPasswordValid;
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
      <AuthFormCard>
        {/* header */}
        <h1 className="text-center font-monument-grotes text-3xl font-bold text-[#191414] lg:text-[48px]">
          Sign up
        </h1>

        {/* social auth */}
        <SocialAuthButtons />

        <AuthDivider text="Or sign up with" />

        {/* form */}
        <form className="mt-3 space-y-4" onSubmit={handleSubmit} noValidate>
          <AuthInput
            id="signup-first-name"
            name="firstName"
            type="text"
            autoComplete="given-name"
            placeholder="First name"
            label="First name"
            required
            value={firstName}
            onChange={handleFirstNameChange}
            aria-invalid={showFirstNameError}
            aria-describedby="signup-error"
            hasError={showFirstNameError}
          />

          <AuthInput
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Email address"
            label="Email address"
            required
            value={email}
            onChange={handleEmailChange}
            aria-invalid={showEmailError}
            aria-describedby="signup-error"
            hasError={showEmailError}
          />

          <PasswordInput
            id="signup-password"
            name="password"
            autoComplete="new-password"
            placeholder="Password"
            label="Password"
            required
            value={password}
            onChange={handlePasswordChange}
            aria-invalid={showPasswordError}
            aria-describedby="signup-error"
            hasError={showPasswordError}
          />

          <FormErrorMessage
            id="signup-error"
            message={inlineErrorMessage}
            visible={shouldShowError}
          />

          <Button
            className="h-[56px] w-full rounded-[40px] border border-black/10 text-base font-semibold uppercase tracking-[0.3em]"
            loading={isSubmitting}
            disabled={isSubmitDisabled}
            type="submit"
          >
            {isSubmitting ? "Signing up..." : "Sign up"}
          </Button>
        </form>

        {/* footer links */}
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

        <AuthFooter />
      </AuthFormCard>
    </AuthShell>
  );
};
