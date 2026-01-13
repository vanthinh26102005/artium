// react
import { useEffect, useRef, useState, ChangeEvent, FormEvent } from "react";

// next
import Link from "next/link";

// third-party
import { Mail, Phone } from "lucide-react";

// internal - components
import { Metadata } from "@/components/SEO/Metadata";

// @shared - components
import { Button } from "@shared/components/ui/button";
import { Input } from "@shared/components/ui/input";

// @shared - utils
import { cn } from "@shared/lib/utils";

// @domains - auth
import { AuthShell } from "@domains/auth/components";

type RecoveryMethod = "email" | "phone";

export const ForgotPasswordPage = () => {
  // -- state --
  const [method, setMethod] = useState<RecoveryMethod>("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // -- derived --
  const trimmedEmail = email.trim();
  const trimmedPhone = phone.trim();
  const isEmailValid = trimmedEmail.length > 0 && trimmedEmail.includes("@");
  const isPhoneValid = trimmedPhone.length > 0;
  const isFormValid = method === "email" ? isEmailValid : isPhoneValid;
  const showError = hasSubmitted && !isFormValid;

  // -- handlers --
  const handleMethodChange = (nextMethod: RecoveryMethod) => {
    setMethod(nextMethod);
    setHasSubmitted(false);
  };

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value);
  };

  const handlePhoneChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPhone(event.target.value);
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
      <Metadata title="Forgot password | Artium" />

      {/* card */}
      <div className="flex w-[80vw] max-w-[510px] flex-col gap-6 rounded-[32px] bg-white px-8 py-8 text-black shadow-artium-xl sm:px-10 lg:px-12 lg:py-10">
        {/* main content */}
        <div className="rounded-[16px] border border-black/10 px-6 py-8">
          {/* header */}
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold text-[#191414]">
              Forgot password
            </h1>
            <p className="text-sm text-[#6b6b6b]">
              Confirm your account email/phone and for us to send instructions to.
            </p>
          </div>

          {/* method selection */}
          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={() => handleMethodChange("phone")}
              className={cn(
                "flex w-full items-center justify-center gap-3 rounded-full border border-black/10 px-4 py-3 text-xs font-semibold text-[#191414] transition",
                method === "phone" ? "bg-[#E5E5E5]" : "bg-white",
              )}
            >
              <Phone className="h-4 w-4" />
              <span>Phone</span>
            </button>

            <button
              type="button"
              onClick={() => handleMethodChange("email")}
              className={cn(
                "flex w-full items-center justify-center gap-3 rounded-full border border-black/10 px-4 py-3 text-xs font-semibold text-[#191414] transition",
                method === "email" ? "bg-[#E5E5E5]" : "bg-white",
              )}
            >
              <Mail className="h-4 w-4" />
              <span>Email</span>
            </button>
          </div>

          {/* form */}
          <form className="mt-6 space-y-6" onSubmit={handleSubmit} noValidate>
            <div>
              {method === "email" ? (
                <Input
                  id="forgot-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter email"
                  value={email}
                  onChange={handleEmailChange}
                  aria-invalid={showError}
                  className="h-auto rounded-none border-transparent border-b-2 border-black px-0 py-2 text-sm text-[#191414] placeholder:text-[#898788] focus-visible:ring-0"
                />
              ) : (
                <Input
                  id="forgot-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="Enter phone"
                  value={phone}
                  onChange={handlePhoneChange}
                  aria-invalid={showError}
                  className="h-auto rounded-none border-transparent border-b-2 border-black px-0 py-2 text-sm text-[#191414] placeholder:text-[#898788] focus-visible:ring-0"
                />
              )}

              {showError && (
                <p className="mt-2 text-xs font-semibold text-[#FF4337]">
                  {method === "email"
                    ? "Enter a valid email address."
                    : "Enter a valid phone number."}
                </p>
              )}
            </div>

            <Button
              className="w-full rounded-full border border-black/10 bg-mint-green py-3 text-sm font-semibold uppercase tracking-[0.2em] text-black hover:bg-mint-green/80"
              loading={isSubmitting}
              disabled={isSubmitting || !isFormValid}
              type="submit"
            >
              {isSubmitting ? "Sending..." : "Send"}
            </Button>
          </form>
        </div>

        {/* sign up link */}
        <div className="rounded-[16px] border border-black/10 px-8 py-5 text-center">
          <p className="text-sm text-[#191414]">
            Not yet on Cohart?{" "}
            <Link href="/sign-up" className="font-semibold text-primary">
              Sign Up
            </Link>
          </p>
        </div>

        {/* support */}
        <button type="button" className="text-xs text-[#898788]">
          Need help? <span className="font-semibold">Contact Support</span>
        </button>
      </div>
    </AuthShell>
  );
};
