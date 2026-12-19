import { useEffect } from "react";
import { useNavigate } from "react-router";

type LoggingInPageProps = {
  destination: string;
};

export default function LoggingInPage({
  destination,
}: LoggingInPageProps) {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      navigate(destination, { replace: true });
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [destination, navigate]);

  return (
    <main className="login-loading-page flex min-h-screen flex-col items-center justify-center px-6">
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center text-center"
      >
        <div className="relative grid size-24 place-items-center">
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-4 border-[#c4b5fd] border-t-[#4f46e5] motion-safe:animate-spin"
          />

          <div className="grid size-14 place-items-center rounded-2xl bg-[#4f46e5] text-2xl font-bold text-white shadow-lg shadow-[#4f46e5]/25">
            A
          </div>
        </div>

        <h1 className="login-loading-title mt-8 text-3xl font-bold tracking-tight text-[#211b38]">
          Logging in…
        </h1>

        <p className="login-loading-text mt-3 text-sm text-[#625b75]">
          Preparing your AssignSpace dashboard.
        </p>
      </div>
    </main>
  );
}