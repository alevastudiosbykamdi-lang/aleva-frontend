
import { useEffect, useState } from "react";
import {
  useAdminStudioBooking,
  useReviewAdminStudioPayment,
  useUpdateAdminStudioBookingStatus,
  type StudioAdminBooking,
  type StudioBookingStatus,
  type StudioAdminPayment,
} from "@/api/requests/bookings";
import { AppDrawer } from "@/components/shared/drawer/DataDrawer";

interface BookingDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: StudioAdminBooking | null;
}

const formatCurrency = (amount: number | null | undefined) =>
  `₦${(amount ?? 0).toLocaleString("en-NG")}`;

const formatDate = (date: string | null | undefined) =>
  date
    ? new Date(date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";

const formatStatus = (status: string) =>
  status.replaceAll("_", " ");

const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) => (
  <div className="flex items-start justify-between gap-4 border-b border-[#eee7df] py-3 last:border-0">
    <span className="text-xs text-[#887a6d]">{label}</span>
    <span className="max-w-[65%] text-right text-xs font-medium text-[#2c2825]">
      {value || "—"}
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
  onApprove: (paymentId: string) => void;
  onReject: (paymentId: string) => void;
  isReviewing: boolean;
}) => (
  <div className="rounded-xl border border-[#e8ded3] p-4">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-semibold capitalize text-[#2c2825]">
          {payment.method.replaceAll("_", " ")}
        </p>
        <p className="mt-1 break-all text-[11px] text-[#887a6d]">
          Ref: {payment.reference}
        </p>
      </div>

      <span className="rounded-full bg-[#f5eee7] px-3 py-1 text-[10px] capitalize text-[#8b5e46]">
        {formatStatus(payment.paymentStatus)}
      </span>
    </div>

    <div className="mt-3 space-y-1">
      <DetailRow label="Amount" value={formatCurrency(payment.amount)} />
      <DetailRow label="Submitted" value={formatDate(payment.submittedAt)} />
      <DetailRow label="Reviewed" value={formatDate(payment.reviewedAt)} />
      <DetailRow
        label="Reviewed by"
        value={payment.reviewedBy?.fullName || "—"}
      />
    </div>

    {payment.receiptUrl && (
      <a
        href={payment.receiptUrl}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-block text-xs font-medium text-[#9b654b] underline underline-offset-4"
      >
        View payment receipt
      </a>
    )}

    {payment.paymentRejectionReason && (
      <div className="mt-3 rounded-lg bg-red-50 p-3">
        <p className="text-[11px] font-medium text-red-700">
          Rejection reason
        </p>
        <p className="mt-1 text-xs text-red-600">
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
            className="rounded-lg bg-[#72513e] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#5d4031] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Approve payment
          </button>

          <button
            type="button"
            disabled={isReviewing}
            onClick={() => onReject(payment.id)}
            className="rounded-lg border border-red-200 px-4 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Reject payment
          </button>
        </div>
      )}
  </div>
);

export default function BookingDrawer({
  open,
  onOpenChange,
  booking,
}: BookingDrawerProps) {
  const bookingId = booking?.id ?? "";

  const { data: bookingDetails, isLoading, isError } =
    useAdminStudioBooking(bookingId);

  const updateStatus = useUpdateAdminStudioBookingStatus();
  const reviewPayment = useReviewAdminStudioPayment();

  const activeBooking = bookingDetails ?? booking;

  const [status, setStatus] = useState<StudioBookingStatus>(
    booking?.status ?? "pending_review",
  );
  const [rejectionPaymentId, setRejectionPaymentId] = useState<string | null>(
    null,
  );
  const [rejectionReason, setRejectionReason] = useState("");

  useEffect(() => {
    if (!open) return;

    setStatus(activeBooking?.status ?? "pending_review");
    setRejectionPaymentId(null);
    setRejectionReason("");
  }, [open, activeBooking?.id, activeBooking?.status]);

  const handleStatusUpdate = () => {
    if (!activeBooking) return;

    updateStatus.mutate(
      {
        id: activeBooking.id,
        payload: { status },
      },
      {
        onSuccess: () => onOpenChange(false),
      },
    );
  };

  const handleApprovePayment = (paymentId: string) => {
    if (!activeBooking) return;

    reviewPayment.mutate(
      {
        id: activeBooking.id,
        payload: {
          paymentStatus: "paid",
          paymentId,
        },
      },
    );
  };

  const handleRejectPayment = () => {
    if (!activeBooking || !rejectionPaymentId) return;

    const reason = rejectionReason.trim();

    if (!reason) return;

    reviewPayment.mutate(
      {
        id: activeBooking.id,
        payload: {
          paymentStatus: "rejected",
          paymentId: rejectionPaymentId,
          paymentRejectionReason: reason,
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

  const payments =
    activeBooking?.payments?.length
      ? activeBooking.payments
      : activeBooking?.payment
        ? [activeBooking.payment]
        : [];

  return (
    <AppDrawer
      open={open}
      onOpenChange={onOpenChange}
      title="Booking Details"
      width="w-[520px] lg:max-w-[520px]!"
    >
      {!bookingId ? (
        <div className="p-5 text-sm text-[#887a6d]">
          Select a booking to view its details.
        </div>
      ) : isLoading && !activeBooking ? (
        <div className="p-5 text-sm text-[#887a6d]">
          Loading booking details...
        </div>
      ) : isError && !activeBooking ? (
        <div className="p-5 text-sm text-red-600">
          Unable to load booking details. Please close and reopen the drawer.
        </div>
      ) : activeBooking ? (
        <div className="space-y-6 overflow-y-auto px-5 pb-8">
          <section>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-[#887a6d]">Booking reference</p>
                <h3 className="mt-1 text-lg font-semibold text-[#2c2825]">
                  #{activeBooking.id.slice(0, 8).toUpperCase()}
                </h3>
              </div>

              <span className="rounded-full bg-[#f5eee7] px-3 py-1 text-[10px] capitalize text-[#8b5e46]">
                {formatStatus(activeBooking.status)}
              </span>
            </div>
            <p className="mt-2 text-[11px] text-[#887a6d]">
              Submitted {formatDate(activeBooking.submittedAt)}
            </p>
          </section>

          <section>
            <h4 className="mb-2 text-sm font-semibold text-[#2c2825]">
              Customer information
            </h4>
            <div className="rounded-xl border border-[#e8ded3] px-4">
              <DetailRow
                label="Full name"
                value={activeBooking.customer.fullName}
              />
              <DetailRow
                label="Email"
                value={activeBooking.customer.email}
              />
              <DetailRow
                label="Phone"
                value={activeBooking.customer.phone || activeBooking.phoneNumber}
              />
            </div>
          </section>

          <section>
            <h4 className="mb-2 text-sm font-semibold text-[#2c2825]">
              Booking information
            </h4>
            <div className="rounded-xl border border-[#e8ded3] px-4">
              <DetailRow
                label="Service"
                value={activeBooking.service?.name}
              />
              <DetailRow
                label="Booking date"
                value={formatDate(activeBooking.schedule?.date)}
              />
              <DetailRow
                label="Start time"
                value={activeBooking.schedule?.startTime}
              />
              <DetailRow
                label="End time"
                value={activeBooking.schedule?.endTime}
              />
              <DetailRow
                label="Preferred location"
                value={activeBooking.preferredLocation}
              />
              <DetailRow
                label="Number of people"
                value={activeBooking.numberOfPeople}
              />
            </div>
          </section>

          <section>
            <h4 className="mb-2 text-sm font-semibold text-[#2c2825]">
              Booking items
            </h4>
            <div className="space-y-3">
              {activeBooking.items.map((item, index) => (
                <div
                  key={`${item.originalId}-${index}`}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[#e8ded3] p-3"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-14 w-14 rounded-lg object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#2c2825]">
                        {item.name}
                      </p>
                      <p className="mt-1 text-[10px] capitalize text-[#887a6d]">
                        {item.itemType.replaceAll("_", " ")} · Qty {item.quantity}
                      </p>
                    </div>
                  </div>
                  <p className="shrink-0 text-xs font-medium text-[#2c2825]">
                    {formatCurrency(item.subtotal)}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-between border-t border-[#e8ded3] pt-3">
              <span className="text-xs font-semibold text-[#51483f]">
                Booking total
              </span>
              <span className="text-sm font-semibold text-[#2c2825]">
                {formatCurrency(activeBooking.total)}
              </span>
            </div>
          </section>

          {activeBooking.inspirations.length > 0 && (
            <section>
              <h4 className="mb-2 text-sm font-semibold text-[#2c2825]">
                Selected inspirations
              </h4>
              <div className="grid grid-cols-2 gap-3">
                {activeBooking.inspirations.map((inspiration) => (
                  <div key={inspiration.id}>
                    <img
                      src={inspiration.imageUrl}
                      alt={inspiration.title}
                      className="h-32 w-full rounded-lg object-cover"
                    />
                    <p className="mt-1 text-xs font-medium text-[#51483f]">
                      {inspiration.title}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(activeBooking.specialRequests || activeBooking.additionalNotes) && (
            <section>
              <h4 className="mb-2 text-sm font-semibold text-[#2c2825]">
                Additional information
              </h4>
              <div className="rounded-xl border border-[#e8ded3] p-4">
                {activeBooking.specialRequests && (
                  <div className="mb-3">
                    <p className="text-[11px] text-[#887a6d]">
                      Special requests
                    </p>
                    <p className="mt-1 text-xs text-[#51483f]">
                      {activeBooking.specialRequests}
                    </p>
                  </div>
                )}
                {activeBooking.additionalNotes && (
                  <div>
                    <p className="text-[11px] text-[#887a6d]">
                      Additional notes
                    </p>
                    <p className="mt-1 text-xs text-[#51483f]">
                      {activeBooking.additionalNotes}
                    </p>
                  </div>
                )}
              </div>
            </section>
          )}

          <section>
            <h4 className="mb-2 text-sm font-semibold text-[#2c2825]">
              Payment history
            </h4>

            {payments.length ? (
              <div className="space-y-3">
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
              <p className="rounded-xl border border-[#e8ded3] p-4 text-xs text-[#887a6d]">
                No payment records available.
              </p>
            )}

            {rejectionPaymentId && (
              <div className="mt-3 rounded-xl border border-red-200 p-4">
                <label className="mb-2 block text-xs font-medium text-[#51483f]">
                  Reason for rejecting this payment
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(event) => setRejectionReason(event.target.value)}
                  rows={3}
                  placeholder="Enter the reason for rejection..."
                  className="w-full resize-none rounded-lg border border-[#e8ded3] p-3 text-xs text-[#2c2825] outline-none focus:border-[#9b654b]"
                />

                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={handleRejectPayment}
                    disabled={!rejectionReason.trim() || reviewPayment.isPending}
                    className="rounded-lg bg-red-600 px-4 py-2 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Confirm rejection
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRejectionPaymentId(null);
                      setRejectionReason("");
                    }}
                    className="rounded-lg border border-[#e8ded3] px-4 py-2 text-xs text-[#51483f]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </section>

          {activeBooking.financialSummary && (
            <section>
              <h4 className="mb-2 text-sm font-semibold text-[#2c2825]">
                Financial summary
              </h4>
              <div className="rounded-xl border border-[#e8ded3] px-4">
                <DetailRow
                  label="Initial deposit"
                  value={formatCurrency(
                    activeBooking.financialSummary.initialDepositRequired,
                  )}
                />
                <DetailRow
                  label="Total paid"
                  value={formatCurrency(
                    activeBooking.financialSummary.totalPaidApproved,
                  )}
                />
                <DetailRow
                  label="Remaining shoot balance"
                  value={formatCurrency(
                    activeBooking.financialSummary.remainingShootBalance,
                  )}
                />
                <DetailRow
                  label="Additional photo charges"
                  value={formatCurrency(
                    activeBooking.financialSummary.additionalPhotoCharges,
                  )}
                />
                <DetailRow
                  label="Total outstanding"
                  value={formatCurrency(
                    activeBooking.financialSummary.totalOutstanding,
                  )}
                />
              </div>
            </section>
          )}

          <section>
            <h4 className="mb-2 text-sm font-semibold text-[#2c2825]">
              Update booking status
            </h4>
            <div className="flex gap-2">
              <select
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as StudioBookingStatus)
                }
                className="min-w-0 flex-1 rounded-lg border border-[#e8ded3] bg-white px-3 py-2 text-xs text-[#51483f] outline-none focus:border-[#9b654b]"
              >
                <option value="pending_review">Pending review</option>
                <option value="in_progress">In progress</option>
                <option value="completed">Completed</option>
              </select>

              <button
                type="button"
                onClick={handleStatusUpdate}
                disabled={
                  status === activeBooking.status || updateStatus.isPending
                }
                className="rounded-lg bg-[#72513e] px-4 py-2 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {updateStatus.isPending ? "Saving..." : "Update status"}
              </button>
            </div>
          </section>

      <a
  href={`/bookings/${activeBooking.id}`}
  className="block w-full rounded-lg border border-[#9b654b] px-4 py-3 text-center text-xs font-medium text-[#9b654b] transition hover:bg-[#f8f1eb]"
>
  Open booking / upload photos
</a>
        </div>
      ) : null}
    </AppDrawer>
  );
}
