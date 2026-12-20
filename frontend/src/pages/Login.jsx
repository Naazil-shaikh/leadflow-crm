import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../hooks/useAuth";
import Field from "../components/ui/Field";
import { getErrorMessage } from "../api/client";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      toast.error("Email and password are required");
      return;
    }

    setSubmitting(true);
    try {
      await login({
        email: form.email.trim(),
        password: form.password,
      });
      toast.success("Signed in");
      const to = location.state?.from?.pathname || "/";
      navigate(to, { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to sign in"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-svh items-center justify-center bg-offwhite px-4">
      <div className="w-full max-w-[400px] border border-line bg-white p-8">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
          LeadFlow
        </p>
        <h1 className="mt-2 text-2xl font-medium tracking-tight">Sign in</h1>
        <p className="mt-1 text-sm text-muted">
          Access your CRM workspace.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <Field
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={onChange}
            required
          />
          <Field
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={onChange}
            required
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-emerald px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-soft disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-sm text-muted">
          No account?{" "}
          <Link to="/register" className="text-emerald underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
