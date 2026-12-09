



import { apiGet, apiPatch } from "../clients";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export type StudioBookingStatus =
  | "pending_review"
  | "in_progress"
  | "completed";

export type StudioPaymentStatus =
  | "unpaid"
  | "initializing"
  | "pending"
  | "pending_approval"
  | "paid"
  | "rejected"
  | "failed";

  export interface StudioAdminMood {
  id: string;
  name: string;
  imageUrl: string | null;
}
export interface StudioBookingFilters {
  status?: StudioBookingStatus;
  paymentStatus?: StudioPaymentStatus;
  serviceId?: string;
  date?: string;
  from?: string;
  to?: string;
  q?: string;
}

export interface StudioAdminBookingItem {
  itemType: "studio_service" | "inspiration" | "makeup" | "additional_photos";
  originalId: string;
  slug: string | null;
  name: string;
  description: string | null;
  tagline: string | null;
  imageUrl: string | null;
  imagePublicId: string | null;
  images: string[];
  kind: "photo_inspiration" | "makeup_look" | null;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  durationMinutes: number | null;
  estimatedPhotoCount: number | null;
}

export interface StudioAdminPayment {
  id: string;
  paymentType: "studio";
  method: "bank_transfer" | "paystack";
  reference: string;
  amount: number;
  paymentStatus: StudioPaymentStatus;
  receiptUrl: string | null;
  receiptPublicId: string | null;
  submittedAt: string | null;
  approvedAt: string | null;
  accessCode: string | null;
  authorizationUrl: string | null;
  paymentRejectionReason: string | null;
  reviewedBy: {
    id: string;
    fullName: string | null;
  } | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StudioBookingFinancialSummary {
  originalShootCost: number;
  initialDepositRequired: number;
  totalPaidApproved: number;
  remainingShootBalance: number;
  includedPhotoAllowance: number;
  additionalPhotoCount: number;
  additionalPhotoRate: number;
  additionalPhotoCharges: number;
  additionalPhotoBalance: number;
  totalBookingCost: number;
  totalOutstanding: number;
}

export interface StudioAdminBooking {
  id: string;
  status: StudioBookingStatus;
  bookingReference:string;
  submittedAt: string | null;
  items: StudioAdminBookingItem[];
  total: number | null;
  makeupSchedule: {
    startDate: string;
    startTime: string;
    endDate: string;
    endTime: string;
  } | null;
  payment: StudioAdminPayment | null;
  payments: StudioAdminPayment[];
  financialSummary: StudioBookingFinancialSummary | null;
  email: string | null;
  phoneNumber: string | null;
  customer: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
  };
  service: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    tagline: string | null;
    startingPrice: number | null;
    durationMinutes: number | null;
    estimatedPhotoCount: number | null;
    coverImageUrl: string | null;
  } | null;
  schedule: {
    dateId: string | null;
    date: string | null;
    slotId: string | null;
    startTime: string | null;
    endTime: string | null;
  } | null;
  preferredLocation: string | null;
  numberOfPeople: number | null;
  specialRequests: string | null;
  additionalNotes: string | null;
  inspirations: Array<{
    id: string;
    title: string;
    imageUrl: string;
    kind: "photo_inspiration" | "makeup_look";
    configuredPrice: number | null;
    makeupPriceSnapshot: number | null;
  }>;
    moods: StudioAdminMood[];

  createdAt: string;
  updatedAt: string;
}

export const STUDIO_BOOKINGS_KEY = ["admin-studio-bookings"];

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong.";

export const getAdminStudioBookings = (filters?: StudioBookingFilters) => {
  const params = new URLSearchParams();

  if (filters?.status) params.set("status", filters.status);
  if (filters?.paymentStatus) params.set("paymentStatus", filters.paymentStatus);
  if (filters?.serviceId) params.set("serviceId", filters.serviceId);
  if (filters?.date) params.set("date", filters.date);
  if (filters?.from) params.set("from", filters.from);
  if (filters?.to) params.set("to", filters.to);
  if (filters?.q) params.set("q", filters.q);

  const query = params.toString();

  return apiGet<StudioAdminBooking[]>(
    `/api/admin/studio/bookings${query ? `?${query}` : ""}`,
  );
};

export const getAdminStudioBookingById = (id: string) =>
  apiGet<StudioAdminBooking>(`/api/admin/studio/bookings/${id}`);

export const updateAdminStudioBookingStatus = (
  id: string,
  payload: { status: StudioBookingStatus },
) => apiPatch<StudioAdminBooking>(`/api/admin/studio/bookings/${id}/status`, payload);

export type ReviewStudioPaymentPayload =
  | {
      paymentStatus: "paid";
      paymentId?: string;
    }
  | {
      paymentStatus: "rejected";
      paymentId?: string;
      paymentRejectionReason: string;
    };

export const reviewAdminStudioPayment = (
  id: string,
  payload: ReviewStudioPaymentPayload,
) => apiPatch<StudioAdminBooking>(`/api/admin/studio/bookings/${id}/payment`, payload);

export const useAdminStudioBookings = (filters?: StudioBookingFilters) =>
  useQuery({
    queryKey: [...STUDIO_BOOKINGS_KEY, filters],
    queryFn: () => getAdminStudioBookings(filters),
  });

export const useAdminStudioBooking = (id: string) =>
  useQuery({
    queryKey: [...STUDIO_BOOKINGS_KEY, id],
    queryFn: () => getAdminStudioBookingById(id),
    enabled: !!id,
  });

export const useUpdateAdminStudioBookingStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: { status: StudioBookingStatus };
    }) => updateAdminStudioBookingStatus(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STUDIO_BOOKINGS_KEY });
      toast.success("Booking status updated successfully");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};

export const useReviewAdminStudioPayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ReviewStudioPaymentPayload;
    }) => reviewAdminStudioPayment(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STUDIO_BOOKINGS_KEY });
      toast.success("Payment review submitted successfully");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};
