
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Camera,
  Mail,
  Phone,
  Sparkles,
} from "lucide-react";

import { useAdminStudioBooking } from "@/api/requests/bookings";
import BookingPhotoUploadPanel from "./BookingPhotoUploadPanel";

const StudioBookingDetailsPage = () => {
  const { bookingId } = useParams<{ bookingId: string }>();

  const {
    data: booking,
    isLoading,
    isError,
  } = useAdminStudioBooking(bookingId ?? "");

  if (!bookingId) {
    return <p className="text-sm text-red-500">Booking ID is missing.</p>;
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-sm text-[#887a6d]">Loading booking...</p>
      </div>
    );
  }

  if (isError || !booking) {
    return (
      <div className="space-y-4">
        <Link
          to="/bookings"
          className="inline-flex items-center gap-2 text-sm text-[#887a6d] hover:text-[#2c2825]"
        >
          <ArrowLeft size={16} />
          Back to bookings
        </Link>

        <p className="text-sm text-red-500">
          Unable to load this booking. Please try again.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">
      <div>
        <Link
          to="/bookings"
          className="mb-5 inline-flex items-center gap-2 text-sm text-[#887a6d] transition hover:text-[#2c2825]"
        >
          <ArrowLeft size={16} />
          Back to bookings
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#9b654b]">
              <Camera size={15} />
              Studio workspace
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-[#2c2825]">
              Booking workspace
            </h1>

            <p className="mt-1 text-sm text-[#887a6d]">
              Manage photos for this booking.
            </p>
          </div>

          <span className="rounded-full border border-[#dcd1c2] bg-[#f8f1eb] px-4 py-2 text-xs font-medium capitalize text-[#9b654b]">
            {booking.status.replaceAll("_", " ")}
          </span>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#e8dfd5] bg-white">
        <div className="border-b border-[#eee7df] bg-[#faf7f3] px-6 py-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#2c2825]">
            <Sparkles size={16} className="text-[#9b654b]" />
            Customer information
          </div>
        </div>

        <div className="grid gap-6 p-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-[#a39487]">
              Customer name
            </p>
            <p className="text-sm font-semibold text-[#2c2825]">
              {booking.customer.fullName}
            </p>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-[#a39487]">
              Email address
            </p>
            <div className="flex items-center gap-2 text-sm text-[#5f554d]">
              <Mail size={15} className="shrink-0 text-[#9b654b]" />
              <span className="break-all">{booking.customer.email}</span>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-[#a39487]">
              Booking type
            </p>
            <p className="text-sm font-semibold text-[#2c2825]">
              {booking.service?.name ?? "Studio booking"}
            </p>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-[#a39487]">
              Phone number
            </p>
            <div className="flex items-center gap-2 text-sm text-[#5f554d]">
              <Phone size={15} className="shrink-0 text-[#9b654b]" />
              <span>{booking.customer.phone || "Not provided"}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-[#2c2825]">
            Photography
          </h2>
          <p className="mt-1 text-sm text-[#887a6d]">
            Upload and manage the original photos for this booking.
          </p>
        </div>

        <BookingPhotoUploadPanel bookingId={bookingId} />
      </section>
    </div>
  );
};

export default StudioBookingDetailsPage;
