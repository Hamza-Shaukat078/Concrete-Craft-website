import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

const baseClass =
  "w-full bg-white border border-[#1A1916]/12 rounded-xl px-4 py-3 text-[#1A1916] placeholder-[#6B6050]/60 text-sm transition-all duration-200 focus:outline-none focus:border-[#9B5D4E]/60 focus:ring-2 focus:ring-[#9B5D4E]/15";

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = "", ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm text-[#6B6050] font-medium">{label}</label>}
      <input ref={ref} className={`${baseClass} ${error ? "border-red-500/60" : ""} ${className}`} {...props} />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
);
Input.displayName = "Input";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className = "", ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm text-[#6B6050] font-medium">{label}</label>}
      <textarea
        ref={ref}
        className={`${baseClass} resize-none ${error ? "border-red-500/60" : ""} ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
);
Textarea.displayName = "Textarea";
