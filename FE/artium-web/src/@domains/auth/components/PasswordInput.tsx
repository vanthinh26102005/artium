// react
import { useState, InputHTMLAttributes } from "react";

// third-party
import { Eye, EyeOff } from "lucide-react";

// @shared - utils
import { cn } from "@shared/lib/utils";

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  required?: boolean;
  hasError?: boolean;
};

export const PasswordInput = ({
  label,
  required = false,
  hasError = false,
  id,
  className,
  ...props
}: PasswordInputProps) => {
  // -- state --
  const [isVisible, setIsVisible] = useState(false);

  // -- handlers --
  const handleToggle = () => {
    setIsVisible((prev) => !prev);
  };

  // -- render --
  return (
    <div className="space-y-2">
      {/* label */}
      <label
        htmlFor={id}
        className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6b6b6b]"
      >
        {label} {required && <span className="text-[#FF4337]">*</span>}
      </label>

      {/* input wrapper */}
      <div
        className={cn(
          "flex h-[50px] items-center rounded-2xl border border-black/10 px-4 lg:px-6",
          hasError && "border-[#FF4337]",
        )}
      >
        <input
          id={id}
          type={isVisible ? "text" : "password"}
          className={cn(
            "h-full flex-1 bg-transparent text-xs text-[#191414] placeholder:text-black/20 focus:outline-none lg:text-sm",
            className,
          )}
          {...props}
        />

        {/* toggle visibility */}
        <button
          type="button"
          onClick={handleToggle}
          className="ml-2 text-[#191414] transition hover:text-black"
          aria-label={isVisible ? "Hide password" : "Show password"}
        >
          {isVisible ? (
            <EyeOff className="h-5 w-5 lg:h-6 lg:w-6" />
          ) : (
            <Eye className="h-5 w-5 lg:h-6 lg:w-6" />
          )}
        </button>
      </div>
    </div>
  );
};
