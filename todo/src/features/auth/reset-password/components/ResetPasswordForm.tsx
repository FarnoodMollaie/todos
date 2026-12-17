import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Link } from "react-router";
import { route } from "../../../../components/routes/route";
import PasswordInput from "../../components/PasswordInput";
import { getAuthError } from "../../utils/getAuthError";
import { useResetPassword } from "../api/useResetPassword";

const ResetPasswordForm = ({ token }: { token: string }) => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [validationError, setValidationError] = useState("");
  const { resetPassword, isResetting, isSuccess, data, error, reset } =
    useResetPassword();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isResetting) return;

    if (password.length < 8) {
      setValidationError("Password must contain at least 8 characters.");
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setValidationError(
        "Password is too long. Please choose a shorter password.",
      );
      return;
    }

    if (password !== confirmPassword) {
      setValidationError("Passwords do not match.");
      return;
    }

    setValidationError("");
    resetPassword(
      { token, password },
      {
        onSuccess: () => {
          setPassword("");
          setConfirmPassword("");
        },
      },
    );
  };

  if (isSuccess) {
    return (
      <div role="status" className="space-y-4 text-center">
        <CheckCircle2
          size={36}
          className="mx-auto text-emerald-400"
          aria-hidden="true"
        />
        <p className="text-sm text-emerald-300">
          {data?.data.message ?? "Password reset successfully."}
        </p>
        <p className="text-sm text-slate-400">
          You can now sign in with your new password.
        </p>
      </div>
    );
  }

  const errorMessage =
    validationError ||
    (error
      ? getAuthError(error, "Unable to reset your password. Please try again.")
      : "");

  return (
    <form onSubmit={handleSubmit} className="space-y-5" aria-busy={isResetting}>
      <PasswordInput
        id="new-password"
        label="New password"
        value={password}
        disabled={isResetting}
        onChange={(value) => {
          setPassword(value);
          setValidationError("");
          reset();
        }}
      />
      <p className="text-xs text-slate-400">Use at least 8 characters.</p>
      <PasswordInput
        id="confirm-password"
        label="Confirm password"
        value={confirmPassword}
        disabled={isResetting}
        onChange={(value) => {
          setConfirmPassword(value);
          setValidationError("");
          reset();
        }}
      />

      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl bg-red-500/10 p-3 text-sm text-red-300"
        >
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isResetting}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isResetting && (
          <Loader2 size={18} className="animate-spin" aria-hidden="true" />
        )}
        {isResetting ? "Resetting password..." : "Reset password"}
      </button>

      <Link
        to={route.forgotPasswordPath}
        className="block text-center text-sm font-medium text-indigo-400 transition hover:text-indigo-300"
      >
        Link expired? Request a new one
      </Link>
    </form>
  );
};

export default ResetPasswordForm;
