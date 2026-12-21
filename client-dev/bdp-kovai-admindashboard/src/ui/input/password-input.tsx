import { forwardRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "./input";
import type { InputProps } from "./input.types";

/**
 * PasswordInput Component
 *
 * Wraps Input with a click/keyboard-accessible visibility toggle.
 * Kept separate from the shared Input primitive since Input is used
 * across many non-password fields elsewhere in the app.
 */
export const PasswordInput = forwardRef<HTMLInputElement, Omit<InputProps, "type" | "iconRight">>(
  ({ className, ...props }, ref) => {
    const [visible, setVisible] = useState(false);

    return (
      <div className="relative">
        <Input ref={ref} type={visible ? "text" : "password"} className={className} {...props} />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-content-secondary hover:text-content focus:outline-none"
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    );
  },
);

PasswordInput.displayName = "PasswordInput";
