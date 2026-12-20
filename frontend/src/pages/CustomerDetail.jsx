import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { addCustomerNote, getCustomerById, updateCustomer } from "../api/customers";
import { getErrorMessage } from "../api/client";
import PageHeader from "../components/ui/PageHeader";
import Field from "../components/ui/Field";
import Spinner from "../components/ui/Spinner";
import ErrorState from "../components/ui/ErrorState";
import Badge from "../components/ui/Badge";
import {
  LEAD_STATUSES,
  formatDateTime,
  titleCase,
  toDateInput,
} from "../utils/format";

export default function CustomerDetail() {
  const { customerId } = useParams();
  const [customer, setCustomer] = useState(null);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState("");

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getCustomerById(customerId)
      .then((res) => {
        if (cancelled) return;
        const next = res.data.customer;
        setCustomer(next);
        setForm({
          name: next.name || "",
          email: next.email || "",
          phone: next.phone || "",
          instagramHandle: next.instagramHandle || "",
          leadStatus: next.leadStatus || "new",
          followUpDate: toDateInput(next.followUpDate),
          tags: (next.tags || []).join(", "),
        });
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(getErrorMessage(err, "Failed to fetch customer"));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [customerId, reloadKey]);

  const onChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const onSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Name is required");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim() || undefined,
        phone: form.phone.trim() || undefined,
        instagramHandle: form.instagramHandle.trim() || undefined,
        leadStatus: form.leadStatus,
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        followUpDate: form.followUpDate
          ? new Date(form.followUpDate).toISOString()
          : null,
      };
      const res = await updateCustomer(customerId, payload);
      setCustomer(res.data.customer);
      toast.success("Customer updated successfully");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update customer"));
    } finally {
      setSaving(false);
    }
  };

  const onNote = async (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    try {
      const res = await addCustomerNote(customerId, note.trim());
      setCustomer(res.data.customer);
      setNote("");
      toast.success("Note added successfully");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to add note"));
    }
  };

  if (loading) return <Spinner />;
  if (error)
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          setLoading(true);
          setError("");
          setReloadKey((k) => k + 1);
        }}
      />
    );
  if (!customer || !form) return null;

  return (
    <div>
      <PageHeader
        title={customer.name}
        description="Edit contact details, pipeline status, follow-up date and notes."
        actions={
          <Link to="/customers" className="border border-line px-3 py-2 text-sm">
            Back to customers
          </Link>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <form onSubmit={onSave} className="space-y-4 border border-line bg-white p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" name="name" value={form.name} onChange={onChange} required />
            <Field
              label="Lead status"
              name="leadStatus"
              as="select"
              value={form.leadStatus}
              onChange={onChange}
              options={LEAD_STATUSES.map((status) => ({
                value: status,
                label: titleCase(status),
              }))}
            />
            <Field
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
            />
            <Field label="Phone" name="phone" value={form.phone} onChange={onChange} />
            <Field
              label="Instagram handle"
              name="instagramHandle"
              value={form.instagramHandle}
              onChange={onChange}
            />
            <Field
              label="Follow-up date"
              name="followUpDate"
              type="datetime-local"
              value={form.followUpDate}
              onChange={onChange}
            />
          </div>
          <Field
            label="Tags"
            name="tags"
            value={form.tags}
            onChange={onChange}
            hint="Comma-separated values"
          />
          <button
            type="submit"
            disabled={saving}
            className="bg-emerald px-4 py-2 text-sm text-white disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </form>

        <aside className="border border-line bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium">Notes</h2>
            <Badge tone={customer.leadStatus}>{customer.leadStatus}</Badge>
          </div>
          <form onSubmit={onNote} className="mt-4 space-y-2">
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={2000}
              rows={4}
              className="w-full border border-line px-3 py-2 text-sm"
              placeholder="1–2000 characters"
              required
            />
            <button type="submit" className="w-full border border-emerald px-3 py-2 text-sm text-emerald">
              Add note
            </button>
          </form>
          <ul className="mt-4 max-h-[420px] space-y-3 overflow-y-auto">
            {(customer.notes || [])
              .slice()
              .reverse()
              .map((item) => (
                <li key={item._id || item.createdAt} className="border-t border-line pt-3 text-sm">
                  <p>{item.content}</p>
                  <p className="mt-1 text-[11px] text-muted">
                    {formatDateTime(item.createdAt)}
                  </p>
                </li>
              ))}
            {!customer.notes?.length ? (
              <p className="text-sm text-muted">No notes yet.</p>
            ) : null}
          </ul>
        </aside>
      </div>
    </div>
  );
}
