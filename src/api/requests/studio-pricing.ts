
import { apiGet, apiPost, apiPatch, apiDelete } from "../clients";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// ============================================
// TYPES
// ============================================

export interface StudioPricingInclusion {
  id: string;
  name: string;
  description: string | null;
  sortOrder: number;
}

export interface StudioPricingInclusionInput {
  id?: string;
  name: string;
  description?: string | null;
  sortOrder?: number;
}

export interface StudioPricingAddon {
  id: string;
  serviceId: string;
  pricingOptionId: string | null;
  packageId: string | null;
  name: string;
  description: string | null;
  price: number;
  isActive: boolean;
  sortOrder: number;
}

export interface StudioPricingPackage {
  id: string;
  pricingOptionId: string;
  name: string;
  slug: string | null;
  description: string | null;
  outfitCount: number | null;
  price: number;
  includedSoftCopyCount: number;
  inclusions: StudioPricingInclusion[];
  addons: StudioPricingAddon[];
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface StudioPricingOption {
  id: string;
  serviceId: string;
  name: string;
  slug: string | null;
  description: string | null;
  packages: StudioPricingPackage[];
  addons: StudioPricingAddon[];
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateStudioPricingOptionInput {
  name: string;
  slug?: string | null;
  description?: string | null;
  isActive?: boolean;
  sortOrder?: number;
}

export type UpdateStudioPricingOptionInput =
  Partial<CreateStudioPricingOptionInput>;

export interface CreateStudioPricingPackageInput {
  name: string;
  slug?: string | null;
  description?: string | null;
  outfitCount?: number | null;
  price: number;
  includedSoftCopyCount?: number;
  inclusions?: StudioPricingInclusionInput[];
  isActive?: boolean;
  sortOrder?: number;
}

export type UpdateStudioPricingPackageInput =
  Partial<CreateStudioPricingPackageInput>;

export interface CreateStudioPricingAddonInput {
  name: string;
  description?: string | null;
  price: number;
  pricingOptionId?: string | null;
  packageId?: string | null;
  isActive?: boolean;
  sortOrder?: number;
}

export type UpdateStudioPricingAddonInput =
  Partial<CreateStudioPricingAddonInput>;

export interface PublicStudioPricingPackage extends StudioPricingPackage {
  serviceId: string;
  option: {
    id: string;
    name: string;
    slug: string | null;
  };
}

// ============================================
// QUERY KEYS
// ============================================

export const STUDIO_PRICING_OPTIONS_KEY = ["admin-studio-pricing-options"];
export const STUDIO_PRICING_OPTION_KEY = ["admin-studio-pricing-option"];
export const STUDIO_PRICING_PACKAGES_KEY = ["admin-studio-pricing-packages"];
export const STUDIO_PRICING_ADDONS_KEY = ["admin-studio-pricing-addons"];

export const PUBLIC_STUDIO_PRICING_KEY = ["public-studio-pricing"];

// ============================================
// HELPERS
// ============================================

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong.";

const invalidateAdminPricing = (queryClient: ReturnType<typeof useQueryClient>) => {
  queryClient.invalidateQueries({ queryKey: STUDIO_PRICING_OPTIONS_KEY });
  queryClient.invalidateQueries({ queryKey: STUDIO_PRICING_OPTION_KEY });
  queryClient.invalidateQueries({ queryKey: STUDIO_PRICING_PACKAGES_KEY });
  queryClient.invalidateQueries({ queryKey: STUDIO_PRICING_ADDONS_KEY });
  queryClient.invalidateQueries({ queryKey: PUBLIC_STUDIO_PRICING_KEY });
};

// ============================================
// ADMIN: PRICING OPTIONS
// ============================================

export const getStudioPricingOptions = (serviceId: string) => {
  return apiGet<StudioPricingOption[]>(
    `/api/admin/studio/services/${serviceId}/pricing-options`
  );
};

export const getStudioPricingOption = (id: string) => {
  return apiGet<StudioPricingOption>(
    `/api/admin/studio/pricing-options/${id}`
  );
};

export const createStudioPricingOption = ({
  serviceId,
  payload,
}: {
  serviceId: string;
  payload: CreateStudioPricingOptionInput;
}) => {
  return apiPost(
    `/api/admin/studio/services/${serviceId}/pricing-options`,
    payload
  );
};

export const updateStudioPricingOption = ({
  id,
  payload,
}: {
  id: string;
  payload: UpdateStudioPricingOptionInput;
}) => {
  return apiPatch(`/api/admin/studio/pricing-options/${id}`, payload);
};

export const deleteStudioPricingOption = (id: string) => {
  return apiDelete(`/api/admin/studio/pricing-options/${id}`);
};

// ============================================
// ADMIN: PACKAGES
// ============================================

export const createStudioPricingPackage = ({
  optionId,
  payload,
}: {
  optionId: string;
  payload: CreateStudioPricingPackageInput;
}) => {
  return apiPost(
    `/api/admin/studio/pricing-options/${optionId}/packages`,
    payload
  );
};

export const getStudioPricingPackage = (id: string) => {
  return apiGet<StudioPricingPackage>(
    `/api/admin/studio/pricing-packages/${id}`
  );
};

export const updateStudioPricingPackage = ({
  id,
  payload,
}: {
  id: string;
  payload: UpdateStudioPricingPackageInput;
}) => {
  return apiPatch(`/api/admin/studio/pricing-packages/${id}`, payload);
};

export const deleteStudioPricingPackage = (id: string) => {
  return apiDelete(`/api/admin/studio/pricing-packages/${id}`);
};

// ============================================
// ADMIN: ADD-ONS
// ============================================

export const getStudioPricingAddons = (serviceId: string) => {
  return apiGet<StudioPricingAddon[]>(
    `/api/admin/studio/services/${serviceId}/pricing-addons`
  );
};

export const createStudioPricingAddon = ({
  serviceId,
  payload,
}: {
  serviceId: string;
  payload: CreateStudioPricingAddonInput;
}) => {
  return apiPost(
    `/api/admin/studio/services/${serviceId}/pricing-addons`,
    payload
  );
};

export const updateStudioPricingAddon = ({
  id,
  payload,
}: {
  id: string;
  payload: UpdateStudioPricingAddonInput;
}) => {
  return apiPatch(`/api/admin/studio/pricing-addons/${id}`, payload);
};

export const deleteStudioPricingAddon = (id: string) => {
  return apiDelete(`/api/admin/studio/pricing-addons/${id}`);
};

// ============================================
// PUBLIC: BOOKING PRICING
// ============================================

export const getPublicStudioPricingOption = ({
  serviceSlug,
  identifier,
}: {
  serviceSlug: string;
  identifier: string;
}) => {
  return apiGet<StudioPricingOption>(
    `/api/studio/services/${serviceSlug}/pricing-options/${identifier}`
  );
};

export const getPublicStudioPricingPackage = ({
  serviceSlug,
  optionIdentifier,
  identifier,
}: {
  serviceSlug: string;
  optionIdentifier: string;
  identifier: string;
}) => {
  return apiGet<PublicStudioPricingPackage>(
    `/api/studio/services/${serviceSlug}/pricing-options/${optionIdentifier}/packages/${identifier}`
  );
};

// ============================================
// REACT QUERY: ADMIN OPTIONS
// ============================================

export const useStudioPricingOptions = (serviceId: string) => {
  return useQuery({
    queryKey: [...STUDIO_PRICING_OPTIONS_KEY, serviceId],
    queryFn: () => getStudioPricingOptions(serviceId),
    enabled: !!serviceId,
  });
};

export const useStudioPricingOption = (id: string) => {
  return useQuery({
    queryKey: [...STUDIO_PRICING_OPTION_KEY, id],
    queryFn: () => getStudioPricingOption(id),
    enabled: !!id,
  });
};

// ============================================
// REACT QUERY: ADMIN PACKAGES
// ============================================

export const useStudioPricingPackage = (id: string) => {
  return useQuery({
    queryKey: [...STUDIO_PRICING_PACKAGES_KEY, id],
    queryFn: () => getStudioPricingPackage(id),
    enabled: !!id,
  });
};

// ============================================
// REACT QUERY: ADMIN ADD-ONS
// ============================================

export const useStudioPricingAddons = (serviceId: string) => {
  return useQuery({
    queryKey: [...STUDIO_PRICING_ADDONS_KEY, serviceId],
    queryFn: () => getStudioPricingAddons(serviceId),
    enabled: !!serviceId,
  });
};

// ============================================
// REACT QUERY: PUBLIC PRICING
// ============================================

export const usePublicStudioPricingOption = ({
  serviceSlug,
  identifier,
}: {
  serviceSlug: string;
  identifier: string;
}) => {
  return useQuery({
    queryKey: [
      ...PUBLIC_STUDIO_PRICING_KEY,
      serviceSlug,
      identifier,
    ],
    queryFn: () =>
      getPublicStudioPricingOption({ serviceSlug, identifier }),
    enabled: !!serviceSlug && !!identifier,
  });
};

export const usePublicStudioPricingPackage = ({
  serviceSlug,
  optionIdentifier,
  identifier,
}: {
  serviceSlug: string;
  optionIdentifier: string;
  identifier: string;
}) => {
  return useQuery({
    queryKey: [
      ...PUBLIC_STUDIO_PRICING_KEY,
      serviceSlug,
      optionIdentifier,
      identifier,
    ],
    queryFn: () =>
      getPublicStudioPricingPackage({
        serviceSlug,
        optionIdentifier,
        identifier,
      }),
    enabled: !!serviceSlug && !!optionIdentifier && !!identifier,
  });
};

// ============================================
// MUTATIONS: PRICING OPTIONS
// ============================================

export const useCreateStudioPricingOption = (options?: {
  onSuccess?: () => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createStudioPricingOption,
    onSuccess: () => {
      invalidateAdminPricing(queryClient);
      toast.success("Pricing option created");
      options?.onSuccess?.();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};

export const useUpdateStudioPricingOption = (options?: {
  onSuccess?: () => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateStudioPricingOption,
    onSuccess: () => {
      invalidateAdminPricing(queryClient);
      toast.success("Pricing option updated");
      options?.onSuccess?.();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};

export const useDeleteStudioPricingOption = (options?: {
  onSuccess?: () => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteStudioPricingOption,
    onSuccess: () => {
      invalidateAdminPricing(queryClient);
      toast.success("Pricing option deleted");
      options?.onSuccess?.();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};

// ============================================
// MUTATIONS: PACKAGES
// ============================================

export const useCreateStudioPricingPackage = (options?: {
  onSuccess?: () => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createStudioPricingPackage,
    onSuccess: () => {
      invalidateAdminPricing(queryClient);
      toast.success("Package created");
      options?.onSuccess?.();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};

export const useUpdateStudioPricingPackage = (options?: {
  onSuccess?: () => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateStudioPricingPackage,
    onSuccess: () => {
      invalidateAdminPricing(queryClient);
      toast.success("Package updated");
      options?.onSuccess?.();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};

export const useDeleteStudioPricingPackage = (options?: {
  onSuccess?: () => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteStudioPricingPackage,
    onSuccess: () => {
      invalidateAdminPricing(queryClient);
      toast.success("Package deleted");
      options?.onSuccess?.();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};

// ============================================
// MUTATIONS: ADD-ONS
// ============================================

export const useCreateStudioPricingAddon = (options?: {
  onSuccess?: () => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createStudioPricingAddon,
    onSuccess: () => {
      invalidateAdminPricing(queryClient);
      toast.success("Add-on created");
      options?.onSuccess?.();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};

export const useUpdateStudioPricingAddon = (options?: {
  onSuccess?: () => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateStudioPricingAddon,
    onSuccess: () => {
      invalidateAdminPricing(queryClient);
      toast.success("Add-on updated");
      options?.onSuccess?.();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};

export const useDeleteStudioPricingAddon = (options?: {
  onSuccess?: () => void;
}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteStudioPricingAddon,
    onSuccess: () => {
      invalidateAdminPricing(queryClient);
      toast.success("Add-on deleted");
      options?.onSuccess?.();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
};
