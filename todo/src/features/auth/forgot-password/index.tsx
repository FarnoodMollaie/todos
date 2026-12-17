import { useState, type FormEvent } from "react";
import { Loader2, Mail } from "lucide-react";
import AuthCard from "../components/AuthCard";
import { getAuthError } from "../utils/getAuthError";
import { useForgotPassword } from "./api/useForgotPassword";

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const { forgotPassword, isSending, isSuccess, data, error, reset } =
    useForgotPassword();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isSending) {
      forgotPassword({ email: email.trim() });
    }
  };

  return (
    <AuthCard
      title="Forgot password?"
      description="Enter your email and we'll send you a link to reset your password."
    >
      {isSuccess ? (
        <div role="status" className="space-y-5 text-center">
          <Mail
            size={32}
            className="mx-auto text-indigo-400"
            aria-hidden="true"
          />
          <p className="text-sm text-slate-300">
            {data?.data.message ??
              "If an account exists with this email, a password reset link will be sent."}
          </p>
          <p className="text-xs text-slate-400">
            Check your inbox and spam folder. The link expires in 15 minutes.
          </p>
          <button
            type="button"
            onClick={reset}
            className="text-sm font-medium text-indigo-400 transition hover:text-indigo-300"
          >
            Try another email
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5"
          aria-busy={isSending}
        >
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Email address
            </label>
            <div className="group relative">
              <Mail
                size={19}
                aria-hidden="true"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400"
              />
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                disabled={isSending}
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  reset();
                }}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/10 bg-white/5 py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 disabled:opacity-50"
              />
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-red-500/10 p-3 text-sm text-red-300"
            >
              {getAuthError(
                error,
                "Unable to send a reset link. Please try again.",
              )}
            </p>
          )}

          <button
            type="submit"
            disabled={isSending}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSending && (
              <Loader2 size={18} className="animate-spin" aria-hidden="true" />
            )}
            {isSending ? "Sending link..." : "Send reset link"}
          </button>
        </form>
      )}
    </AuthCard>
  );
};

export default ForgotPasswordPage;
