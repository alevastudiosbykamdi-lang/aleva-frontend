
export const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);

export const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-NG").format(value);

export const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));

export const formatStatus = (status: string) =>
  status.charAt(0).toUpperCase() + status.slice(1).replaceAll("_", " ");

export const statusTone = (status: string) => {
  switch (status) {
    case "completed":
    case "confirmed":
      return "border-[#6f7c62]/30 bg-[#6f7c62]/10 text-[#566348]";
    case "processing":
    case "reviewing":
      return "border-[#c89f72]/40 bg-[#c89f72]/15 text-[#8a6a43]";
    case "cancelled":
      return "border-[#a65d45]/30 bg-[#a65d45]/10 text-[#9b513d]";
    default:
      return "border-[#d5c8b7] bg-white/50 text-[#6f645a]";
  }
};

export const todayLabel = new Intl.DateTimeFormat("en-NG", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
}).format(new Date());

export const panel = "border border-[#dcd1c2] bg-white/30";
