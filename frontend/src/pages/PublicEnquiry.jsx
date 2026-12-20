import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { getPublicBusiness, submitWebsiteEnquiry } from "../api/integrations";
import { getErrorMessage } from "../api/client";
import Field from "../components/ui/Field";
import Spinner from "../components/ui/Spinner";
import ErrorState from "../components/ui/ErrorState";

export default function PublicEnquiry() {
  const { publicId } = useParams();
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", content: "" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getPublicBusiness(publicId)
      .then((res) => {
        if (cancelled) return;
        setBusiness(res.data.business);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(getErrorMessage(err, "Business not found"));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [publicId, reloadKey]);

  const onChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.content.trim()) {
      toast.error("Name, email and message are required");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      toast.error("Enter a valid email address");
      return;
    }
    setSubmitting(true);
    try {
      const res = await submitWebsiteEnquiry(publicId, {
        name: form.name.trim(),
        email: form.email.trim(),
        content: form.content.trim(),
      });
      setSubmitted(true);
      toast.success(res.data.message);
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to submit enquiry"));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-svh bg-offwhite">
        <Spinner label="Loading business" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-svh bg-offwhite">
        <ErrorState
          message={error}
          onRetry={() => {
            setLoading(true);
            setError("");
            setReloadKey((k) => k + 1);
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-svh bg-offwhite px-4 py-12">
      <div className="mx-auto w-full max-w-[480px] border border-line bg-white p-8">
        <p className="text-xs uppercase tracking-[0.16em] text-muted">
          Website enquiry
        </p>
        <h1 className="mt-2 text-2xl font-medium tracking-tight">
          {business?.businessName}
        </h1>
        <p className="mt-1 text-sm text-muted">
          Send a message. The team will receive it in LeadFlow.
        </p>

        {submitted ? (
          <p className="mt-8 border border-sage bg-offwhite p-4 text-sm">
            Your enquiry has been submitted successfully. You can close this page.
          </p>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <Field
              label="Name"
              name="name"
              value={form.name}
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
              label="Message"
              name="content"
              as="textarea"
              value={form.content}
              onChange={onChange}
              maxLength={5000}
              required
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-emerald px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit enquiry"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
