
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  useAdminStudioBooking,
  useReviewAdminStudioPayment,
  useUpdateAdminStudioBookingStatus,
//   type StudioAdminBooking,
  type StudioAdminPayment,
  type StudioBookingStatus,
} from "@/api/requests/bookings";

const formatCurrency = (amount: number | null | undefined) =>
  `₦${(amount ?? 0).toLocaleString("en-NG")}`;

const formatDate = (date: string | null | undefined) => {
  if (!date) return "—";

  if (!date.includes("T")) return date;

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const formatTime = (time: string | null | undefined) => {
  if (!time) return "—";

  const [hours, minutes] = time.split(":");

  if (hours === undefined || minutes === undefined) return time;

  const date = new Date();
  date.setHours(Number(hours), Number(minutes), 0, 0);

  return date.toLocaleTimeString("en-NG", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

const formatDateTime = (date: string | null | undefined) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const formatStatus = (status: string) =>
  status.replaceAll("_", " ");

const statusStyles: Record<string, string> = {
  pending_review: "bg-amber-50 text-amber-700",
  in_progress: "bg-blue-50 text-blue-700",
  completed: "bg-emerald-50 text-emerald-700",
  paid: "bg-emerald-50 text-emerald-700",
  pending_approval: "bg-amber-50 text-amber-700",
  pending: "bg-amber-50 text-amber-700",
  rejected: "bg-red-50 text-red-700",
  failed: "bg-red-50 text-red-700",
  unpaid: "bg-gray-100 text-gray-600",
};

const StatusBadge = ({ status }: { status: string }) => (
  <span
    className={`inline-flex rounded-full px-3 py-1.5 text-[11px] font-medium capitalize ${
      statusStyles[status] || "bg-[#f5eee7] text-[#8b5e46]"
    }`}
  >
    {formatStatus(status)}
  </span>
);

const Section = ({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) => (
  <section className="rounded-2xl border border-[#eee7df] bg-white/30/30 p-5 sm:p-6">
    <div className="mb-5">
      <h2 className="text-base font-semibold text-[#29251f]">{title}</h2>
      {description && (
        <p className="mt-1 text-xs text-[#887a6d]">{description}</p>
      )}
    </div>
    {children}
  </section>
);

const InfoItem = ({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) => (
  <div className="min-w-0">
    <p className="text-[11px] text-[#887a6d]">{label}</p>
    <div className="mt-1 break-words text-sm font-medium text-[#29251f]">
      {value || "—"}
    </div>
  </div>
);

const InfoGrid = ({ children }: { children: React.ReactNode }) => (
  <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
    {children}
  </div>
);

const DetailRow = ({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: React.ReactNode;
  highlight?: boolean;
}) => (
  <div className="flex items-start justify-between gap-4 border-b border-[#eee7df] py-3 last:border-0">
    <span className="text-xs text-[#887a6d]">{label}</span>
    <span
      className={`max-w-[60%] break-words text-right text-xs ${
        highlight
          ? "font-semibold text-[#9b654b]"
          : "font-medium text-[#29251f]"
      }`}
    >
      {value ?? "—"}
    </span>
  </div>
);

const PaymentCard = ({
  payment,
  onApprove,
  onReject,
  isReviewing,
}: {
  payment: StudioAdminPayment;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  isReviewing: boolean;
}) => (
  <div className="rounded-xl border border-[#eee7df] p-4">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h3 className="text-sm font-semibold capitalize text-[#29251f]">
          {payment.method?.replaceAll("_", " ") || "Payment"}
        </h3>
        <p className="mt-1 break-all text-xs text-[#887a6d]">
          Reference: {payment.reference || "—"}
        </p>
      </div>

      <StatusBadge status={payment.paymentStatus} />
    </div>

    <div className="mt-4">
      <DetailRow
        label="Payment type"
        value={formatStatus(payment.paymentType)}
      />
      <DetailRow
        label="Amount"
        value={formatCurrency(payment.amount)}
      />
      <DetailRow
        label="Submitted"
        value={formatDateTime(payment.submittedAt)}
      />
      <DetailRow
        label="Approved"
        value={formatDateTime(payment.approvedAt)}
      />
      <DetailRow
        label="Reviewed"
        value={formatDateTime(payment.reviewedAt)}
      />
      <DetailRow
        label="Reviewed by"
        value={payment.reviewedBy?.fullName}
      />
      <DetailRow
        label="Created"
        value={formatDateTime(payment.createdAt)}
      />
      <DetailRow
        label="Updated"
        value={formatDateTime(payment.updatedAt)}
      />
    </div>

    <div className="mt-3 flex flex-wrap gap-4">
      {payment.receiptUrl && (
        <a
          href={payment.receiptUrl}
          target="_blank"
          rel="noreferrer"
          className="text-xs font-medium text-[#9b654b] underline underline-offset-4"
        >
          View payment receipt
        </a>
      )}

      {payment.authorizationUrl && (
        <a
          href={payment.authorizationUrl}
          target="_blank"
          rel="noreferrer"
          className="text-xs font-medium text-[#9b654b] underline underline-offset-4"
        >
          View payment authorization
        </a>
      )}
    </div>

    {payment.accessCode && (
      <p className="mt-3 break-all text-xs text-[#887a6d]">
        Access code: {payment.accessCode}
      </p>
    )}

    {payment.paymentRejectionReason && (
      <div className="mt-4 rounded-lg bg-red-50 p-3">
        <p className="text-xs font-semibold text-red-700">
          Rejection reason
        </p>
        <p className="mt-1 text-xs leading-5 text-red-600">
          {payment.paymentRejectionReason}
        </p>
      </div>
    )}

    {payment.method === "bank_transfer" &&
      payment.paymentStatus === "pending_approval" && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={isReviewing}
            onClick={() => onApprove(payment.id)}
            className="rounded-lg bg-[#72513e] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#5d4031] disabled:opacity-50"
          >
            Approve payment
          </button>

          <button
            type="button"
            disabled={isReviewing}
            onClick={() => onReject(payment.id)}
            className="rounded-lg border border-red-200 px-4 py-2.5 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
          >
            Reject payment
          </button>
        </div>
      )}
  </div>
);

const BookingDetailsPage = () => {
  const { bookingId } = useParams<{ bookingId: string }>();

  const {
    data: booking,
    isLoading,
    isError,
    refetch,
  } = useAdminStudioBooking(bookingId || "");

  const updateStatus = useUpdateAdminStudioBookingStatus();
  const reviewPayment = useReviewAdminStudioPayment();

  const [status, setStatus] = useState<StudioBookingStatus>("pending_review");
  const [rejectionPaymentId, setRejectionPaymentId] = useState<string | null>(
    null,
  );
  const [rejectionReason, setRejectionReason] = useState("");

  useEffect(() => {
    if (booking) {
      setStatus(booking.status);
    }
  }, [booking?.id, booking?.status]);

  const handleStatusUpdate = () => {
    if (!booking) return;

    updateStatus.mutate(
      {
        id: booking.id,
        payload: { status },
      },
    );
  };

  const handleApprovePayment = (paymentId: string) => {
    if (!booking) return;

    reviewPayment.mutate(
      {
        id: booking.id,
        payload: {
          paymentStatus: "paid",
          paymentId,
        },
      },
    );
  };

  const handleRejectPayment = () => {
    if (!booking || !rejectionPaymentId || !rejectionReason.trim()) return;

    reviewPayment.mutate(
      {
        id: booking.id,
        payload: {
          paymentStatus: "rejected",
          paymentId: rejectionPaymentId,
          paymentRejectionReason: rejectionReason.trim(),
        },
      },
      {
        onSuccess: () => {
          setRejectionPaymentId(null);
          setRejectionReason("");
        },
      },
    );
  };

  const payments = booking?.payments?.length
    ? booking.payments
    : booking?.payment
      ? [booking.payment]
      : [];

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl p-6">
        <div className="animate-pulse space-y-5">
          <div className="h-5 w-32 rounded bg-[#eee7df]" />
          <div className="h-32 rounded-2xl bg-[#f5f0eb]" />
          <div className="h-64 rounded-2xl bg-[#f5f0eb]" />
          <div className="h-64 rounded-2xl bg-[#f5f0eb]" />
        </div>
      </div>
    );
  }

  if (isError || !booking) {
    return (
      <div className="mx-auto max-w-6xl p-6">
        <Link
          to="/bookings"
          className="text-xs font-medium text-[#9b654b] hover:underline"
        >
          ← Back to bookings
        </Link>

        <div className="mt-8 rounded-2xl border border-red-100 bg-white/30/30 p-8 text-center">
          <h2 className="text-base font-semibold text-[#29251f]">
            Unable to load booking
          </h2>
          <p className="mt-2 text-sm text-[#887a6d]">
            We couldn't retrieve this booking. Please try again.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-5 rounded-lg bg-[#72513e] px-5 py-2.5 text-xs font-medium text-white"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const financial = booking.financialSummary;

  return (
    <div className="min-h-screen bg-[#faf9f7]">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <Link
          to="/bookings"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#887a6d] transition hover:text-[#9b654b]"
        >
          <span>←</span>
          Back to bookings
        </Link>

        {/* Header */}
        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-[#eee7df] bg-white/30/30 p-5 sm:flex-row sm:items-center sm:p-7">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#9b654b]">
              Studio booking
            </p>

            <h1 className="mt-2 text-2xl font-semibold text-[#29251f]">
              {booking.bookingReference || `#${booking.id.slice(0, 8)}`}
            </h1>

            <p className="mt-2 text-xs text-[#887a6d]">
              Submitted {formatDateTime(booking.submittedAt)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={booking.status} />

            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-lg border border-[#e8ded3] px-4 py-2.5 text-xs font-medium text-[#51483f] transition hover:bg-[#faf7f4]"
            >
              Refresh
            </button>
          </div>
        </div>

        {/* Main layout */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-6">
            {/* Customer */}
            <Section
              title="Customer information"
              description="Contact details for this booking."
            >
              <InfoGrid>
                <InfoItem
                  label="Full name"
                  value={booking.customer?.fullName}
                />
                <InfoItem
                  label="Email address"
                  value={booking.customer?.email || booking.email}
                />
                <InfoItem
                  label="Phone number"
                  value={
                    booking.customer?.phone || booking.phoneNumber
                  }
                />
                <InfoItem
                  label="Customer ID"
                  value={
                    <span className="break-all text-xs font-normal text-[#887a6d]">
                      {booking.customer?.id || "—"}
                    </span>
                  }
                />
              </InfoGrid>
            </Section>

            {/* Booking schedule */}
            <Section
              title="Booking schedule"
              description="The customer's main studio session."
            >
              <InfoGrid>
                <InfoItem
                  label="Service"
                  value={booking.service?.name}
                />
                <InfoItem
                  label="Booking date"
                  value={formatDate(booking.schedule?.date)}
                />
                <InfoItem
                  label="Start time"
                  value={formatTime(booking.schedule?.startTime)}
                />
                <InfoItem
                  label="End time"
                  value={formatTime(booking.schedule?.endTime)}
                />
                <InfoItem
                  label="Preferred location"
                  value={booking.preferredLocation}
                />
                <InfoItem
                  label="Number of people"
                  value={booking.numberOfPeople}
                />
              </InfoGrid>

              {booking.service?.description && (
                <div className="mt-5 border-t border-[#eee7df] pt-4">
                  <p className="text-[11px] text-[#887a6d]">
                    Service description
                  </p>
                  <p className="mt-2 text-sm leading-6 text-[#51483f]">
                    {booking.service.description}
                  </p>
                </div>
              )}

              {booking.service?.tagline && (
                <p className="mt-3 text-xs italic text-[#887a6d]">
                  {booking.service.tagline}
                </p>
              )}
            </Section>

            {/* Makeup schedule */}
            {booking.makeupSchedule && (
              <Section
                title="Makeup schedule"
                description="Scheduled makeup session before the main booking."
              >
                <InfoGrid>
                  <InfoItem
                    label="Start date"
                    value={booking.makeupSchedule.startDate}
                  />
                  <InfoItem
                    label="Start time"
                    value={formatTime(booking.makeupSchedule.startTime)}
                  />
                  <InfoItem
                    label="End date"
                    value={booking.makeupSchedule.endDate}
                  />
                  <InfoItem
                    label="End time"
                    value={formatTime(booking.makeupSchedule.endTime)}
                  />
                </InfoGrid>
              </Section>
            )}

            {/* Booking items */}
            <Section
              title="Booking items"
              description="Services and extras included in this booking."
            >
              <div className="space-y-4">
                {booking.items?.length ? (
                  booking.items.map((item, index) => (
                    <div
                      key={`${item.originalId}-${index}`}
                      className="rounded-xl border border-[#eee7df] p-4"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row">
                        {item.imageUrl && (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="h-28 w-full rounded-lg object-cover sm:h-24 sm:w-28"
                          />
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <h3 className="text-sm font-semibold text-[#29251f]">
                                {item.name}
                              </h3>
                              <p className="mt-1 text-[11px] capitalize text-[#9b654b]">
                                {item.itemType.replaceAll("_", " ")}
                              </p>
                            </div>

                            <p className="text-sm font-semibold text-[#29251f]">
                              {formatCurrency(item.subtotal)}
                            </p>
                          </div>

                          {item.description && (
                            <p className="mt-3 text-xs leading-5 text-[#887a6d]">
                              {item.description}
                            </p>
                          )}

                          {item.tagline && (
                            <p className="mt-2 text-xs italic text-[#887a6d]">
                              {item.tagline}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-4 border-t border-[#eee7df] pt-4 sm:grid-cols-3">
                        <InfoItem
                          label="Quantity"
                          value={item.quantity}
                        />
                        <InfoItem
                          label="Unit price"
                          value={formatCurrency(item.unitPrice)}
                        />
                        <InfoItem
                          label="Subtotal"
                          value={formatCurrency(item.subtotal)}
                        />

                        {item.durationMinutes != null && (
                          <InfoItem
                            label="Duration"
                            value={`${item.durationMinutes} minutes`}
                          />
                        )}

                        {item.estimatedPhotoCount != null && (
                          <InfoItem
                            label="Estimated photos"
                            value={item.estimatedPhotoCount}
                          />
                        )}

                        {item.slug && (
                          <InfoItem label="Slug" value={item.slug} />
                        )}
                      </div>

                      {item.images?.length > 0 && (
                        <div className="mt-4 border-t border-[#eee7df] pt-4">
                          <p className="mb-3 text-[11px] font-medium text-[#887a6d]">
                            Additional images
                          </p>

                          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                            {item.images.map((image, imageIndex) => (
                              <a
                                key={`${item.originalId}-${imageIndex}`}
                                href={image}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <img
                                  src={image}
                                  alt={`${item.name} ${imageIndex + 1}`}
                                  className="h-24 w-full rounded-lg object-cover"
                                />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-[#887a6d]">
                    No booking items available.
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#eee7df] pt-5">
                <span className="text-sm font-semibold text-[#51483f]">
                  Booking total
                </span>
                <span className="text-lg font-semibold text-[#29251f]">
                  {formatCurrency(booking.total)}
                </span>
              </div>
            </Section>

            {/* Moods and inspirations */}
            {(booking.moods?.length > 0 ||
              booking.inspirations?.length > 0) && (
              <Section
                title="Selected preferences"
                description="The customer's selected moods and visual inspirations."
              >
                {booking.moods?.length > 0 && (
                  <div className="mb-6">
                    <p className="mb-3 text-xs font-medium text-[#887a6d]">
                      Selected moods
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {booking.moods.map((mood) => (
                        <span
                          key={mood.id}
                          className="rounded-full bg-[#f5eee7] px-4 py-2 text-xs capitalize text-[#8b5e46]"
                        >
                          {mood.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {booking.inspirations?.length > 0 && (
                  <div>
                    <p className="mb-3 text-xs font-medium text-[#887a6d]">
                      Selected inspirations
                    </p>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {booking.inspirations.map((inspiration) => (
                        <a
                          key={inspiration.id}
                          href={inspiration.imageUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="group"
                        >
                          <img
                            src={inspiration.imageUrl}
                            alt={inspiration.title}
                            className="h-36 w-full rounded-xl object-cover"
                          />
                          <p className="mt-2 text-xs font-medium text-[#51483f]">
                            {inspiration.title}
                          </p>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </Section>
            )}

            {/* Additional information */}
            {(booking.specialRequests || booking.additionalNotes) && (
              <Section
                title="Additional information"
                description="Notes and requests submitted by the customer."
              >
                {booking.specialRequests && (
                  <div>
                    <p className="text-xs font-medium text-[#887a6d]">
                      Special requests
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#51483f]">
                      {booking.specialRequests}
                    </p>
                  </div>
                )}

                {booking.additionalNotes && (
                  <div
                    className={
                      booking.specialRequests
                        ? "mt-5 border-t border-[#eee7df] pt-5"
                        : ""
                    }
                  >
                    <p className="text-xs font-medium text-[#887a6d]">
                      Additional notes
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#51483f]">
                      {booking.additionalNotes}
                    </p>
                  </div>
                )}
              </Section>
            )}

            {/* Payment history */}
            <Section
              title="Payment history"
              description="All payment attempts and submitted receipts for this booking."
            >
              {payments.length ? (
                <div className="space-y-4">
                  {payments.map((payment) => (
                    <PaymentCard
                      key={payment.id}
                      payment={payment}
                      onApprove={handleApprovePayment}
                      onReject={(paymentId) => {
                        setRejectionPaymentId(paymentId);
                        setRejectionReason("");
                      }}
                      isReviewing={reviewPayment.isPending}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[#e8ded3] p-6 text-center">
                  <p className="text-sm text-[#887a6d]">
                    No payment records available.
                  </p>
                </div>
              )}

              {rejectionPaymentId && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50/40 p-4">
                  <label className="mb-2 block text-xs font-semibold text-[#51483f]">
                    Reason for rejecting this payment
                  </label>

                  <textarea
                    value={rejectionReason}
                    onChange={(event) =>
                      setRejectionReason(event.target.value)
                    }
                    rows={3}
                    placeholder="Enter the reason for rejection..."
                    className="w-full resize-none rounded-lg border border-[#e8ded3] bg-white/30/30 p-3 text-sm text-[#29251f] outline-none focus:border-[#9b654b]"
                  />

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleRejectPayment}
                      disabled={
                        !rejectionReason.trim() ||
                        reviewPayment.isPending
                      }
                      className="rounded-lg bg-red-600 px-4 py-2.5 text-xs font-medium text-white disabled:opacity-50"
                    >
                      {reviewPayment.isPending
                        ? "Processing..."
                        : "Confirm rejection"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setRejectionPaymentId(null);
                        setRejectionReason("");
                      }}
                      className="rounded-lg border border-[#e8ded3] bg-white/30/30 px-4 py-2.5 text-xs text-[#51483f]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </Section>
          </div>

          {/* Right sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-6">
            {/* Financial summary */}
            {financial && (
              <section className="rounded-2xl border border-[#eee7df] bg-white/30/30 p-5">
                <h2 className="text-base font-semibold text-[#29251f]">
                  Financial summary
                </h2>

                <p className="mt-1 text-xs text-[#887a6d]">
                  Booking costs and payment balance.
                </p>

                <div className="mt-5 space-y-1">
                  <DetailRow
                    label="Original shoot cost"
                    value={formatCurrency(financial.originalShootCost)}
                  />
                  <DetailRow
                    label="Initial deposit required"
                    value={formatCurrency(financial.initialDepositRequired)}
                  />
                  <DetailRow
                    label="Total paid and approved"
                    value={formatCurrency(financial.totalPaidApproved)}
                  />
                  <DetailRow
                    label="Remaining shoot balance"
                    value={formatCurrency(financial.remainingShootBalance)}
                  />
                  <DetailRow
                    label="Included photo allowance"
                    value={financial.includedPhotoAllowance}
                  />
                  <DetailRow
                    label="Additional photos"
                    value={financial.additionalPhotoCount}
                  />
                  <DetailRow
                    label="Additional photo rate"
                    value={formatCurrency(financial.additionalPhotoRate)}
                  />
                  <DetailRow
                    label="Additional photo charges"
                    value={formatCurrency(financial.additionalPhotoCharges)}
                  />
                  <DetailRow
                    label="Additional photo balance"
                    value={formatCurrency(financial.additionalPhotoBalance)}
                  />
                  <DetailRow
                    label="Total booking cost"
                    value={formatCurrency(financial.totalBookingCost)}
                  />
                </div>

                <div className="mt-4 rounded-xl bg-[#f7f0e8] p-4">
                  <p className="text-xs text-[#887a6d]">
                    Total outstanding
                  </p>
                  <p className="mt-1 text-2xl font-semibold text-[#9b654b]">
                    {formatCurrency(financial.totalOutstanding)}
                  </p>
                </div>
              </section>
            )}

            {/* Booking status */}
            <section className="rounded-2xl border border-[#eee7df] bg-white/30/30 p-5">
              <h2 className="text-base font-semibold text-[#29251f]">
                Booking status
              </h2>

              <p className="mt-1 text-xs text-[#887a6d]">
                Update the progress of this booking.
              </p>

              <div className="mt-4">
                <StatusBadge status={booking.status} />
              </div>

              <label className="mb-2 mt-5 block text-xs font-medium text-[#51483f]">
                Change status
              </label>

              <select
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as StudioBookingStatus)
                }
                className="w-full rounded-lg border border-[#e8ded3] bg-white/30/30 px-3 py-3 text-sm text-[#51483f] outline-none focus:border-[#9b654b]"
              >
                <option value="pending_review">Pending review</option>
                <option value="in_progress">In progress</option>
                <option value="completed">Completed</option>
              </select>

              <button
                type="button"
                onClick={handleStatusUpdate}
                disabled={
                  status === booking.status || updateStatus.isPending
                }
                className="mt-3 w-full rounded-lg bg-[#72513e] px-4 py-3 text-xs font-medium text-white transition hover:bg-[#5d4031] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {updateStatus.isPending ? "Saving..." : "Update status"}
              </button>
            </section>

            {/* Booking metadata */}
            <section className="rounded-2xl border border-[#eee7df] bg-white/30/30 p-5">
              <h2 className="text-sm font-semibold text-[#29251f]">
                Booking information
              </h2>

              <div className="mt-3">
                <DetailRow
                  label="Booking reference"
                  value={booking.bookingReference}
                />
                <DetailRow
                  label="Booking ID"
                  value={
                    <span className="break-all text-[10px]">
                      {booking.id}
                    </span>
                  }
                />
                <DetailRow
                  label="Created"
                  value={formatDateTime(booking.createdAt)}
                />
                <DetailRow
                  label="Last updated"
                  value={formatDateTime(booking.updatedAt)}
                />
              </div>
            </section>

            {/* Upload photos */}
            <Link
              to={`/bookings/${booking.id}`}
              className="block rounded-xl border border-[#9b654b] bg-white/30/30 px-4 py-3 text-center text-xs font-semibold text-[#9b654b] transition hover:bg-[#f8f1eb]"
            >
              Open booking / upload photos
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default BookingDetailsPage;
