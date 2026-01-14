// react
import { useState, ChangeEvent, FormEvent } from "react";

// next
import Link from "next/link";
import { useRouter } from "next/router";

// third-party
import { signIn } from "next-auth/react";

// internal - components
import { Metadata } from "@/components/SEO/Metadata";

// @shared - apis
import usersApi from "@shared/apis/usersApi";

// @shared - components
import { Button } from "@shared/components/ui/button";

// @domains - auth
import { useGoogleLoginBridge } from "@domains/auth/hooks/useGoogleLoginBridge";
import { useAuthStore } from "@domains/auth/stores/useAuthStore";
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

export const LoginPage = () => {
  // -- routing --
  const router = useRouter();

  // -- state --
  const setAuth = useAuthStore((state) => state.setAuth);
  const { error: googleError, isLoading: isGoogleBridgeLoading } =
    useGoogleLoginBridge();
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [serverError, setServerError] = useState("");

  // -- derived --
  const trimmedEmail = email.trim();
  const isEmailValid = trimmedEmail.length > 0 && trimmedEmail.includes("@");
  const isPasswordValid = password.length >= 6;
  const isFormValid = isEmailValid && isPasswordValid;
  const hasInput = email.length > 0 || password.length > 0;
  const shouldShowValidation = (hasSubmitted || hasInput) && !isFormValid;
  const validationMessage = !isEmailValid
    ? "Email is required and must include @."
    : !isPasswordValid
      ? "Password must be at least 6 characters."
      : "";
  const inlineErrorMessage = shouldShowValidation ? validationMessage : "";
  const formErrorMessage = serverError || inlineErrorMessage;
  const showEmailError = (hasSubmitted || email.length > 0) && !isEmailValid;
  const showPasswordError = (hasSubmitted || password.length > 0) && !isPasswordValid;
  const isSubmitDisabled = isSubmitting || !isFormValid;
  const shouldShowError = formErrorMessage.length > 0;
  const isDevMode = process.env.NODE_ENV !== "production";

  // -- handlers --
  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value);
    if (serverError) {
      setServerError("");
    }
  };

  const handlePasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value);
    if (serverError) {
      setServerError("");
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);
    setServerError("");

    if (!isFormValid) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await usersApi.loginByEmail({
        email: trimmedEmail,
        password,
      });
      const nextPath =
        typeof router.query.next === "string"
          ? router.query.next
          : "/discover?tab=top-picks";
      setAuth(response);
      await router.push(nextPath);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Login failed.";
      setServerError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleSubmitting(true);
    const nextPath = typeof router.query.next === "string" ? router.query.next : "/";
    const callbackUrl = `/login?next=${encodeURIComponent(nextPath)}`;

    try {
      await signIn("google", { callbackUrl });
    } finally {
      setIsGoogleSubmitting(false);
    }
  };

  const handleUseFakeSession = () => {
    setAuth({
      accessToken: "dev-access-token",
      refreshToken: "dev-refresh-token",
      user: {
        id: "dev-user",
        email: "dev@artium.test",
        username: "artiumdev",
        displayName: "Artium Dev",
        roles: ["USER"],
        avatarUrl: "/images/logo-dark-mode.png",
      },
    });
    void router.push("/discover?tab=top-picks");
  };

  // -- render --
  return (
    <AuthShell>
      <Metadata title="Log in | Artium" />
      <AuthFormCard>
        {/* header */}
        <h1 className="text-center font-monument-grotes text-3xl font-bold text-[#191414] lg:text-[48px]">
          Welcome back
        </h1>

        {/* social auth */}
        <SocialAuthButtons
          onGoogleClick={handleGoogleSignIn}
          isGoogleLoading={isGoogleSubmitting || isGoogleBridgeLoading}
        />

        <FormErrorMessage
          id="google-error"
          message={googleError ?? ""}
          visible={Boolean(googleError)}
        />

        <AuthDivider text="Or sign in with" />

        {/* form */}
        <form className="mt-3 space-y-4" onSubmit={handleSubmit} noValidate>
          <AuthInput
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Enter email address"
            label="Email address"
            required
            value={email}
            onChange={handleEmailChange}
            aria-invalid={showEmailError}
            aria-describedby="login-error"
            hasError={showEmailError}
          />

          <PasswordInput
            id="login-password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter password"
            label="Password"
            required
            value={password}
            onChange={handlePasswordChange}
            aria-invalid={showPasswordError}
            aria-describedby="login-error"
            hasError={showPasswordError}
          />

          <FormErrorMessage
            id="login-error"
            message={formErrorMessage}
            visible={shouldShowError}
          />

          <Button
            className="h-[56px] w-full rounded-[40px] border border-black/10 text-base font-semibold uppercase tracking-[0.3em]"
            loading={isSubmitting}
            disabled={isSubmitDisabled}
            type="submit"
          >
            {isSubmitting ? "Logging in..." : "Sign in"}
          </Button>
        </form>

        {isDevMode ? (
          <div className="mt-3 text-center">
            <button
              type="button"
              onClick={handleUseFakeSession}
              className="text-xs font-semibold text-slate-500 underline-offset-2 transition hover:text-slate-700 hover:underline"
            >
              Use fake session
            </button>
          </div>
        ) : null}

        {/* footer links */}
        <div className="space-y-3 text-center">
          <Link href="/forgot-password" className="text-sm font-semibold text-primary">
            Forgot Password?
          </Link>
          <p className="text-sm text-[#191414]">
            Not yet on Cohart?{" "}
            <Link href="/sign-up" className="font-semibold text-primary">
              Sign up
            </Link>
          </p>
          <button type="button" className="text-xs text-[#898788]">
            Need help? <span className="font-semibold">Contact Support</span>
          </button>
        </div>

        <AuthFooter />
      </AuthFormCard>
    </AuthShell>
  );
};
