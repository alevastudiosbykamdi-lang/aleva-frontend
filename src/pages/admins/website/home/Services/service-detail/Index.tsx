
import { useEffect, useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Plus,
  Trash2,
  Pencil,
  Loader2,
  ArrowLeft,
} from "lucide-react";

import ImageUploader from "@/components/shared/ImageUploader";
import { BreakTextarea } from "@/components/shared/BreakTextArea";

import {
  type StudioService,
  type StudioServiceMood,
  type ServiceMoodPayload,
  type CreateStudioServicePayload,
  useStudioService,
  useStudioServices,
  useCreateStudioService,
  useUpdateStudioService,
  STUDIO_SERVICES_KEY,
} from "@/api/requests/services";

import { type StudioMood, useStudioMoods } from "@/api/requests/mood";

import {
  type StudioPricingOption,
  type StudioPricingPackage,
  type StudioPricingAddon,
  type StudioPricingInclusionInput,
  type CreateStudioPricingOptionInput,
  type CreateStudioPricingPackageInput,
  type CreateStudioPricingAddonInput,
  useStudioPricingOptions,
  useStudioPricingAddons,
  useCreateStudioPricingOption,
  useUpdateStudioPricingOption,
  useDeleteStudioPricingOption,
  useCreateStudioPricingPackage,
  useUpdateStudioPricingPackage,
  useDeleteStudioPricingPackage,
  useCreateStudioPricingAddon,
  useUpdateStudioPricingAddon,
  useDeleteStudioPricingAddon,
} from "@/api/requests/studio-pricing";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { slugify } from "@/utils/getSlug";
import { validateStudioService } from "@/utils/validateStudioService";

interface SelectedServiceMood {
  mood: Pick<StudioServiceMood, "id" | "name" | "slug" | "imageUrl">;
  additionalPrice: string;
}

type AddonScope = "service" | "option" | "package";

const labelClass =
  "mb-2 block text-[10px] font-semibold uppercase tracking-[0.13em] text-[#887a6d]";

const inputClass =
  "w-full border border-[#ddd4c5] bg-white px-3 py-2.5 text-sm text-[#29251f] outline-none transition focus:border-[#9b654b] disabled:cursor-not-allowed disabled:opacity-50";

const primaryButton =
  "inline-flex items-center justify-center gap-2 bg-[#29251f] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#453b32] disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 border border-[#d5c8b7] bg-white px-4 py-2.5 text-xs font-medium text-[#29251f] transition hover:bg-[#f7f0e8] disabled:opacity-50";

const dangerButton =
  "inline-flex items-center justify-center gap-2 border border-[#e7cfc7] px-3 py-2.5 text-xs text-[#a34d3b] hover:bg-[#fbefec] disabled:opacity-50";

const toNumberOrNull = (value: string) =>
  value.trim() === "" ? null : Number(value);

const formatPrice = (price: number) =>
  `₦${Number(price || 0).toLocaleString("en-NG")}`;

const generateSlug = () => crypto.randomUUID();

const Field = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <div>
    <label className={labelClass}>{label}</label>
    {children}
  </div>
);

