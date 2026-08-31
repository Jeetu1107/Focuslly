import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "w-full h-10 px-3.5 rounded-lg bg-bg-subtle border border-border text-sm text-text placeholder:text-text-dim transition-colors",
          "hover:border-border-strong focus:border-accent focus:bg-bg",
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          "w-full px-3.5 py-2.5 rounded-lg bg-bg-subtle border border-border text-sm text-text placeholder:text-text-dim transition-colors resize-y min-h-[80px]",
          "hover:border-border-strong focus:border-accent focus:bg-bg",
          className,
        )}
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";
