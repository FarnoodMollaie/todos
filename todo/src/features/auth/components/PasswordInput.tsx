import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

type PasswordInputProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  appearance?: "dark" | "light";
  autoComplete?: "current-password" | "new-password";
  minLength?: number;
};

const PasswordInput = ({
  id,
  label,
  value,
  onChange,
  disabled,
  appearance = "dark",
  autoComplete = "new-password",
  minLength = 8,
}: PasswordInputProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const isLight = appearance === "light";

  return (
    <div>
      <label
        htmlFor={id}
        className={`mb-2 block text-sm font-medium ${isLight ? "text-slate-700" : "text-slate-300"}`}
      >
        {label}
      </label>
      <div className="group relative">
        <Lock
          size={19}
          aria-hidden="true"
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400"
        />
        <input
          id={id}
          name={id}
          type={showPassword ? "text" : "password"}
          autoComplete={autoComplete}
          required
          minLength={minLength}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          placeholder={label}
          className={`w-full rounded-xl border py-3.5 pl-12 pr-12 text-sm outline-none transition placeholder:text-slate-500 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 disabled:opacity-50 ${isLight ? "border-slate-200 bg-white text-slate-900" : "border-white/10 bg-white/5 text-white"}`}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          disabled={disabled}
          aria-label={`${showPassword ? "Hide" : "Show"} ${label.toLowerCase()}`}
          aria-pressed={showPassword}
          className={`absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition disabled:opacity-50 ${isLight ? "hover:text-indigo-600" : "hover:text-white"}`}
        >
          {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
    </div>
  );
};

export default PasswordInput;
