import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email, password);
      toast.success("Signed in.");
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Sign in" subtitle="Open your contract overview and cost-delta tools.">
      <form onSubmit={onSubmit} noValidate>
        <Field id="email" label="Work email" type="email" value={email} onChange={setEmail} autoComplete="email" />
        <Field id="password" label="Password" type="password" value={password} onChange={setPassword} autoComplete="current-password" />
        {error && (
          <p className="mt-3 text-sm" style={{ color: "var(--error, #b91c1c)" }} role="alert">{error}</p>
        )}
        <button type="submit" disabled={busy} className="btn-primary mt-6 inline-flex w-full justify-center text-sm disabled:opacity-60">
          {busy ? <Icon icon="lucide:loader-2" className="h-4 w-4 animate-spin" /> : "Sign in"}
        </button>
      </form>
      <p className="mt-6 text-sm" style={{ color: "var(--text-2)" }}>
        New to ClearLoop? <Link to="/register" className="font-medium" style={{ color: "var(--brand)" }}>Create an account</Link>
      </p>
    </AuthShell>
  );
}

export function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid min-h-[100dvh] lg:grid-cols-2" style={{ background: "var(--surface)" }}>
      <div className="flex flex-col justify-center px-4 py-12 md:px-8 lg:px-16">
        <div className="mx-auto w-full max-w-sm">
          <Link to="/" className="mono mb-10 inline-flex items-center gap-2 text-sm" style={{ color: "var(--brand)" }}>
            <Icon icon="lucide:arrow-left" className="h-4 w-4" /> ClearLoop
          </Link>
          <h1 className="font-[Fraunces] text-3xl font-semibold tracking-tight" style={{ color: "var(--text-1)" }}>{title}</h1>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
      <div className="hidden flex-col justify-between p-12 lg:flex" style={{ background: "var(--text-1)" }}>
        <p className="mono text-[11px] uppercase tracking-[0.24em]" style={{ color: "rgba(255,255,255,0.6)" }}>
          Annual supply contract · 50K–500K lb
        </p>
        <div>
          <p className="font-[Fraunces] text-3xl font-semibold leading-tight tracking-tight" style={{ color: "white" }}>
            Certified PCR. Fixed price. 40% below spot.
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.65)" }}>
            The cost delta is the headline. We made it signable.
          </p>
        </div>
        <p className="mono text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>© {new Date().getFullYear()} ClearLoop</p>
      </div>
    </div>
  );
}

export function Field({ id, label, type = "text", value, onChange, autoComplete, ...rest }) {
  return (
    <div className="mt-4">
      <label htmlFor={id} className="block text-sm font-medium" style={{ color: "var(--text-1)" }}>{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        className="input mt-1.5 w-full"
        {...rest}
      />
    </div>
  );
}