import { forwardRef, useEffect, useRef, useState } from "react";
import { cn } from "@app/utils/cn";
import { textareaVariants } from "./textarea.variants";
import { inputContainerVariants, helperTextVariants } from "../input/input.variants";
import type { TextareaProps } from "./textarea.types";

/**
 * Textarea Component
 *
 * Multi-line text input that works with plain React and Formik.
 *
 * Features:
 * - Works with plain React (controlled/uncontrolled)
 * - Formik compatible (use with getFieldProps)
 * - Size variants (sm, md, lg)
 * - Visual variants (default, filled, unstyled)
 * - Error and success states
 * - Auto-resize height option
 * - Helper text and error messages
 * - Character count
 * - Full Tailwind override
 *
 * @example
 * // Plain React (controlled)
 * const [message, setMessage] = useState('');
 * <Textarea 
 *   value={message}
 *   onChange={(e) => setMessage(e.target.value)}
 *   placeholder="Your message"
 * />
 *
 * @example
 * // With Formik
 * const formik = useFormik({...});
 * <Textarea 
 *   {...formik.getFieldProps('description')}
 *   error={formik.touched.description && formik.errors.description}
 * />
 *
 * @example
 * // With error
 * <Textarea 
 *   name="message"
 *   error="Message is required"
 * />
 *
 * @example
 * // Auto-resize
 * <Textarea 
 *   autoResize
 *   placeholder="Auto-resizing textarea"
 * />
 *
 * @example
 * // Character count
 * <Textarea 
 *   maxLength={500}
 *   showCount
 * />
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      variant,
      size = "md",
      error,
      success,
      fullWidth = true,
      autoResize,
      helperText,
      showCount,
      className,
      maxLength,
      value,
      rows = 4,
      ...props
    },
    ref,
  ) => {
    const [internalValue, setInternalValue] = useState("");
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);
    const currentValue = value !== undefined ? value : internalValue;
    const currentLength = String(currentValue || "").length;

    const hasError = Boolean(error);
    const hasSuccess = success && !hasError;

    // Auto-resize logic
    useEffect(() => {
      if (autoResize && textareaRef.current) {
        const textarea = textareaRef.current;
        textarea.style.height = "auto";
        textarea.style.height = `${textarea.scrollHeight}px`;
      }
    }, [currentValue, autoResize]);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (value === undefined) {
        setInternalValue(e.target.value);
      }
      props.onChange?.(e);
    };

    // Handle both external ref and internal ref
    const handleRef = (node: HTMLTextAreaElement | null) => {
      textareaRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    };

    return (
      <div className={inputContainerVariants({ fullWidth })}>
        {/* Textarea */}
        <textarea
          ref={handleRef}
          value={value}
          maxLength={maxLength}
          rows={rows}
          className={cn(
            textareaVariants({
              variant,
              size,
              error: hasError,
              success: hasSuccess,
              fullWidth,
              autoResize,
            }),
            className,
          )}
          onChange={handleChange}
          {...props}
        />

        {/* Helper text, error message, or character count */}
        {(helperText || error || showCount) && (
          <div className="flex justify-between items-start gap-2 mt-1">
            {/* Helper text or error message */}
            {(helperText || error) && (
              <span
                className={cn(
                  helperTextVariants({
                    error: hasError,
                    success: hasSuccess,
                  }),
                )}
              >
                {typeof error === "string" ? error : helperText}
              </span>
            )}

            {/* Character count */}
            {showCount && maxLength && (
              <span className="text-sm text-content-secondary ml-auto whitespace-nowrap">
                {currentLength}/{maxLength}
              </span>
            )}
          </div>
        )}
      </div>
    );
  },
);

Textarea.displayName = "Textarea";