const SectionHeading = ({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) => (
  <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
    <div>
      <h2 className="font-serif text-xl text-[#29251f]">{title}</h2>
      {description && (
        <p className="mt-1 text-xs text-[#887a6d]">{description}</p>
      )}
    </div>
    {action}
  </div>
);

const EmptyState = ({ children }: { children: ReactNode }) => (
  <div className="border border-dashed border-[#d5c8b7] bg-white/40 px-5 py-8 text-center text-xs text-[#887a6d]">
    {children}
  </div>
);

const StudioServiceEditorPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const isEditing = Boolean(id);

  // Service queries
  const { data: service, isLoading: serviceLoading } = useStudioService(
    id || ""
  );
  const { data: services = [] } = useStudioServices();
  const { data: moods = [], isLoading: moodsLoading } = useStudioMoods();

  const createServiceMutation = useCreateStudioService();
  const updateServiceMutation = useUpdateStudioService();

  // Pricing queries
  const { data: pricingOptions = [], isLoading: pricingLoading } =
    useStudioPricingOptions(id || "");

  const { data: pricingAddons = [], isLoading: addonsLoading } =
    useStudioPricingAddons(id || "");

  // Pricing mutations
  const createOptionMutation = useCreateStudioPricingOption();
  const updateOptionMutation = useUpdateStudioPricingOption();
  const deleteOptionMutation = useDeleteStudioPricingOption();

  const createPackageMutation = useCreateStudioPricingPackage();
  const updatePackageMutation = useUpdateStudioPricingPackage();
  const deletePackageMutation = useDeleteStudioPricingPackage();

  const createAddonMutation = useCreateStudioPricingAddon();
  const updateAddonMutation = useUpdateStudioPricingAddon();
  const deleteAddonMutation = useDeleteStudioPricingAddon();

  // Service state
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [startingPrice, setStartingPrice] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("");
  const [estimatedPhotoCount, setEstimatedPhotoCount] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);

  const [preview, setPreview] = useState<string | null>(null);
  const [coverImagePublicId, setCoverImagePublicId] = useState<string | null>(
    null
  );
  const [uploading, setUploading] = useState(false);

  const [selectedMoods, setSelectedMoods] = useState<
    Record<string, SelectedServiceMood>
  >({});

  const [serviceInitialized, setServiceInitialized] = useState(false);

  // Rate category dialog state
  const [optionDialogOpen, setOptionDialogOpen] = useState(false);
  const [editingOptionId, setEditingOptionId] = useState<string | null>(null);
  const [optionName, setOptionName] = useState("");
  const [optionDescription, setOptionDescription] = useState("");
  const [optionSortOrder, setOptionSortOrder] = useState("0");
  const [optionActive, setOptionActive] = useState(true);

  // Package dialog state
  const [packageDialogOpen, setPackageDialogOpen] = useState(false);
  const [editingPackageId, setEditingPackageId] = useState<string | null>(null);
  const [packageOptionId, setPackageOptionId] = useState("");
  const [packageDescription, setPackageDescription] = useState("");
  const [packageOutfitCount, setPackageOutfitCount] = useState("");
  const [packagePrice, setPackagePrice] = useState("");
  const [packageSoftCopies, setPackageSoftCopies] = useState("0");
  const [packageSortOrder, setPackageSortOrder] = useState("0");
  const [packageActive, setPackageActive] = useState(true);
  const [packageInclusions, setPackageInclusions] = useState<
    StudioPricingInclusionInput[]
  >([]);

  // Add-on dialog state
  const [addonDialogOpen, setAddonDialogOpen] = useState(false);
  const [editingAddonId, setEditingAddonId] = useState<string | null>(null);
  const [addonName, setAddonName] = useState("");
  const [addonDescription, setAddonDescription] = useState("");
  const [addonPrice, setAddonPrice] = useState("");
  const [addonScope, setAddonScope] = useState<AddonScope>("service");
  const [addonOptionId, setAddonOptionId] = useState("");
  const [addonPackageId, setAddonPackageId] = useState("");
  const [addonSortOrder, setAddonSortOrder] = useState("0");
  const [addonActive, setAddonActive] = useState(true);

  // Populate service
  useEffect(() => {
    if (!isEditing) {
      setServiceInitialized(true);
      return;
    }

    if (!service) return;

    setName(service.name);
    setSlug(service.slug);
    setSlugTouched(true);
    setTagline(service.tagline ?? "");
    setDescription(service.description ?? "");
    setStartingPrice(
      service.startingPrice === null ? "" : String(service.startingPrice)
    );
    setDurationMinutes(
      service.durationMinutes === null ? "" : String(service.durationMinutes)
    );
    setEstimatedPhotoCount(
      service.estimatedPhotoCount === null
        ? ""
        : String(service.estimatedPhotoCount)
    );
    setSortOrder(String(service.sortOrder));
    setIsActive(service.isActive);
    setPreview(service.coverImageUrl);
    setCoverImagePublicId(service.coverImagePublicId ?? null);

    setSelectedMoods(
      Object.fromEntries(
        (service.moods ?? []).map((mood) => [
          mood.id,
          {
            mood: {
              id: mood.id,
              name: mood.name,
              slug: mood.slug,
              imageUrl: mood.imageUrl,
            },
            additionalPrice:
              mood.additionalPrice === null
                ? ""
                : String(mood.additionalPrice),
          },
        ])
      )
    );

    setServiceInitialized(true);
  }, [service, isEditing]);

  // Service handlers
  const handleNameChange = (value: string) => {
    setName(value);

    if (!isEditing && !slugTouched) {
      setSlug(slugify(value));
    }
  };

  const handleMoodToggle = (mood: StudioMood) => {
    setSelectedMoods((current) => {
      const updated = { ...current };

      if (updated[mood.id]) {
        delete updated[mood.id];
      } else {
        updated[mood.id] = {
          mood: {
            id: mood.id,
            name: mood.name,
            slug: mood.slug,
            imageUrl: mood.imageUrl ?? null,
          },
          additionalPrice: "",
        };
      }

      return updated;
    });
  };

  const handleMoodPriceChange = (moodId: string, value: string) => {
    setSelectedMoods((current) => ({
      ...current,
      [moodId]: {
        ...current[moodId],
        additionalPrice: value,
      },
    }));
  };

  const getMoodsPayload = (): ServiceMoodPayload[] =>
    Object.values(selectedMoods).map(({ mood, additionalPrice }) => ({
      id: mood.id,
      name: mood.name,
      slug: mood.slug,
      imageUrl: mood.imageUrl,
      additionalPrice: toNumberOrNull(additionalPrice),
    }));

  const handleSaveService = async () => {
    const error = validateStudioService({
      name,
      slug,
      tagline,
      startingPrice,
      durationMinutes,
      estimatedPhotoCount,
      sortOrder,
    });

    if (error) {
      toast.error(error);
      return;
    }

    for (const { mood, additionalPrice } of Object.values(selectedMoods)) {
      const price = toNumberOrNull(additionalPrice);

      if (price !== null && (!Number.isFinite(price) || price < 0)) {
        toast.error(`Additional price for ${mood.name} must be 0 or more.`);
        return;
      }
    }

    const payload: CreateStudioServicePayload = {
      name: name.trim(),
      slug: slug.trim(),
      tagline: tagline.trim() || null,
      description: description.trim() || null,
      startingPrice: toNumberOrNull(startingPrice),
      durationMinutes: toNumberOrNull(durationMinutes),
      estimatedPhotoCount: toNumberOrNull(estimatedPhotoCount),
      coverImageUrl: preview,
      coverImagePublicId,
      isActive,
      sortOrder: Number(sortOrder || 0),
      moods: getMoodsPayload(),
    };

    try {
      if (isEditing && id) {
        await updateServiceMutation.mutateAsync({ id, payload });
        return;
      }

      const result = await createServiceMutation.mutateAsync(payload);
      await queryClient.invalidateQueries({ queryKey: STUDIO_SERVICES_KEY });

      const response = result as
        | {
            id?: string;
            data?: { id?: string };
            service?: { id?: string };
          }
        | undefined;

      const createdId =
        response?.id ||
        response?.data?.id ||
        response?.service?.id ||
        queryClient
          .getQueryData<StudioService[]>(STUDIO_SERVICES_KEY)
          ?.find((item) => item.slug === payload.slug)?.id ||
        services.find((item) => item.slug === payload.slug)?.id;

      if (createdId) {
        navigate(`/services/${createdId}`);
      } else {
        toast.error("Service created, but its ID could not be retrieved.");
        navigate("/services");
      }
    } catch {
      // Mutation hooks handle errors.
    }
  };

  // Rate category handlers
  const resetOptionForm = () => {
    setOptionDialogOpen(false);
    setEditingOptionId(null);
    setOptionName("");
    setOptionDescription("");
    setOptionSortOrder("0");
    setOptionActive(true);
  };

  const openOptionForm = (option?: StudioPricingOption) => {
    if (option) {
      setEditingOptionId(option.id);
      setOptionName(option.name);
      setOptionDescription(option.description ?? "");
      setOptionSortOrder(String(option.sortOrder));
      setOptionActive(option.isActive);
    } else {
      setEditingOptionId(null);
      setOptionName("");
      setOptionDescription("");
      setOptionSortOrder(String(pricingOptions.length));
      setOptionActive(true);
    }

    setOptionDialogOpen(true);
  };

  const handleSaveOption = async () => {
    if (!optionName.trim()) {
      toast.error("Enter a rate category name.");
      return;
    }

    const payload: CreateStudioPricingOptionInput = {
      name: optionName.trim(),
      slug: editingOptionId
        ? pricingOptions.find((item) => item.id === editingOptionId)?.slug ??
          generateSlug()
        : generateSlug(),
      description: optionDescription.trim() || null,
      isActive: optionActive,
      sortOrder: Number(optionSortOrder || 0),
    };

    try {
      if (editingOptionId) {
        await updateOptionMutation.mutateAsync({
          id: editingOptionId,
          payload,
        });
      } else if (id) {
        await createOptionMutation.mutateAsync({
          serviceId: id,
          payload,
        });
      }

      resetOptionForm();
    } catch {
      // Mutation hooks handle errors.
    }
  };

  const handleDeleteOption = async (option: StudioPricingOption) => {
    if (!window.confirm(`Delete "${option.name}" and its packages?`)) return;

    try {
      await deleteOptionMutation.mutateAsync(option.id);
    } catch {
      // Mutation hooks handle errors.
    }
  };

  // Package handlers
  const resetPackageForm = () => {
    setPackageDialogOpen(false);
    setEditingPackageId(null);
    setPackageOptionId("");
    setPackageDescription("");
    setPackageOutfitCount("");
    setPackagePrice("");
    setPackageSoftCopies("0");
    setPackageSortOrder("0");
    setPackageActive(true);
    setPackageInclusions([]);
  };

  const openPackageForm = (
    optionId?: string,
    pricingPackage?: StudioPricingPackage
  ) => {
    if (pricingPackage) {
      setEditingPackageId(pricingPackage.id);
      setPackageOptionId(pricingPackage.pricingOptionId);
      setPackageDescription(pricingPackage.description ?? "");
      setPackageOutfitCount(
        pricingPackage.outfitCount === null
          ? ""
          : String(pricingPackage.outfitCount)
      );
      setPackagePrice(String(pricingPackage.price));
      setPackageSoftCopies(String(pricingPackage.includedSoftCopyCount));
      setPackageSortOrder(String(pricingPackage.sortOrder));
      setPackageActive(pricingPackage.isActive);
      setPackageInclusions(
        (pricingPackage.inclusions ?? []).map((inclusion) => ({
          id: inclusion.id,
          name: inclusion.name,
          description: inclusion.description ?? "",
          sortOrder: inclusion.sortOrder,
        }))
      );
    } else {
      setEditingPackageId(null);
      setPackageOptionId(optionId || "");
      setPackageDescription("");
      setPackageOutfitCount("");
      setPackagePrice("");
      setPackageSoftCopies("0");
      setPackageSortOrder("0");
      setPackageActive(true);
      setPackageInclusions([]);
    }

    setPackageDialogOpen(true);
  };

  const addPackageInclusion = () => {
    setPackageInclusions((current) => [
      ...current,
      {
        name: "",
        description: "",
        sortOrder: current.length,
      },
    ]);
  };

  const updatePackageInclusion = (
    index: number,
    field: keyof StudioPricingInclusionInput,
    value: string | number
  ) => {
    setPackageInclusions((current) =>
      current.map((inclusion, inclusionIndex) =>
        inclusionIndex === index
          ? { ...inclusion, [field]: value }
          : inclusion
      )
    );
  };

  const removePackageInclusion = (index: number) => {
    setPackageInclusions((current) =>
      current.filter((_, inclusionIndex) => inclusionIndex !== index)
    );
  };

  const handleSavePackage = async () => {
    if (!packageOptionId) {
      toast.error("Choose a rate category for this package.");
      return;
    }

    const price = Number(packagePrice);

    if (!packagePrice.trim() || !Number.isFinite(price) || price < 0) {
      toast.error("Enter a valid package price.");
      return;
    }

    if (packageInclusions.some((inclusion) => !inclusion.name.trim())) {
      toast.error("Every package inclusion must have a name.");
      return;
    }

    // The API requires a package name. Generate one from the UUID slug
    // so the user does not have to enter a redundant package name.
    const packageSlug =
      editingPackageId
        ? pricingOptions
            .flatMap((option) => option.packages ?? [])
            .find((item) => item.id === editingPackageId)?.slug ??
          generateSlug()
        : generateSlug();

    const payload: CreateStudioPricingPackageInput = {
      name: packageSlug,
      slug: packageSlug,
      description: packageDescription.trim() || null,
      outfitCount: toNumberOrNull(packageOutfitCount),
      price,
      includedSoftCopyCount: Number(packageSoftCopies || 0),
      inclusions: packageInclusions.map((inclusion, index) => ({
        ...(inclusion.id ? { id: inclusion.id } : {}),
        name: inclusion.name.trim(),
        description: inclusion.description?.trim() || null,
        sortOrder: Number(inclusion.sortOrder ?? index),
      })),
      isActive: packageActive,
      sortOrder: Number(packageSortOrder || 0),
    };

    try {
      if (editingPackageId) {
        await updatePackageMutation.mutateAsync({
          id: editingPackageId,
          payload,
        });
      } else {
        await createPackageMutation.mutateAsync({
          optionId: packageOptionId,
          payload,
        });
      }

      resetPackageForm();
    } catch {
      // Mutation hooks handle errors.
    }
  };

  const handleDeletePackage = async (pricingPackage: StudioPricingPackage) => {
    if (!window.confirm("Delete this package?")) return;

    try {
      await deletePackageMutation.mutateAsync(pricingPackage.id);
    } catch {
      // Mutation hooks handle errors.
    }
  };

  // Add-on handlers
  const resetAddonForm = () => {
    setAddonDialogOpen(false);
    setEditingAddonId(null);
    setAddonName("");
    setAddonDescription("");
    setAddonPrice("");
    setAddonScope("service");
    setAddonOptionId("");
    setAddonPackageId("");
    setAddonSortOrder("0");
    setAddonActive(true);
  };

  const openAddonForm = (addon?: StudioPricingAddon) => {
    if (addon) {
      setEditingAddonId(addon.id);
      setAddonName(addon.name);
      setAddonDescription(addon.description ?? "");
      setAddonPrice(String(addon.price));
      setAddonSortOrder(String(addon.sortOrder));
      setAddonActive(addon.isActive);

      if (addon.packageId) {
        setAddonScope("package");
        setAddonPackageId(addon.packageId);
        setAddonOptionId(addon.pricingOptionId ?? "");
      } else if (addon.pricingOptionId) {
        setAddonScope("option");
        setAddonOptionId(addon.pricingOptionId);
        setAddonPackageId("");
      } else {
        setAddonScope("service");
        setAddonOptionId("");
        setAddonPackageId("");
      }
    } else {
      setEditingAddonId(null);
      setAddonName("");
      setAddonDescription("");
      setAddonPrice("");
      setAddonScope("service");
      setAddonOptionId("");
      setAddonPackageId("");
      setAddonSortOrder(String(pricingAddons.length));
      setAddonActive(true);
    }

    setAddonDialogOpen(true);
  };

  const handleSaveAddon = async () => {
    if (!addonName.trim()) {
      toast.error("Enter an add-on name.");
      return;
    }

    const price = Number(addonPrice);

    if (!addonPrice.trim() || !Number.isFinite(price) || price < 0) {
      toast.error("Enter a valid add-on price.");
      return;
    }

    if (addonScope !== "service" && !addonOptionId) {
      toast.error("Choose a rate category for this add-on.");
      return;
    }

    if (addonScope === "package" && !addonPackageId) {
      toast.error("Choose a package for this add-on.");
      return;
    }

    const payload: CreateStudioPricingAddonInput = {
      name: addonName.trim(),
      description: addonDescription.trim() || null,
      price,
      pricingOptionId: addonScope === "service" ? null : addonOptionId,
      packageId: addonScope === "package" ? addonPackageId : null,
      isActive: addonActive,
      sortOrder: Number(addonSortOrder || 0),
    };

    try {
      if (editingAddonId) {
        await updateAddonMutation.mutateAsync({
          id: editingAddonId,
          payload,
        });
      } else if (id) {
        await createAddonMutation.mutateAsync({
          serviceId: id,
          payload,
        });
      }

      resetAddonForm();
    } catch {
      // Mutation hooks handle errors.
    }
  };

  const handleDeleteAddon = async (addon: StudioPricingAddon) => {
    if (!window.confirm(`Delete "${addon.name}"?`)) return;

    try {
      await deleteAddonMutation.mutateAsync(addon.id);
    } catch {
      // Mutation hooks handle errors.
    }
  };

  const savingService =
    uploading ||
    createServiceMutation.isPending ||
    updateServiceMutation.isPending;

  if (isEditing && (serviceLoading || !serviceInitialized)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3 text-sm text-[#887a6d]">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading service...
      </div>
    );
  }

  if (isEditing && !service) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm text-[#887a6d]">Service not found.</p>
        <button
          type="button"
          onClick={() => navigate("/services")}
          className={`${secondaryButton} mt-4`}
        >
          <ArrowLeft size={14} />
          Back to services
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] space-y-8 pb-16">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e2d8ca] pb-6">
        <div>
          <button
            type="button"
            onClick={() => navigate("/services")}
            className="mb-3 inline-flex items-center gap-2 text-xs text-[#887a6d] transition hover:text-[#29251f]"
          >
            <ArrowLeft size={14} />
            Back to services
          </button>

          <h1 className="font-serif text-3xl text-[#29251f]">
            {isEditing ? "Edit Studio Service" : "Create Studio Service"}
          </h1>

          <p className="mt-2 text-xs text-[#887a6d]">
            Manage service details, inspirations, rate categories and packages.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveService}
          disabled={savingService}
          className={primaryButton}
        >
          {savingService && <Loader2 size={14} className="animate-spin" />}
          {uploading
            ? "Uploading image..."
            : savingService
              ? "Saving..."
              : isEditing
                ? "Save service changes"
                : "Create service"}
        </button>
      </div>

      {/* Service details */}
      <section className="border-b border-[#e2d8ca] pb-9">
        <SectionHeading
          title="Service details"
          description="The main information displayed on your website."
        />

        <div className="grid gap-7 lg:grid-cols-[280px_1fr]">
          <div>
            <Field label="Cover image">
              <ImageUploader
                value={preview}
                onChange={setPreview}
                onPublicIdChange={setCoverImagePublicId}
                onUploadingChange={setUploading}
                disabled={savingService}
              />
            </Field>
          </div>

          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Service name">
                <input
                  value={name}
                  maxLength={255}
                  onChange={(event) => handleNameChange(event.target.value)}
                  placeholder="Portrait Session"
                  className={inputClass}
                />
              </Field>

              <Field label="Slug">
                <input
                  value={slug}
                  maxLength={255}
                  onChange={(event) => {
                    setSlug(event.target.value);
                    setSlugTouched(true);
                  }}
                  placeholder="portrait-session"
                  className={inputClass}
                />
              </Field>
            </div>

            <Field label="Tagline">
              <input
                value={tagline}
                maxLength={500}
                onChange={(event) => setTagline(event.target.value)}
                placeholder="A relaxed portrait session"
                className={inputClass}
              />
            </Field>

            <BreakTextarea
              label="Description"
              value={description}
              onChange={setDescription}
              placeholder="Describe this service..."
              labelClassName={labelClass.replace("mb-2 ", "")}
              inputClassName={`${inputClass} resize-none`}
              previewClassName="mt-2 border border-[#dcd1c2] bg-white/30 p-3"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Starting price (₦)">
                <input
                  type="number"
                  min={0}
                  value={startingPrice}
                  onChange={(event) => setStartingPrice(event.target.value)}
                  placeholder="25000"
                  className={inputClass}
                />
              </Field>

              <Field label="Duration (minutes)">
                <input
                  type="number"
                  min={1}
                  value={durationMinutes}
                  onChange={(event) => setDurationMinutes(event.target.value)}
                  placeholder="60"
                  className={inputClass}
                />
              </Field>

              <Field label="Estimated photos">
                <input
                  type="number"
                  min={0}
                  value={estimatedPhotoCount}
                  onChange={(event) =>
                    setEstimatedPhotoCount(event.target.value)
                  }
                  placeholder="10"
                  className={inputClass}
                />
              </Field>

              <Field label="Sort order">
                <input
                  type="number"
                  min={0}
                  value={sortOrder}
                  onChange={(event) => setSortOrder(event.target.value)}
                  className={inputClass}
                />
              </Field>
            </div>

            <div className="flex items-center justify-between border border-[#e2d8ca] bg-white/50 p-4">
              <div>
                <p className="text-xs font-medium text-[#29251f]">
                  Active service
                </p>
                <p className="mt-1 text-[11px] text-[#887a6d]">
                  Show this service on the website.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsActive((current) => !current)}
                className={`relative h-6 w-11 rounded-full transition ${
                  isActive ? "bg-[#29251f]" : "bg-[#d5c8b7]"
                }`}
              >
                <span
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                    isActive ? "left-6" : "left-1"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={handleSaveService}
            disabled={savingService}
            className={primaryButton}
          >
            {savingService && <Loader2 size={14} className="animate-spin" />}
            {isEditing ? "Save service details" : "Create service"}
          </button>
        </div>
      </section>

      {/* Inspirations */}
      <section className="border-b border-[#e2d8ca] pb-9">
        <SectionHeading
          title="Service inspirations"
          description="Choose the inspirations customers can select when booking this service. You can also set an additional price for each one."
        />

        {moodsLoading ? (
          <div className="py-6 text-xs text-[#887a6d]">
            Loading inspirations...
          </div>
        ) : moods.length === 0 ? (
          <EmptyState>
            No inspirations available. Add inspirations from the Inspirations
            section first.
          </EmptyState>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {moods.map((mood) => {
              const selected = Boolean(selectedMoods[mood.id]);

              return (
                <div
                  key={mood.id}
                  className={`border p-3 transition ${
                    selected
                      ? "border-[#9b654b] bg-[#eee4d7]/50"
                      : "border-[#e2d8ca] bg-white/50"
                  }`}
                >
                  <label className="flex cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => handleMoodToggle(mood)}
                      className="h-4 w-4 accent-[#29251f]"
                    />

                    {mood.imageUrl ? (
                      <img
                        src={mood.imageUrl}
                        alt={mood.name}
                        className="h-11 w-11 object-cover"
                      />
                    ) : (
                      <div className="flex h-11 w-11 items-center justify-center bg-[#eee4d7] font-serif text-lg text-[#9b654b]">
                        {mood.name.charAt(0)}
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#29251f]">
                        {mood.name}
                      </p>
                      <p className="mt-1 truncate text-[10px] text-[#887a6d]">
                        {mood.slug}
                      </p>
                    </div>
                  </label>

                  {selected && (
                    <div className="mt-3">
                      <Field label="Additional price (₦)">
                        <input
                          type="number"
                          min={0}
                          value={selectedMoods[mood.id].additionalPrice}
                          onChange={(event) =>
                            handleMoodPriceChange(mood.id, event.target.value)
                          }
                          placeholder="0"
                          className={inputClass}
                        />
                      </Field>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-3 text-[11px] text-[#887a6d]">
          {Object.keys(selectedMoods).length} inspiration
          {Object.keys(selectedMoods).length === 1 ? "" : "s"} selected.
          Changes are saved with the service.
        </p>
      </section>

      {/* Rate categories and packages */}
      <section className="border-b border-[#e2d8ca] pb-9">
        <SectionHeading
          title="Rate categories"
          description="Group packages by photographer or rate type, such as Lead Photographer, Regular Rate or Family Shoot."
          action={
            <button
              type="button"
              onClick={() => openOptionForm()}
              disabled={!isEditing}
              className={secondaryButton}
            >
              <Plus size={14} />
              Add rate category
            </button>
          }
        />

        {!isEditing ? (
          <EmptyState>
            Create the service first. Rate categories will become available
            once the service has been saved.
          </EmptyState>
        ) : pricingLoading ? (
          <div className="py-6 text-xs text-[#887a6d]">
            Loading rate categories...
          </div>
        ) : pricingOptions.length === 0 ? (
          <EmptyState>
            No rate categories yet. Add one to start creating packages.
          </EmptyState>
        ) : (
          <div className="space-y-5">
            {pricingOptions.map((option) => (
              <div
                key={option.id}
                className="border border-[#e2d8ca] bg-white/50"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2d8ca] p-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-lg text-[#29251f]">
                        {option.name}
                      </h3>
                      <span
                        className={`px-2 py-1 text-[9px] uppercase tracking-wider ${
                          option.isActive
                            ? "bg-[#e5eee4] text-[#426044]"
                            : "bg-[#eee8df] text-[#887a6d]"
                        }`}
                      >
                        {option.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>

                    {option.description && (
                      <p className="mt-1 text-xs text-[#887a6d]">
                        {option.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openOptionForm(option)}
                      className={secondaryButton}
                    >
                      <Pencil size={13} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteOption(option)}
                      disabled={deleteOptionMutation.isPending}
                      className={dangerButton}
                    >
                      <Trash2 size={13} />
                      Delete
                    </button>
                  </div>
                </div>

                <div className="p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="text-xs font-semibold text-[#29251f]">
                        Packages
                      </h4>
                      <p className="mt-1 text-[10px] text-[#887a6d]">
                        {option.packages?.length ?? 0} package
                        {option.packages?.length === 1 ? "" : "s"}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => openPackageForm(option.id)}
                      className={secondaryButton}
                    >
                      <Plus size={13} />
                      Add package
                    </button>
                  </div>

                  {!option.packages?.length ? (
                    <EmptyState>No packages under this category yet.</EmptyState>
                  ) : (
                    <div className="divide-y divide-[#e8dfd4] border border-[#e8dfd4]">
                      {option.packages.map((pricingPackage) => (
                        <div
                          key={pricingPackage.id}
                          className="flex flex-wrap items-start justify-between gap-4 p-4"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-medium text-[#29251f]">
                                {pricingPackage.outfitCount
                                  ? `${pricingPackage.outfitCount} Outfit${pricingPackage.outfitCount === 1 ? "" : "s"}`
                                  : pricingPackage.description || "Package"}
                              </p>

                              <span className="text-[10px] text-[#887a6d]">
                                {pricingPackage.isActive ? "Active" : "Inactive"}
                              </span>
                            </div>

                            <p className="mt-1 text-sm font-medium text-[#9b654b]">
                              {formatPrice(pricingPackage.price)}
                            </p>

                            {pricingPackage.description && (
                              <p className="mt-1 text-xs text-[#887a6d]">
                                {pricingPackage.description}
                              </p>
                            )}

                            <div className="mt-2 flex flex-wrap gap-3 text-[10px] text-[#887a6d]">
                              {pricingPackage.outfitCount !== null && (
                                <span>
                                  {pricingPackage.outfitCount} outfits
                                </span>
                              )}
                              <span>
                                {pricingPackage.includedSoftCopyCount} included
                                soft copies
                              </span>
                            </div>

                            {pricingPackage.inclusions?.length > 0 && (
                              <ul className="mt-3 space-y-1">
                                {pricingPackage.inclusions.map((inclusion) => (
                                  <li
                                    key={inclusion.id}
                                    className="text-[11px] text-[#887a6d]"
                                  >
                                    • {inclusion.name}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                openPackageForm(option.id, pricingPackage)
                              }
                              className={secondaryButton}
                            >
                              <Pencil size={13} />
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleDeletePackage(pricingPackage)
                              }
                              disabled={deletePackageMutation.isPending}
                              className={dangerButton}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Add-ons */}
      <section className="pb-9">
        <SectionHeading
          title="Add-ons"
          description="Optional extras that can apply to the entire service, a rate category or an individual package."
          action={
            <button
              type="button"
              onClick={() => openAddonForm()}
              disabled={!isEditing}
              className={secondaryButton}
            >
              <Plus size={14} />
              Add add-on
            </button>
          }
        />

        {!isEditing ? (
          <EmptyState>
            Create the service first to configure add-ons.
          </EmptyState>
        ) : addonsLoading ? (
          <div className="py-6 text-xs text-[#887a6d]">
            Loading add-ons...
          </div>
        ) : pricingAddons.length === 0 ? (
          <EmptyState>No add-ons created yet.</EmptyState>
        ) : (
          <div className="divide-y divide-[#e2d8ca] border border-[#e2d8ca] bg-white/50">
            {pricingAddons.map((addon) => {
              const option = pricingOptions.find(
                (item) => item.id === addon.pricingOptionId
              );

              const pricingPackage = option?.packages?.find(
                (item) => item.id === addon.packageId
              );

              const scopeLabel = addon.packageId
                ? pricingPackage?.outfitCount
                  ? `${pricingPackage.outfitCount} Outfit Package`
                  : "Package"
                : addon.pricingOptionId
                  ? option?.name || "Rate category"
                  : "Entire service";

              return (
                <div
                  key={addon.id}
                  className="flex flex-wrap items-center justify-between gap-4 p-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-[#29251f]">
                        {addon.name}
                      </p>
                      <span className="bg-[#eee4d7] px-2 py-1 text-[9px] text-[#887a6d]">
                        {scopeLabel}
                      </span>
                      {!addon.isActive && (
                        <span className="text-[10px] text-[#a34d3b]">
                          Inactive
                        </span>
                      )}
                    </div>

                    {addon.description && (
                      <p className="mt-1 text-xs text-[#887a6d]">
                        {addon.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-4">
                    <p className="text-sm font-medium text-[#9b654b]">
                      {formatPrice(addon.price)}
                    </p>

                    <button
                      type="button"
                      onClick={() => openAddonForm(addon)}
                      className={secondaryButton}
                    >
                      <Pencil size={13} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteAddon(addon)}
                      disabled={deleteAddonMutation.isPending}
                      className={dangerButton}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Rate category dialog */}
      <Dialog
        open={optionDialogOpen}
        onOpenChange={(open) => {
          if (!open) resetOptionForm();
          else setOptionDialogOpen(true);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-none border-[#ddd4c5] bg-[#faf8f4] sm:max-w-[560px]">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl text-[#29251f]">
              {editingOptionId ? "Edit rate category" : "New rate category"}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#887a6d]">
              Give this category a name that describes the rate, photographer
              or type of shoot.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-3">
            <Field label="Category name">
              <input
                value={optionName}
                onChange={(event) => setOptionName(event.target.value)}
                placeholder="Lead Photographer"
                className={inputClass}
              />
            </Field>

            <Field label="Description (optional)">
              <textarea
                rows={3}
                value={optionDescription}
                onChange={(event) => setOptionDescription(event.target.value)}
                placeholder="e.g. Mandatory shoot with Aleva"
                className={inputClass}
              />
            </Field>

            <Field label="Sort order">
              <input
                type="number"
                min={0}
                value={optionSortOrder}
                onChange={(event) => setOptionSortOrder(event.target.value)}
                className={inputClass}
              />
            </Field>

            <label className="flex items-center gap-2 text-xs text-[#29251f]">
              <input
                type="checkbox"
                checked={optionActive}
                onChange={(event) => setOptionActive(event.target.checked)}
                className="accent-[#29251f]"
              />
              Active
            </label>
          </div>

          <DialogFooter>
            <button
              type="button"
              onClick={resetOptionForm}
              className={secondaryButton}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveOption}
              disabled={
                createOptionMutation.isPending ||
                updateOptionMutation.isPending
              }
              className={primaryButton}
            >
              {(createOptionMutation.isPending ||
                updateOptionMutation.isPending) && (
                <Loader2 size={13} className="animate-spin" />
              )}
              Save category
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Package dialog */}
      <Dialog
        open={packageDialogOpen}
        onOpenChange={(open) => {
          if (!open) resetPackageForm();
          else setPackageDialogOpen(true);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-none border-[#ddd4c5] bg-[#faf8f4] sm:max-w-[680px]">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl text-[#29251f]">
              {editingPackageId ? "Edit package" : "Create package"}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#887a6d]">
              Set the outfit count, price and what the customer receives.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-3">
            <Field label="Rate category">
              <select
                value={packageOptionId}
                onChange={(event) => setPackageOptionId(event.target.value)}
                className={inputClass}
                disabled={Boolean(editingPackageId)}
              >
                <option value="">Select rate category</option>
                {pricingOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Price (₦)">
                <input
                  type="number"
                  min={0}
                  value={packagePrice}
                  onChange={(event) => setPackagePrice(event.target.value)}
                  placeholder="250000"
                  className={inputClass}
                />
              </Field>

              <Field label="Number of outfits">
                <input
                  type="number"
                  min={0}
                  value={packageOutfitCount}
                  onChange={(event) =>
                    setPackageOutfitCount(event.target.value)
                  }
                  placeholder="1"
                  className={inputClass}
                />
              </Field>

              <Field label="Included soft copies">
                <input
                  type="number"
                  min={0}
                  value={packageSoftCopies}
                  onChange={(event) =>
                    setPackageSoftCopies(event.target.value)
                  }
                  className={inputClass}
                />
              </Field>

              <Field label="Sort order">
                <input
                  type="number"
                  min={0}
                  value={packageSortOrder}
                  onChange={(event) => setPackageSortOrder(event.target.value)}
                  className={inputClass}
                />
              </Field>
            </div>

            <Field label="Description">
              <textarea
                rows={3}
                value={packageDescription}
                onChange={(event) =>
                  setPackageDescription(event.target.value)
                }
                className={inputClass}
                placeholder="Additional package details..."
              />
            </Field>

            <label className="flex items-center gap-2 text-xs text-[#29251f]">
              <input
                type="checkbox"
                checked={packageActive}
                onChange={(event) => setPackageActive(event.target.checked)}
                className="accent-[#29251f]"
              />
              Active
            </label>

            <div className="border-t border-[#dcd1c2] pt-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#29251f]">
                    Package inclusions
                  </h3>
                  <p className="mt-1 text-[11px] text-[#887a6d]">
                    Add the items customers receive with this package.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addPackageInclusion}
                  className={secondaryButton}
                >
                  <Plus size={13} />
                  Add inclusion
                </button>
              </div>

              {packageInclusions.length === 0 ? (
                <EmptyState>No inclusions added to this package.</EmptyState>
              ) : (
                <div className="space-y-3">
                  {packageInclusions.map((inclusion, index) => (
                    <div
                      key={inclusion.id || index}
                      className="grid gap-3 border border-[#e2d8ca] bg-white/60 p-3 sm:grid-cols-[1fr_1fr_36px]"
                    >
                      <Field label="Inclusion name">
                        <input
                          value={inclusion.name}
                          onChange={(event) =>
                            updatePackageInclusion(
                              index,
                              "name",
                              event.target.value
                            )
                          }
                          placeholder="Edited photographs"
                          className={inputClass}
                        />
                      </Field>

                      <Field label="Description">
                        <input
                          value={inclusion.description ?? ""}
                          onChange={(event) =>
                            updatePackageInclusion(
                              index,
                              "description",
                              event.target.value
                            )
                          }
                          placeholder="Additional details"
                          className={inputClass}
                        />
                      </Field>

                      <div className="flex items-end">
                        <button
                          type="button"
                          onClick={() => removePackageInclusion(index)}
                          className="mb-0.5 flex h-10 w-9 items-center justify-center border border-[#e7cfc7] text-[#a34d3b] hover:bg-[#fbefec]"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <button
              type="button"
              onClick={resetPackageForm}
              className={secondaryButton}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSavePackage}
              disabled={
                createPackageMutation.isPending ||
                updatePackageMutation.isPending
              }
              className={primaryButton}
            >
              {(createPackageMutation.isPending ||
                updatePackageMutation.isPending) && (
                <Loader2 size={13} className="animate-spin" />
              )}
              Save package
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add-on dialog */}
      <Dialog
        open={addonDialogOpen}
        onOpenChange={(open) => {
          if (!open) resetAddonForm();
          else setAddonDialogOpen(true);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-none border-[#ddd4c5] bg-[#faf8f4] sm:max-w-[560px]">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl text-[#29251f]">
              {editingAddonId ? "Edit add-on" : "New add-on"}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#887a6d]">
              Set the additional charge and where it should apply.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-3">
            <Field label="Add-on name">
              <input
                value={addonName}
                onChange={(event) => setAddonName(event.target.value)}
                placeholder="Home service"
                className={inputClass}
              />
            </Field>

            <Field label="Price (₦)">
              <input
                type="number"
                min={0}
                value={addonPrice}
                onChange={(event) => setAddonPrice(event.target.value)}
                placeholder="50000"
                className={inputClass}
              />
            </Field>

            <Field label="Description">
              <textarea
                rows={2}
                value={addonDescription}
                onChange={(event) => setAddonDescription(event.target.value)}
                placeholder="Describe this add-on..."
                className={inputClass}
              />
            </Field>

            {/* <Field label="Applies to">
              <select
                value={addonScope}
                onChange={(event) => {
                  setAddonScope(event.target.value as AddonScope);
                  setAddonOptionId("");
                  setAddonPackageId("");
                }}
                className={inputClass}
              >
                <option value="service">Entire service</option>
                <option value="option">Specific rate category</option>
                <option value="package">Specific package</option>
              </select>
            </Field> */}

            {addonScope !== "service" && (
              <Field label="Rate category">
                <select
                  value={addonOptionId}
                  onChange={(event) => {
                    setAddonOptionId(event.target.value);
                    setAddonPackageId("");
                  }}
                  className={inputClass}
                >
                  <option value="">Select rate category</option>
                  {pricingOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </select>
              </Field>
            )}

            {addonScope === "package" && (
              <Field label="Package">
                <select
                  value={addonPackageId}
                  onChange={(event) => setAddonPackageId(event.target.value)}
                  className={inputClass}
                >
                  <option value="">Select package</option>
                  {pricingOptions
                    .find((option) => option.id === addonOptionId)
                    ?.packages?.map((pricingPackage) => (
                      <option
                        key={pricingPackage.id}
                        value={pricingPackage.id}
                      >
                        {pricingPackage.outfitCount
                          ? `${pricingPackage.outfitCount} Outfit`
                          : pricingPackage.description || "Package"}
                      </option>
                    ))}
                </select>
              </Field>
            )}

            <Field label="Sort order">
              <input
                type="number"
                min={0}
                value={addonSortOrder}
                onChange={(event) => setAddonSortOrder(event.target.value)}
                className={inputClass}
              />
            </Field>

            <label className="flex items-center gap-2 text-xs text-[#29251f]">
              <input
                type="checkbox"
                checked={addonActive}
                onChange={(event) => setAddonActive(event.target.checked)}
                className="accent-[#29251f]"
              />
              Active
            </label>
          </div>

          <DialogFooter>
            <button
              type="button"
              onClick={resetAddonForm}
              className={secondaryButton}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveAddon}
              disabled={
                createAddonMutation.isPending ||
                updateAddonMutation.isPending
              }
              className={primaryButton}
            >
              {(createAddonMutation.isPending ||
                updateAddonMutation.isPending) && (
                <Loader2 size={13} className="animate-spin" />
              )}
              Save add-on
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bottom save */}
      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#e2d8ca] bg-[#f7f0e8]/95 px-4 py-4 backdrop-blur-sm sm:-mx-6 sm:px-6">
        <p className="text-[11px] text-[#887a6d]">
          {isEditing
            ? "Remember to save your service details and inspiration changes."
            : "Create the service before adding rate categories, packages and add-ons."}
        </p>

        <button
          type="button"
          onClick={handleSaveService}
          disabled={savingService}
          className={primaryButton}
        >
          {savingService && <Loader2 size={14} className="animate-spin" />}
          {isEditing ? "Save service changes" : "Create service"}
        </button>
      </div>
    </div>
  );
};

export default StudioServiceEditorPage;
