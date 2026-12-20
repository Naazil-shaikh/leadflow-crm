const tones = {
  new: "bg-sage text-emerald",
  contacted: "bg-[#e8efe4] text-emerald",
  qualified: "bg-[#d9ece4] text-emerald",
  won: "bg-emerald text-white",
  lost: "bg-[#efe4e4] text-[#7a3a3a]",
  open: "bg-sage text-emerald",
  resolved: "bg-[#ececec] text-muted",
  website: "bg-sage text-emerald",
  whatsapp: "bg-[#dceee3] text-emerald",
  instagram: "bg-[#e8e4ef] text-[#3d3354]",
  simulated: "bg-[#f3eee2] text-[#6b5424]",
  recorded: "bg-[#eee8dc] text-[#6b5424]",
  overdue: "bg-[#efe4e4] text-[#7a3a3a]",
};

export default function Badge({ children, tone = "new" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${tones[tone] || tones.new}`}
    >
      {children}
    </span>
  );
}
