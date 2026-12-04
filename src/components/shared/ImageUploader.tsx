
"use client";

import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { imageUpload } from "@/lib/ImageUpload";

interface ImageUploaderProps {
  value?: string | null;
  onChange: (url: string | null) => void;
  onPublicIdChange?: (publicId: string | null) => void;
  onUploadingChange?: (uploading: boolean) => void;
  disabled?: boolean;
}

const ImageUploader = ({
  value,
  onChange,
  onPublicIdChange,
  onUploadingChange,
  disabled = false,
}: ImageUploaderProps) => {
  const inputId = useId();
  const [preview, setPreview] = useState(value ?? "");
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    setPreview(value ?? "");
  }, [value]);

  const handleUpload = async (file?: File) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      return;
    }

    const previewUrl = URL.createObjectURL(file);

    setPreview(previewUrl);
    setIsUploading(true);
    onUploadingChange?.(true);

    try {
      const uploaded = await imageUpload(file);

      onChange(uploaded.secureUrl);
      onPublicIdChange?.(uploaded.publicId);
      setPreview(uploaded.secureUrl);
      URL.revokeObjectURL(previewUrl);
    } catch (error) {
      URL.revokeObjectURL(previewUrl);
      setPreview(value ?? "");

      toast.error(
        error instanceof Error ? error.message : "Image upload failed",
      );
    } finally {
      setIsUploading(false);
      onUploadingChange?.(false);
    }
  };

  const handleRemove = () => {
    if (preview.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }

    setPreview("");
    onChange(null);
    onPublicIdChange?.(null);
  };

  return (
    <div className="space-y-2">
      <label
        htmlFor={inputId}
        className={`relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#ded3c5] bg-[#faf8f5] transition hover:border-[#a99a89] ${
          disabled || isUploading ? "pointer-events-none opacity-70" : ""
        }`}
      >
        {preview ? (
          <img
            src={preview}
            alt="Image preview"
            className="h-48 w-full object-cover"
          />
        ) : (
          <div className="flex h-40 flex-col items-center justify-center gap-2 text-[#998b7d]">
            <ImagePlus className="h-7 w-7" />
            <span className="text-xs">Click to upload an image</span>
            <span className="text-[10px]">PNG, JPG or WEBP</span>
          </div>
        )}

        {isUploading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/50 text-white">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="text-xs">Uploading image...</span>
          </div>
        )}

        <input
          id={inputId}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          disabled={disabled || isUploading}
          onChange={(e) => {
            handleUpload(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>

      {preview && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-[#998b7d]">
            {isUploading ? "Uploading..." : "Click image to replace"}
          </span>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled || isUploading}
            onClick={handleRemove}
            className="h-7 text-xs text-red-500 hover:text-red-600"
          >
            <X className="mr-1 h-3 w-3" />
            Remove
          </Button>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
