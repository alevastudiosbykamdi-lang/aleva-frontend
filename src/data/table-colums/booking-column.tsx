
import type { StudioAdminBooking } from "@/api/requests/bookings";
import { StatusPill } from "@/utils/getStatusStyle";
import type { ColumnDef } from "@tanstack/react-table";
import { useNavigate } from "react-router-dom";

const BookingActions = ({
  booking,
}: {
  booking: StudioAdminBooking;
}) => {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => navigate(`/bookings/${booking.id}`)}
      className="text-xs font-medium text-[#9b654b] underline underline-offset-4"
    >
      View booking
    </button>
  );
};

export const getStudioBookingColumns =
  (): ColumnDef<StudioAdminBooking>[] => [
    {
      accessorKey: "customer.fullName",
      header: "Customer",
      cell: ({ row }) => (
        <div>
          <p className="text-xs font-sans font-medium text-[#2c2825]">
            {row.original.bookingReference}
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
        <span className="text-xs text-[#51483f]">
          {row.original.service?.name || "—"}
        </span>
      ),
    },
    {
      accessorKey: "schedule.startTime",
      header: "Time",
      cell: ({ row }) => (
        <span className="text-xs text-[#51483f]">
          {row.original.schedule?.startTime || "—"}
          <br />
          {row.original.schedule?.date || "—"}
        </span>
      ),
    },
    {
      accessorKey: "total",
      header: "Amount",
      cell: ({ row }) => (
        <span className="text-xs font-medium text-[#2c2825]">
          ₦{(row.original.total ?? 0).toLocaleString("en-NG")}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Booking Status",
      cell: ({ row }) => (
        <StatusPill status={row.original.status} />
      ),
    },
    {
      accessorKey: "payment.paymentStatus",
      header: "Payment",
      cell: ({ row }) => {
        const payment = row.original.payment;

        return payment ? (
          <StatusPill status={payment.paymentStatus} />
        ) : (
          <span className="text-xs text-[#887a6d]">
            No payment
          </span>
        );
      },
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <BookingActions booking={row.original} />
      ),
    },
  ];
