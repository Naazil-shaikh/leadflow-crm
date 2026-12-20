import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../hooks/useAuth";
import Field from "../components/ui/Field";
import { getErrorMessage } from "../api/client";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    businessName: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.password || !form.businessName.trim()) {
      toast.error("All fields are required");
      return;
    }
    if (form.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        businessName: form.businessName.trim(),
      });
      toast.success("Workspace created");
      navigate("/", { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to register"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-svh items-center justify-center bg-offwhite px-4 py-10">
      <div className="w-full max-w-[400px] border border-line bg-white p-8">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
          LeadFlow
        </p>
        <h1 className="mt-2 text-2xl font-medium tracking-tight">
          Create account
        </h1>
        <p className="mt-1 text-sm text-muted">
          Set up your business workspace.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <Field label="Name" name="name" value={form.name} onChange={onChange} required />
          <Field
            label="Business name"
            name="businessName"
            value={form.businessName}
            onChange={onChange}
            required
          />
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
            hint="At least 8 characters"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-emerald px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-soft disabled:opacity-60"
          >
            {submitting ? "Creating..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-sm text-muted">
          Already registered?{" "}
          <Link to="/login" className="text-emerald underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
