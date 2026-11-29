"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

interface PasswordInputProps {
  id: string;
  name: string;
  autoComplete: string;
  required?: boolean;
  hasError?: boolean;
  describedBy?: string;
}

export function PasswordInput({
  id,
  name,
  autoComplete,
  required = true,
  hasError = false,
  describedBy,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative flex items-center">
      <input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        required={required}
        aria-invalid={hasError}
        aria-describedby={describedBy}
        className="carey-control w-full min-h-[44px] pl-3.5 pr-12 py-2.5 text-[16px]"
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="absolute right-0.5 inline-flex items-center justify-center w-11 h-11 rounded-[6px] text-mist hover:text-ink hover:bg-kora cursor-pointer"
      >
        {visible ? (
          <EyeOff className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
        ) : (
          <Eye className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
