import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCustomers } from "../api/customers";
import { getErrorMessage } from "../api/client";
import PageHeader from "../components/ui/PageHeader";
import Spinner from "../components/ui/Spinner";
import ErrorState from "../components/ui/ErrorState";
import EmptyState from "../components/ui/EmptyState";
import Badge from "../components/ui/Badge";
import { LEAD_STATUSES, formatDate, titleCase } from "../utils/format";
import { Users } from "lucide-react";

export default function Customers() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState({ customers: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timeout = setTimeout(() => {
      setQuery(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    const params = { page, limit: 20 };
    if (query.trim()) params.search = query.trim();
    if (status) params.status = status;

    setLoading(true);
    getCustomers(params)
      .then((res) => {
        if (cancelled) return;
        setData({
          customers: res.data.customers,
          pagination: res.data.pagination,
        });
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(getErrorMessage(err, "Failed to fetch customers"));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [query, status, page, reloadKey]);

  return (
    <div>
      <PageHeader
        title="Customers"
        description="Search, filter and open a customer record to edit details and notes."
      />

      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email or phone"
          className="flex-1 border border-line bg-white px-3 py-2 text-sm outline-none focus:border-emerald"
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="border border-line bg-white px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          {LEAD_STATUSES.map((item) => (
            <option key={item} value={item}>
              {titleCase(item)}
            </option>
          ))}
        </select>
      </div>

      <div className="border border-line bg-white">
        {loading && data.customers.length === 0 ? (
          <Spinner />
        ) : error ? (
          <ErrorState
            message={error}
            onRetry={() => {
              setError("");
              setReloadKey((k) => k + 1);
            }}
          />
        ) : data.customers.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No customers"
            description="Customers are created when a website enquiry or simulated channel message is received."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-line bg-offwhite text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Contact</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Follow-up</th>
                  <th className="px-4 py-3 font-medium">Updated</th>
                </tr>
              </thead>
              <tbody>
                {data.customers.map((customer) => (
                  <tr key={customer._id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3">
                      <Link
                        to={`/customers/${customer._id}`}
                        className="font-medium hover:underline"
                      >
                        {customer.name}
                      </Link>
                      {customer.tags?.length ? (
                        <p className="text-xs text-muted">{customer.tags.join(", ")}</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      <p>{customer.email || "—"}</p>
                      <p>{customer.phone || customer.instagramHandle || "—"}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={customer.leadStatus}>{customer.leadStatus}</Badge>
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {formatDate(customer.followUpDate)}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {formatDate(customer.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {data.pagination && data.pagination.totalPages > 1 ? (
        <div className="mt-4 flex items-center justify-between text-sm">
          <p className="text-muted">
            Page {data.pagination.page} of {data.pagination.totalPages} ·{" "}
            {data.pagination.total} customers
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="border border-line px-3 py-1.5 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= data.pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="border border-line px-3 py-1.5 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
