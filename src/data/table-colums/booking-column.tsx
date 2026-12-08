import type { StudioAdminBooking } from "@/api/requests/bookings";
import { StatusPill } from "@/utils/getStatusStyle";
import type { ColumnDef } from "@tanstack/react-table";

export const getStudioBookingColumns = (
  onView: (booking: StudioAdminBooking) => void,
): ColumnDef<StudioAdminBooking>[] => [
  // {
  //   accessorKey: "id",
  //   header: "Booking ID",
  //   cell: ({ row }) => (
  //     <span className="font-medium text-[#2c2825]">
  //       #{row.original.id.slice(0, 8).toUpperCase()}
  //     </span>
  //   ),
  // },
  {
    accessorKey: "customer.fullName",
    header: "Customer",
    cell: ({ row }) => (
      <div>
        <p className="text-xs font-sans font-medium text-[#2c2825]">
          {row.original.customer.fullName}
        </p>
        <p className="mt-1 text-[10px] text-[#887a6d]">
          {row.original.customer.email}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "service.name",
    header: "Service",
    cell: ({ row }) => (
      <>
        <span className="text-xs text-[#51483f]">
          {row.original.service?.name || "—"}
        </span>
      </>
    ),
  },
  {
    accessorKey: "schedule.startTime",
    header: "Time",
    cell: ({ row }) => (
      <span className="text-xs text-[#51483f]">
        {row.original.schedule?.startTime || "—"}
      </span>
    ),
  },
  {
    accessorKey: "total",
    header: "Amount",
    cell: ({ row }) => (
      <>
        <span className="text-xs font-medium text-[#2c2825]">
          ₦{(row.original.total ?? 0).toLocaleString("en-NG")}
        </span>
        {/* <p className="text-xs text-[#51483f]">
          {row.original.schedule?.date
            ? new Date(
                `${row.original.schedule.date}T00:00:00`,
              ).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "—"}
        </p> */}
      </>
    ),
  },
  {
    accessorKey: "status",
    header: "Booking Status",
    cell: ({ row }) => <StatusPill status={row.original.status} />,
  },
  {
    accessorKey: "payment.paymentStatus",
    header: "Payment",
    cell: ({ row }) => {
      const payment = row.original.payment;

      return payment ? (
        <StatusPill status={payment.paymentStatus} />
      ) : (
        <span className="text-xs text-[#887a6d]">No payment</span>
      );
    },
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <button
        type="button"
        onClick={() => onView(row.original)}
        className="text-xs font-medium text-[#9b654b] underline underline-offset-4"
      >
        View booking
      </button>
    ),
  },
];
