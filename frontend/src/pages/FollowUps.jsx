import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { getFollowUps, updateCustomer } from "../api/customers";
import { getErrorMessage } from "../api/client";
import PageHeader from "../components/ui/PageHeader";
import Spinner from "../components/ui/Spinner";
import ErrorState from "../components/ui/ErrorState";
import EmptyState from "../components/ui/EmptyState";
import Badge from "../components/ui/Badge";
import Field from "../components/ui/Field";
import { CalendarClock } from "lucide-react";
import { formatDateTime, isOverdue, titleCase, toDateInput } from "../utils/format";

export default function FollowUps() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [editingId, setEditingId] = useState("");
  const [dateValue, setDateValue] = useState("");

  useEffect(() => {
    let cancelled = false;

    getFollowUps()
      .then((res) => {
        if (cancelled) return;
        setCustomers(res.data.customers);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(getErrorMessage(err, "Failed to fetch follow-ups"));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const grouped = useMemo(() => {
    const overdue = [];
    const upcoming = [];
    for (const customer of customers) {
      if (isOverdue(customer.followUpDate)) overdue.push(customer);
      else upcoming.push(customer);
    }
    return { overdue, upcoming };
  }, [customers]);

  const reload = () => {
    setLoading(true);
    setError("");
    setReloadKey((k) => k + 1);
  };

  const saveDate = async (customerId) => {
    try {
      await updateCustomer(customerId, {
        followUpDate: dateValue ? new Date(dateValue).toISOString() : null,
      });
      toast.success("Follow-up updated");
      setEditingId("");
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to update follow-up"));
    }
  };

  const clearDate = async (customerId) => {
    try {
      await updateCustomer(customerId, { followUpDate: null });
      toast.success("Follow-up cleared");
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to clear follow-up"));
    }
  };

  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const renderList = (items, empty) =>
    items.length === 0 ? (
      <p className="px-4 py-8 text-sm text-muted">{empty}</p>
    ) : (
      <ul className="divide-y divide-line">
        {items.map((customer) => (
          <li key={customer._id} className="px-4 py-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <Link
                  to={`/customers/${customer._id}`}
                  className="text-sm font-medium hover:underline"
                >
                  {customer.name}
                </Link>
                <p className="mt-1 text-xs text-muted">
                  {customer.email || customer.phone || customer.instagramHandle || "No contact"}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Badge tone={customer.leadStatus}>
                    {titleCase(customer.leadStatus)}
                  </Badge>
                  <span className="text-xs text-muted">
                    {formatDateTime(customer.followUpDate)}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(customer._id);
                    setDateValue(toDateInput(customer.followUpDate));
                  }}
                  className="border border-line px-3 py-1.5 text-xs"
                >
                  Reschedule
                </button>
                <button
                  type="button"
                  onClick={() => clearDate(customer._id)}
                  className="border border-line px-3 py-1.5 text-xs"
                >
                  Clear
                </button>
              </div>
            </div>
            {editingId === customer._id ? (
              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <Field
                    label="New date"
                    type="datetime-local"
                    value={dateValue}
                    onChange={(e) => setDateValue(e.target.value)}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => saveDate(customer._id)}
                  className="bg-emerald px-3 py-2 text-sm text-white"
                >
                  Save
                </button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    );

  return (
    <div>
      <PageHeader
        title="Follow-ups"
        description="Pending and overdue follow-ups for open leads. Won and lost customers are excluded."
      />

      {customers.length === 0 ? (
        <div className="border border-line bg-white">
          <EmptyState
            icon={CalendarClock}
            title="No follow-ups scheduled"
            description="Set a follow-up date on a customer record to see it here."
          />
        </div>
      ) : (
        <div className="space-y-4">
          <section className="border border-line bg-white">
            <header className="border-b border-line px-4 py-3">
              <h2 className="text-sm font-medium">
                Overdue ({grouped.overdue.length})
              </h2>
            </header>
            {renderList(grouped.overdue, "No overdue follow-ups.")}
          </section>
          <section className="border border-line bg-white">
            <header className="border-b border-line px-4 py-3">
              <h2 className="text-sm font-medium">
                Upcoming ({grouped.upcoming.length})
              </h2>
            </header>
            {renderList(grouped.upcoming, "No upcoming follow-ups.")}
          </section>
        </div>
      )}
    </div>
  );
}
