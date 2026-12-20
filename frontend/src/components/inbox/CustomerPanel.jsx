import { useState } from "react";
import toast from "react-hot-toast";
import { addCustomerNote, updateCustomer } from "../../api/customers";
import { getErrorMessage } from "../../api/client";
import Badge from "../ui/Badge";
import Field from "../ui/Field";
import {
  LEAD_STATUSES,
  formatDateTime,
  isOverdue,
  titleCase,
  toDateInput,
} from "../../utils/format";

export default function CustomerPanel({ customer, onUpdated }) {
  const [form, setForm] = useState({
    name: customer.name || "",
    email: customer.email || "",
    phone: customer.phone || "",
    instagramHandle: customer.instagramHandle || "",
    leadStatus: customer.leadStatus || "new",
    followUpDate: toDateInput(customer.followUpDate),
    tags: (customer.tags || []).join(", "),
  });
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [addingNote, setAddingNote] = useState(false);

  const onChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const save = async (e) => {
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
      const res = await updateCustomer(customer._id, payload);
      onUpdated?.(res.data.customer);
      toast.success("Customer updated");
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to update customer"));
    } finally {
      setSaving(false);
    }
  };

  const addNote = async (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    setAddingNote(true);
    try {
      const res = await addCustomerNote(customer._id, note.trim());
      onUpdated?.(res.data.customer);
      setNote("");
      toast.success("Note added");
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to add note"));
    } finally {
      setAddingNote(false);
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-sm font-medium">Customer</h2>
      {customer.followUpDate &&
      isOverdue(customer.followUpDate) &&
      !["won", "lost"].includes(customer.leadStatus) ? (
        <div className="mt-2">
          <Badge tone="overdue">Overdue follow-up</Badge>
        </div>
      ) : null}
      <form onSubmit={save} className="mt-4 space-y-3">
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
        />
        <Field
          label="Phone"
          name="phone"
          value={form.phone}
          onChange={onChange}
        />
        <Field
          label="Instagram"
          name="instagramHandle"
          value={form.instagramHandle}
          onChange={onChange}
        />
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
          label="Follow-up"
          name="followUpDate"
          type="datetime-local"
          value={form.followUpDate}
          onChange={onChange}
        />
        <Field
          label="Tags"
          name="tags"
          value={form.tags}
          onChange={onChange}
          hint="Comma-separated"
        />
        <button
          type="submit"
          disabled={saving}
          className="w-full border border-emerald bg-white px-3 py-2 text-sm text-emerald hover:bg-sage disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save customer"}
        </button>
      </form>

      <div className="mt-6 border-t border-line pt-4">
        <h3 className="text-xs font-medium uppercase tracking-wide text-muted">
          Notes
        </h3>
        <form onSubmit={addNote} className="mt-3 space-y-2">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={2000}
            rows={3}
            className="w-full border border-line px-3 py-2 text-sm outline-none focus:border-emerald"
            placeholder="1–2000 characters"
          />
          <button
            type="submit"
            disabled={addingNote || !note.trim()}
            className="w-full bg-emerald px-3 py-2 text-sm text-white disabled:opacity-60"
          >
            {addingNote ? "Adding..." : "Add note"}
          </button>
        </form>
        <ul className="mt-4 space-y-3">
          {(customer.notes || [])
            .slice()
            .reverse()
            .map((item) => (
              <li key={item._id || item.createdAt} className="text-sm">
                <p>{item.content}</p>
                <p className="text-[11px] text-muted">
                  {formatDateTime(item.createdAt)}
                </p>
              </li>
            ))}
          {!customer.notes?.length ? (
            <p className="text-sm text-muted">No notes yet.</p>
          ) : null}
        </ul>
      </div>
    </div>
  );
}
