import type { ReactNode } from "react";
import { ArrowLeft, Layers3 } from "lucide-react";
import { Link } from "react-router";
import { route } from "../../../components/routes/route";

type AuthCardProps = {
  title: string;
  description: string;
  children: ReactNode;
};

const AuthCard = ({ title, description, children }: AuthCardProps) => (
  <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080d1d] px-4 py-12 text-white">
    <div className="pointer-events-none absolute -left-32 -top-32 h-[450px] w-[450px] rounded-full bg-indigo-600/20 blur-[120px]" />
    <div className="pointer-events-none absolute -bottom-40 -right-32 h-[500px] w-[500px] rounded-full bg-violet-600/20 blur-[130px]" />

    <div className="relative z-10 w-full max-w-[430px]">
      <div className="mb-9 flex items-center justify-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500 shadow-lg shadow-indigo-500/25">
          <Layers3 size={24} aria-hidden="true" />
        </div>
        <span className="text-2xl font-bold tracking-wider">NEXUS</span>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/[0.045] p-7 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-10">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mt-3 text-sm text-slate-400">{description}</p>
        </div>

        {children}

        <Link
          to={route.loginPath}
          className="mt-8 flex items-center justify-center gap-2 text-sm font-medium text-indigo-400 transition hover:text-indigo-300"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to sign in
        </Link>
      </div>
    </div>
  </main>
);

export default AuthCard;
