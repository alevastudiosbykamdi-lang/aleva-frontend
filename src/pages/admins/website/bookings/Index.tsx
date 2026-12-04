
import { useMemo, useState } from "react";
import {
  useAdminStudioBookings,
  type StudioAdminBooking,
} from "@/api/requests/bookings";
import { DataTable } from "@/components/shared/table/DataTable";
import { getStudioBookingColumns } from "@/data/table-colums/booking-column";
import BookingDrawer from "../drawer/BookingDrawer";

const PAGE_SIZE = 8;

export default function StudioBookingsPage() {
  const { data: bookings = [], isLoading, isError } = useAdminStudioBookings();

  const [currentPage, setCurrentPage] = useState(1);
  const [selectedBooking, setSelectedBooking] =
    useState<StudioAdminBooking | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const columns = useMemo(
    () =>
      getStudioBookingColumns((booking) => {
        setSelectedBooking(booking);
        setDrawerOpen(true);
      }),
    [],
  );

  const totalPages = Math.max(1, Math.ceil(bookings.length / PAGE_SIZE));

  const rows = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return bookings.slice(startIndex, startIndex + PAGE_SIZE);
  }, [bookings, currentPage]);

  const stats = useMemo(
    () => [
      {
        label: "Total bookings",
        value: bookings.length,
      },
      {
        label: "Pending review",
        value: bookings.filter((booking) => booking.status === "pending_review")
          .length,
      },
      {
        label: "In progress",
        value: bookings.filter((booking) => booking.status === "in_progress")
          .length,
      },
      {
        label: "Completed",
        value: bookings.filter((booking) => booking.status === "completed")
          .length,
      },
    ],
    [bookings],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-[#2c2825]">
          Studio Bookings
        </h1>
        <p className="mt-1 text-xs text-[#887a6d]">
          View and manage customer studio bookings.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-[#dcd1c2] bg-white p-4"
          >
            <p className="text-xs text-[#887a6d]">{stat.label}</p>
            <p className="mt-2 text-2xl font-semibold text-[#2c2825]">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-[#dcd1c2] bg-white p-4">
        <div className="mb-5">
          <h2 className="text-sm font-semibold text-[#2c2825]">
            All bookings
          </h2>
          <p className="mt-1 text-xs text-[#887a6d]">
            {bookings.length} booking{bookings.length === 1 ? "" : "s"} found
          </p>
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-sm text-[#887a6d]">
            Loading bookings...
          </div>
        ) : isError ? (
          <div className="py-12 text-center text-sm text-red-600">
            Unable to load bookings. Please try again.
          </div>
        ) : bookings.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-[#2c2825]">
              No bookings yet
            </p>
            <p className="mt-1 text-xs text-[#887a6d]">
              Customer bookings will appear here.
            </p>
          </div>
        ) : (
          <DataTable
            columns={columns as any}
            data={rows}
            page={currentPage}
            pageCount={totalPages}
            onPageChange={setCurrentPage}
          />
        )}
      </div>

      <BookingDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        booking={selectedBooking}
      />
    </div>
  );
}
