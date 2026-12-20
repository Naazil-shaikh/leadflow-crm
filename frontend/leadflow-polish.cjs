const fs = require("node:fs");
const pending = new Map();
function edit(file, before, after) {
  const s = pending.get(file) ?? fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  if (!s.includes(before)) throw new Error("Expected code not found: " + file + "\n" + before);
  pending.set(file, s.replaceAll(before, after));
}

edit("src/components/ui/PageHeader.jsx",
  "text-[22px] font-medium tracking-tight text-ink",
  "text-3xl font-semibold tracking-tight text-ink");
edit("src/components/ui/Badge.jsx",
  "inline-flex items-center px-2 py-0.5 text-[11px] font-medium tracking-wide uppercase",
  "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize");
edit("src/components/layout/Sidebar.jsx",
  "flex h-14 items-center justify-between border-b border-white/10 px-5",
  "flex h-20 items-center justify-between border-b border-white/10 px-5");
edit("src/components/layout/Sidebar.jsx",
  '<div>\n            <p className="text-[15px] font-medium tracking-tight">LeadFlow</p>\n            <p className="truncate text-[11px] text-sage">{user?.businessName}</p>\n          </div>',
  '<div className="flex min-w-0 items-center gap-3"><div className="grid size-10 shrink-0 place-items-center rounded-xl bg-sage text-emerald"><KanbanSquare size={22}/></div><div className="min-w-0"><p className="text-lg font-semibold tracking-tight">LeadFlow</p><p className="truncate text-xs text-sage">{user?.businessName}</p></div></div>');
edit("src/components/layout/Sidebar.jsx",
  "lg:static lg:translate-x-0",
  "lg:sticky lg:top-0 lg:h-svh lg:shrink-0 lg:translate-x-0");
edit("src/components/layout/Sidebar.jsx",
  "bg-white/10 text-white",
  "bg-sage text-emerald font-semibold");
edit("src/components/layout/Sidebar.jsx",
  "flex items-center gap-2.5 px-3 py-2 text-sm",
  "flex items-center gap-3 rounded-lg px-3 py-3 text-sm");

edit("src/pages/Dashboard.jsx",
  'import { Link } from "react-router-dom";',
  'import { Link } from "react-router-dom";\nimport { Users, Inbox, CalendarClock, TrendingUp, MessageSquare, Mail, CheckCircle2, MessagesSquare } from "lucide-react";');
edit("src/pages/Dashboard.jsx",
  "grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-4",
  "grid grid-cols-2 gap-4 xl:grid-cols-4");
edit("src/pages/Dashboard.jsx",
  'stats.map((stat) => (\n          <div key={stat.label} className="bg-white p-4">\n            <p className="text-xs uppercase tracking-wide text-muted">\n              {stat.label}\n            </p>\n            <p className="mt-2 text-2xl font-medium tracking-tight">{stat.value}</p>\n          </div>\n        ))',
  `stats.map((stat, index) => {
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
        })`);
edit("src/pages/Dashboard.jsx",
  '<Bar dataKey="count" fill="#153B34" />',
  '<Bar dataKey="count" fill="#153B34" radius={[5, 5, 0, 0]} maxBarSize={40} />');

edit("src/pages/Inbox.jsx", "flex h-[calc(100svh-3.5rem)]", "lf-inbox flex h-[calc(100svh-3.5rem)]");
edit("src/pages/Inbox.jsx",
  '<span className="truncate text-sm font-medium">\n                      {customerName(item.customerId)}\n                    </span>',
  '<span className="flex min-w-0 items-center gap-2"><span className="lf-avatar">{customerName(item.customerId).slice(0, 2).toUpperCase()}</span><span className="truncate text-sm font-semibold">{customerName(item.customerId)}</span></span>');
edit("src/pages/Inbox.jsx", "max-w-[85%] border px-3 py-2 text-sm", "max-w-[85%] rounded-2xl border px-4 py-3 text-sm shadow-sm");
edit("src/pages/Inbox.jsx", "bg-offwhite p-4", "bg-offwhite p-6");
edit("src/pages/Inbox.jsx", "bg-emerald px-1.5 text-[10px] text-white", "rounded-full bg-emerald px-2 py-0.5 text-[11px] text-white");
edit("src/pages/Inbox.jsx", "<Badge tone={item.channel}>{item.channel}</Badge>", '<Badge tone={item.channel}>{titleCase(item.channel)}{item.channel !== "website" ? " · Demo" : ""}</Badge>');

edit("src/pages/Pipeline.jsx", "w-[260px] shrink-0 border border-line bg-white", "w-[260px] shrink-0 rounded-xl border border-line bg-sage/30");
edit("src/pages/Pipeline.jsx", "border border-line bg-offwhite p-3", "rounded-lg border border-line bg-white p-4 shadow-sm cursor-grab");
edit("src/pages/Integrations.jsx", 'import toast from "react-hot-toast";', 'import toast from "react-hot-toast";\nimport { Globe, Instagram, MessageCircle } from "lucide-react";');
for (const [title, icon] of [["Website enquiry URL","Globe"], ["WhatsApp simulator","MessageCircle"], ["Instagram simulator","Instagram"]]) {
  edit("src/pages/Integrations.jsx", '<h2 className="text-sm font-medium">'+title+"</h2>", '<span className="grid size-11 place-items-center rounded-xl bg-sage text-emerald"><'+icon+' size={22}/></span><h2 className="text-base font-semibold">'+title+"</h2>");
}
edit("src/pages/Integrations.jsx", '<Badge>Live</Badge>', '<Badge>Live enquiry form</Badge>');
edit("src/pages/Integrations.jsx", '<div className="mt-4 grid gap-4 lg:grid-cols-2">', '<h2 className="mt-8 text-lg font-semibold">Developer testing</h2><p className="mt-1 text-sm text-muted">These simulators demonstrate ingestion without connecting live social accounts.</p><div className="mt-4 grid gap-4 lg:grid-cols-2">');

const css = "src/index.css";
pending.set(css, fs.readFileSync(css,"utf8") + `
/* LeadFlow visual polish */
body { font-size:14px; font-family: Inter, "Segoe UI", system-ui, sans-serif; }
main { background:#f4f7f5; }
.lf-card, main section.bg-white, main div.border.bg-white:has(> div.overflow-x-auto) {
  border:1px solid #dbe5de; border-radius:14px; background:#fff;
  box-shadow:0 2px 8px #153b3407;
}
main section.bg-white { overflow:hidden; }
.lf-inbox section { border-radius:0; box-shadow:none; }
.lf-inbox section:first-child { flex-shrink:0; }
.lf-avatar { display:grid; place-items:center; width:34px; height:34px; flex-shrink:0; border-radius:50%; background:#dce8df; color:#153b34; font-size:11px; font-weight:700; }
button:not(:disabled) { cursor:pointer; }
button, input:not([type=checkbox]), select, textarea { border-radius:8px; }
input:focus-visible, select:focus-visible, textarea:focus-visible { outline:2px solid #7fa394; outline-offset:1px; }
button.bg-emerald:hover:not(:disabled) { background:#204d44; }
button:focus-visible, a:focus-visible { outline:2px solid #7fa394; outline-offset:2px; }
table th { font-weight:600; padding:14px 16px; }
table td { padding:15px 16px; }
tbody tr:hover { background:#f8faf9; }
::-webkit-scrollbar-thumb { border-radius:10px; }
`);
for (const [file, content] of pending) fs.writeFileSync(file, content);
console.log("Updated " + pending.size + " files.");
