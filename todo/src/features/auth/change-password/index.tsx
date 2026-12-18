import { useState, type FormEvent } from "react";
import { CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import PasswordInput from "../components/PasswordInput";
import { getAuthError } from "../utils/getAuthError";
import { useChangePassword } from "./api/useChangePassword";

const ChangePasswordPage = () => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [validationError, setValidationError] = useState("");
  const { changePassword, isChanging, isSuccess, data, error, reset } =
    useChangePassword();

  const clearFeedback = () => {
    setValidationError("");
    reset();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isChanging) return;

    if (!currentPassword) {
      setValidationError("Enter your current password.");
      return;
    }
    if (newPassword.length < 8) {
      setValidationError(
        "Your new password must contain at least 8 characters.",
      );
      return;
    }
    if (new TextEncoder().encode(newPassword).length > 72) {
      setValidationError(
        "Your new password is too long. Choose a shorter password.",
      );
      return;
    }
    if (currentPassword === newPassword) {
      setValidationError(
        "Choose a password different from your current password.",
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setValidationError("The new passwords do not match.");
      return;
    }

    setValidationError("");
    changePassword(
      { currentPassword, newPassword },
      {
        onSuccess: () => {
          setCurrentPassword("");
          setNewPassword("");
          setConfirmPassword("");
        },
      },
    );
  };

  const errorMessage =
    validationError ||
    (error
      ? getAuthError(error, "Unable to change your password. Please try again.")
      : "");

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-9">
        <p className="mb-2 text-sm font-medium text-indigo-600">
          Account settings
        </p>
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          Change password
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Update your password to keep your account secure.
        </p>
      </header>

      <section
        aria-labelledby="password-form-title"
        className="max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="mb-7 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <KeyRound size={22} aria-hidden="true" />
          </div>
          <div>
            <h2 id="password-form-title" className="font-semibold">
              Your password
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Enter your current password to make this change.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
          aria-busy={isChanging}
        >
          <PasswordInput
            id="current-password"
            label="Current password"
            appearance="light"
            autoComplete="current-password"
            minLength={1}
            value={currentPassword}
            disabled={isChanging}
            onChange={(value) => {
              setCurrentPassword(value);
              clearFeedback();
            }}
          />
          <PasswordInput
            id="new-password"
            label="New password"
            appearance="light"
            value={newPassword}
            disabled={isChanging}
            onChange={(value) => {
              setNewPassword(value);
              clearFeedback();
            }}
          />
          <p className="text-xs text-slate-500">
            Use at least 8 characters and a password different from your current
            one.
          </p>
          <PasswordInput
            id="confirm-password"
            label="Confirm new password"
            appearance="light"
            value={confirmPassword}
            disabled={isChanging}
            onChange={(value) => {
              setConfirmPassword(value);
              clearFeedback();
            }}
          />

          {errorMessage && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
            >
              {errorMessage}
            </p>
          )}

          {isSuccess && (
            <div
              role="status"
              className="flex gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700"
            >
              <CheckCircle2
                size={19}
                className="mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="font-medium">
                  {data?.data.message ?? "Password changed successfully."}
                </p>
                <p className="mt-1">
                  You're still signed in with your updated password.
                </p>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isChanging}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {isChanging && (
              <Loader2 size={18} className="animate-spin" aria-hidden="true" />
            )}
            {isChanging ? "Changing password..." : "Change password"}
          </button>
        </form>
      </section>
    </div>
  );
};

export default ChangePasswordPage;
