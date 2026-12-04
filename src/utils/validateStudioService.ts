
import { SLUG_REGEX } from "@/utils/getSlug";

interface StudioServiceFormValues {
  name: string;
  slug: string;
  tagline: string;
  startingPrice: string;
  durationMinutes: string;
  estimatedPhotoCount: string;
  sortOrder: string;
}

const toNumberOrNull = (value: string) =>
  value.trim() === "" ? null : Number(value);

export const validateStudioService = ({
  name,
  slug,
  tagline,
  startingPrice,
  durationMinutes,
  estimatedPhotoCount,
  sortOrder,
}: StudioServiceFormValues): string | null => {
  if (!name.trim()) return "Name is required.";

  if (name.trim().length > 255)
    return "Name must be 255 characters or less.";

  if (!slug.trim()) return "Slug is required.";

  if (!SLUG_REGEX.test(slug.trim()))
    return "Slug can only use lowercase letters, numbers and single hyphens.";

  if (tagline.trim().length > 500)
    return "Tagline must be 500 characters or less.";

  const price = toNumberOrNull(startingPrice);

  if (price !== null && (!Number.isFinite(price) || price < 0))
    return "Starting price must be 0 or more.";

  const duration = toNumberOrNull(durationMinutes);

  if (duration !== null && (!Number.isInteger(duration) || duration <= 0))
    return "Duration must be a whole number greater than 0.";

  const photos = toNumberOrNull(estimatedPhotoCount);

  if (photos !== null && (!Number.isInteger(photos) || photos < 0))
    return "Estimated photos must be a whole number, 0 or more.";

  const order = Number(sortOrder || 0);

  if (!Number.isInteger(order) || order < 0)
    return "Sort order must be a whole number, 0 or more.";

  return null;
};
