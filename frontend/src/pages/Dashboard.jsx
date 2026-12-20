import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, Inbox, CalendarClock, TrendingUp, MessageSquare, Mail, CheckCircle2, MessagesSquare } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  PieChart,
  Pie,
} from "recharts";
import { getDashboardStats } from "../api/dashboard";
import { getErrorMessage } from "../api/client";
import PageHeader from "../components/ui/PageHeader";
import Spinner from "../components/ui/Spinner";
import ErrorState from "../components/ui/ErrorState";
import Badge from "../components/ui/Badge";
import {
  customerName,
  formatDate,
  formatDateTime,
  titleCase,
} from "../utils/format";

const pieColors = ["#153B34", "#3d6b5e", "#7fa394"];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getDashboardStats()
      .then((res) => {
        if (cancelled) return;
        setData(res.data.data);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(getErrorMessage(err, "Failed to fetch dashboard statistics"));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  if (loading) return <Spinner label="Loading analytics" />;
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
  if (!data) return null;

  const { overview, leadPipeline, channelDistribution, upcomingFollowUps, recentConversations } =
    data;

  const pipelineChart = Object.entries(leadPipeline).map(([name, count]) => ({
    name: titleCase(name),
    count,
  }));

  const channelChart = Object.entries(channelDistribution).map(
    ([name, value]) => ({
      name: titleCase(name),
      value,
    }),
  );

  const stats = [
    { label: "Customers", value: overview.totalCustomers },
    { label: "Conversations", value: overview.totalConversations },
    { label: "Open conversations", value: overview.openConversations },
    { label: "Resolved", value: overview.resolvedConversations },
    { label: "Unread messages", value: overview.unreadMessages },
    { label: "Overdue follow-ups", value: overview.overdueFollowUps },
    { label: "Conversion rate", value: `${overview.conversionRate}%` },
    { label: "Total messages", value: overview.totalMessages },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Live pipeline, conversation and follow-up analytics."
      />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = [Users, MessagesSquare, Inbox, CheckCircle2, Mail, CalendarClock, TrendingUp, MessageSquare][index];
          return (
            <div key={stat.label} className="lf-card flex min-w-0 flex-col gap-3 p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-muted">{stat.label}</p>
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sage text-emerald"><Icon size={20}/></span>
              </div>
              <p className="text-3xl font-semibold tracking-tight text-emerald">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="border border-line bg-white p-4">
          <h2 className="text-sm font-medium">Lead pipeline</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineChart}>
                <CartesianGrid stroke="#dce8df" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#153B34" radius={[5, 5, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="border border-line bg-white p-4">
          <h2 className="text-sm font-medium">Channel distribution</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={channelChart}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={2}
                >
                  {channelChart.map((entry, index) => (
                    <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted">
            {channelChart.map((item, index) => (
              <span key={item.name} className="flex items-center gap-1.5">
                <span
                  className="inline-block h-2 w-2"
                  style={{ background: pieColors[index % pieColors.length] }}
                />
                {item.name}: {item.value}
              </span>
            ))}
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-sm font-medium">Upcoming follow-ups</h2>
            <Link to="/follow-ups" className="text-xs text-emerald">
              View all
            </Link>
          </div>
          {upcomingFollowUps.length === 0 ? (
            <p className="px-4 py-8 text-sm text-muted">
              No follow-ups in the next 7 days.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {upcomingFollowUps.map((item) => (
                <li key={item._id} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <Link
                      to={`/customers/${item._id}`}
                      className="text-sm font-medium hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-muted">{formatDate(item.followUpDate)}</p>
                  </div>
                  <Badge tone={item.leadStatus}>{item.leadStatus}</Badge>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-sm font-medium">Recent conversations</h2>
            <Link to="/inbox" className="text-xs text-emerald">
              Open inbox
            </Link>
          </div>
          {recentConversations.length === 0 ? (
            <p className="px-4 py-8 text-sm text-muted">
              No conversations yet. Share your enquiry URL to receive the first lead.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {recentConversations.map((item) => (
                <li key={item._id} className="px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      to={`/inbox/${item._id}`}
                      className="text-sm font-medium hover:underline"
                    >
                      {customerName(item.customerId)}
                    </Link>
                    <Badge tone={item.channel}>{item.channel}</Badge>
                  </div>
                  <p className="mt-1 truncate text-xs text-muted">
                    {item.lastMessage || "No messages"} · {formatDateTime(item.lastMessageAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
