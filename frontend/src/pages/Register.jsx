import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { AuthShell, Field } from "./Login.jsx";

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", company: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await register(form);
      toast.success("Account created.");
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Create your account" subtitle="Run the cost delta and model a tranche in minutes.">
      <form onSubmit={onSubmit} noValidate>
        <Field id="name" label="Your name" value={form.name} onChange={set("name")} autoComplete="name" />
        <Field id="company" label="Company" value={form.company} onChange={set("company")} autoComplete="organization" />
        <Field id="email" label="Work email" type="email" value={form.email} onChange={set("email")} autoComplete="email" />
        <Field id="password" label="Password" type="password" value={form.password} onChange={set("password")} autoComplete="new-password" />
        <p className="mono mt-1.5 text-xs" style={{ color: "var(--text-2)" }}>At least 8 characters.</p>
        {error && (
          <p className="mt-3 text-sm" style={{ color: "var(--error, #b91c1c)" }} role="alert">{error}</p>
        )}
        <button type="submit" disabled={busy} className="btn-primary mt-6 inline-flex w-full justify-center text-sm disabled:opacity-60">
          {busy ? <Icon icon="lucide:loader-2" className="h-4 w-4 animate-spin" /> : "Create account"}
        </button>
      </form>
      <p className="mt-6 text-sm" style={{ color: "var(--text-2)" }}>
        Already have an account? <Link to="/login" className="font-medium" style={{ color: "var(--brand)" }}>Sign in</Link>
      </p>
    </AuthShell>
  );
}