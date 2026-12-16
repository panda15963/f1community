import { hasSupabaseEnv } from "@/config/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { ActionResult } from "@/types/common";

const MAX_RAW_FILE_BYTES = 5 * 1024 * 1024; // 5MB raw input limit before compression
const TARGET_SIZE_PX = 256;

/**
 * Center-crops and resizes an image file to a lightweight 256x256 WebP/JPEG blob.
 */
async function compressAvatarImage(
  file: File
): Promise<{ blob: Blob; ext: string; mimeType: string; dataUrl: string }> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new window.Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Failed to decode image."));
      image.src = objectUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = TARGET_SIZE_PX;
    canvas.height = TARGET_SIZE_PX;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas context unavailable.");
    }

    const side = Math.min(img.width, img.height);
    const sx = (img.width - side) / 2;
    const sy = (img.height - side) / 2;
    ctx.drawImage(
      img,
      sx,
      sy,
      side,
      side,
      0,
      0,
      TARGET_SIZE_PX,
      TARGET_SIZE_PX
    );

    const mimeType = "image/webp";
    const ext = "webp";

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error("Image compression failed."));
        },
        mimeType,
        0.82
      );
    });

    const dataUrl = canvas.toDataURL(mimeType, 0.8);
    return { blob, ext, mimeType, dataUrl };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function uploadAvatarFile(
  file: File,
  folder = "users"
): Promise<ActionResult<{ url: string }>> {
  if (!file.type.startsWith("image/")) {
    return { error: "invalidType" };
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    return { error: "tooLarge" };
  }

  try {
    const { blob, ext, mimeType, dataUrl } = await compressAvatarImage(file);

    if (!hasSupabaseEnv()) {
      return { data: { url: dataUrl } };
    }

    const supabase = createSupabaseBrowserClient();
    const randomPart =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const filePath = `${folder}/${randomPart}.${ext}`;

    const { error } = await supabase.storage
      .from("avatars")
      .upload(filePath, blob, {
        contentType: mimeType,
        upsert: false,
      });

    if (error) {
      // Fallback to compact compressed data URL if bucket hasn't been created yet
      return { data: { url: dataUrl } };
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("avatars").getPublicUrl(filePath);

    return { data: { url: publicUrl } };
  } catch {
    return { error: "Failed to process image file." };
  }
}
