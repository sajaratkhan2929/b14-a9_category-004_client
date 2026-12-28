const MAX_DIMENSION = 1600;
const MAX_OUTPUT_BYTES = 1.8 * 1024 * 1024;

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not process this image"))),
      type,
      quality,
    );
  });
}

/**
 * Re-encodes a selected image as an optimized WebP before upload.
 * The original file size is not restricted; the browser sends a smaller copy.
 * Animated formats are flattened to their first frame for profile-photo use.
 */
export async function optimizeImageForUpload(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose a valid image file");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("This image format cannot be opened by your browser. Try JPG, PNG or WEBP.");
  }

  try {
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    if (!context) throw new Error("Your browser could not process this image");
    context.drawImage(bitmap, 0, 0, width, height);

    let quality = 0.9;
    let blob = await canvasToBlob(canvas, "image/webp", quality);
    while (blob.size > MAX_OUTPUT_BYTES && quality > 0.5) {
      quality = Math.max(0.5, quality - 0.1);
      blob = await canvasToBlob(canvas, "image/webp", quality);
    }
    if (blob.size > MAX_OUTPUT_BYTES) {
      throw new Error("This image is too detailed to optimize for upload. Please choose a smaller image.");
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "profile-photo";
    return new File([blob], `${baseName}.webp`, {
      type: "image/webp",
      lastModified: Date.now(),
    });
  } finally {
    bitmap.close();
  }
}
