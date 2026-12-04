const getStatusStyle = (status: string) => {
  switch (status.toLowerCase()) {
    case "confirmed":
    case "paid":
      return "bg-[#e5efe5] text-[#496b4b] border-[#c8ddc8]";

    case "pending":
    case "unpaid":
      return "bg-[#f8efdc] text-[#94713a] border-[#ead9b3]";

    case "cancelled":
    case "rejected":
    case "failed":
      return "bg-[#f6e5e1] text-[#a65d45] border-[#e8c8bf]";

    case "completed":
      return "bg-[#e8e6f1] text-[#686184] border-[#d4d0e5]";

    default:
      return "bg-[#eee9e2] text-[#75695d] border-[#ddd4c9]";
  }
};

export const StatusPill = ({ status }: { status: string }) => (
  <span
    className={`inline-flex items-center border px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider ${getStatusStyle(status)}`}
  >
    {status.replaceAll("_", " ")}
  </span>
);