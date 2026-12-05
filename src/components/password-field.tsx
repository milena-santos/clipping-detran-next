"use client";

import { useState } from "react";
import { IconEye, IconEyeOff } from "@/components/icons";

type PasswordFieldProps = {
  label: string;
  name: string;
  autoComplete: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
};

export function PasswordField({
  label,
  name,
  autoComplete,
  value,
  onChange,
  required = false,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="flex flex-col gap-1 text-sm text-text">
      {label}
      <span className="relative block">
        <input
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full rounded-[var(--radius)] border border-border bg-surface px-3 py-2 pr-10 text-text outline-none focus:border-accent"
          required={required}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
          title={visible ? "Ocultar senha" : "Mostrar senha"}
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-text-muted hover:text-text"
        >
          {visible ? <IconEyeOff /> : <IconEye />}
        </button>
      </span>
    </label>
  );
}
