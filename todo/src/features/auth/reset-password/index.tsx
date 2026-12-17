import { Link, useSearchParams } from "react-router";
import { route } from "../../../components/routes/route";
import AuthCard from "../components/AuthCard";
import ResetPasswordForm from "./components/ResetPasswordForm";

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const isValidToken = /^[a-f0-9]{64}$/.test(token);

  return (
    <AuthCard
      title="Reset password"
      description="Choose a new password to get back into your account."
    >
      {isValidToken ? (
        <ResetPasswordForm key={token} token={token} />
      ) : (
        <div className="space-y-5 text-center">
          <p
            role="alert"
            className="rounded-xl bg-red-500/10 p-3 text-sm text-red-300"
          >
            This reset link is missing or invalid. Please request a new one.
          </p>
          <Link
            to={route.forgotPasswordPath}
            className="text-sm font-medium text-indigo-400 transition hover:text-indigo-300"
          >
            Request a new reset link
          </Link>
        </div>
      )}
    </AuthCard>
  );
};

export default ResetPasswordPage;
