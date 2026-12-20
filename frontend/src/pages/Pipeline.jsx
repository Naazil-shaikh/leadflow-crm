import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { getCustomers, updateCustomer } from "../api/customers";
import { getErrorMessage } from "../api/client";
import PageHeader from "../components/ui/PageHeader";
import Spinner from "../components/ui/Spinner";
import ErrorState from "../components/ui/ErrorState";
import { LEAD_STATUSES, formatDate, titleCase } from "../utils/format";

export default function Pipeline() {
  const [columns, setColumns] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [draggingId, setDraggingId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    Promise.all(
      LEAD_STATUSES.map((status) => getCustomers({ status, limit: 100, page: 1 })),
    )
      .then((results) => {
        if (cancelled) return;
        const next = {};
        LEAD_STATUSES.forEach((status, index) => {
          next[status] = results[index].data.customers;
        });
        setColumns(next);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(getErrorMessage(err, "Failed to load pipeline"));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const moveLead = async (customer, nextStatus) => {
    if (customer.leadStatus === nextStatus) return;
    const previous = structuredClone(columns);
    setColumns((prev) => {
      const next = { ...prev };
      next[customer.leadStatus] = prev[customer.leadStatus].filter(
        (item) => item._id !== customer._id,
      );
      next[nextStatus] = [
        { ...customer, leadStatus: nextStatus },
        ...(prev[nextStatus] || []),
      ];
      return next;
    });
    try {
      await updateCustomer(customer._id, { leadStatus: nextStatus });
      toast.success(`Moved to ${nextStatus}`);
    } catch (err) {
      setColumns(previous);
      toast.error(getErrorMessage(err, "Failed to update lead status"));
    }
  };

  if (loading) return <Spinner label="Loading pipeline" />;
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

  return (
    <div className="flex min-h-0 flex-col">
      <PageHeader
        title="Lead pipeline"
        description="Drag a card onto another column, or choose a status, to update the lead."
      />
      <div className="flex gap-3 overflow-x-auto pb-4">
        {LEAD_STATUSES.map((status) => (
          <section
            key={status}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const payload = e.dataTransfer.getData("application/json");
              if (!payload) return;
              const customer = JSON.parse(payload);
              moveLead(customer, status);
              setDraggingId(null);
            }}
            className="w-[260px] shrink-0 rounded-xl border border-line bg-sage/30"
          >
            <header className="flex items-center justify-between border-b border-line px-3 py-2">
              <h2 className="text-sm font-medium">{titleCase(status)}</h2>
              <span className="text-xs text-muted">
                {columns[status]?.length || 0}
              </span>
            </header>
            <div className="min-h-[240px] space-y-2 p-2">
              {(columns[status] || []).map((customer) => (
                <article
                  key={customer._id}
                  draggable
                  onDragStart={(e) => {
                    setDraggingId(customer._id);
                    e.dataTransfer.setData(
                      "application/json",
                      JSON.stringify(customer),
                    );
                  }}
                  onDragEnd={() => setDraggingId(null)}
                  className={`rounded-lg border border-line bg-white p-4 shadow-sm cursor-grab ${draggingId === customer._id ? "opacity-50" : ""}`}
                >
                  <Link
                    to={`/customers/${customer._id}`}
                    className="text-sm font-medium hover:underline"
                  >
                    {customer.name}
                  </Link>
                  <p className="mt-1 truncate text-xs text-muted">
                    {customer.email || customer.phone || customer.instagramHandle || "No contact"}
                  </p>
                  {customer.followUpDate ? (
                    <p className="mt-2 text-[11px] text-muted">
                      Follow-up {formatDate(customer.followUpDate)}
                    </p>
                  ) : null}
                  <select
                    value={customer.leadStatus}
                    onChange={(e) => moveLead(customer, e.target.value)}
                    className="mt-2 w-full border border-line bg-white px-2 py-1 text-xs"
                  >
                    {LEAD_STATUSES.map((item) => (
                      <option key={item} value={item}>
                        {titleCase(item)}
                      </option>
                    ))}
                  </select>
                </article>
              ))}
              {!columns[status]?.length ? (
                <p className="px-1 py-8 text-center text-xs text-muted">
                  Empty
                </p>
              ) : null}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
