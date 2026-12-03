
import { useState, type FormEvent } from "react";
import {
  AudioLines,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { getErrorMessage } from "@/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Cta69 } from "@/components/ui/cta69";

export default function AuthPage() {
  const { login, register } = useAuth();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(name, email, password);
      }

      navigate("/");
    } catch (err) {
      setError(getErrorMessage(err, "Authentication failed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen overflow-hidden bg-background px-5 py-8 text-foreground">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-12 lg:grid-cols-[1fr_.9fr]">

        {/* Left promotional panel */}
        <div className="hidden lg:block">
          <div className="mb-12 flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-violet text-black">
              <AudioLines />
            </div>
            <span className="font-display text-3xl font-bold tracking-[-.08em]">
              ryu.
            </span>
          </div>

          <Cta69
            badge={{ label: "Think clearly. Move forward." }}
            heading="Every meeting has a next move."
            labels={{
              marqueePhrase: "Make it matter",
              note: "Turn conversations into decisions, commitments and searchable knowledge.",
              footnote: "A quieter, clearer way to work.",
            }}
          />
        </div>

        {/* Authentication panel */}
        <div className="mx-auto w-full max-w-md">

          <div className="mb-9 flex items-center gap-3 lg:hidden">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet text-black">
              <AudioLines />
            </div>
            <span className="font-display text-2xl font-bold">ryu.</span>
          </div>

          <div className="mb-8">
            <p className="text-[10px] font-bold uppercase tracking-[.24em] text-violet">
              {mode === "login" ? "YOUR WORKSPACE AWAITS" : "START WITH A CLEARER VIEW"}
            </p>

            <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-.06em]">
              {mode === "login" ? "Welcome back." : "Create your account."}
            </h1>

            <p className="mt-3 text-sm text-slate-500">
              {mode === "login"
                ? "Sign in to access your private meeting workspace."
                : "Your meetings and notes stay linked to your own account."}
            </p>
          </div>

          <form onSubmit={submit} className="space-y-4">

            {mode === "register" && (
              <label className="block">
                <span className="mb-2 block text-xs font-semibold text-slate-400">
                  Full name
                </span>
                <div className="relative">
                  <UserRound className="absolute left-3.5 top-3.5 text-slate-600" size={17} />
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-10"
                    placeholder="Your name"
                    minLength={2}
                    required
                  />
                </div>
              </label>
            )}

            <label className="block">
              <span className="mb-2 block text-xs font-semibold text-slate-400">
                Email address
              </span>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 text-slate-600" size={17} />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-semibold text-slate-400">
                Password
              </span>
              <div className="relative">
                <LockKeyhole className="absolute left-3.5 top-3.5 text-slate-600" size={17} />
                <Input
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-11"
                  placeholder="At least 8 characters"
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  className="absolute right-3 top-3 text-slate-600"
                >
                  {show ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-xs text-rose-200"
              >
                {error}
              </div>
            )}

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={busy}
            >
              {busy
                ? "Please wait…"
                : mode === "login"
                  ? "Sign in to RYU"
                  : "Create private workspace"}
              <ArrowRight size={16} />
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            {mode === "login" ? "New to RYU?" : "Already have an account?"}
            {" "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setError("");
              }}
              className="font-bold text-violet hover:text-violet/80"
            >
              {mode === "login" ? "Create an account" : "Sign in"}
            </button>
          </p>

          <p className="mt-8 text-center text-[10px] leading-5 text-slate-700">
            Each account has its own private meeting history.
            Authentication is verified by your RYU backend.
          </p>
        </div>
      </div>
    </div>
  );
}
