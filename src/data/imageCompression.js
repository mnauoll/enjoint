export const MAX_BANNER_BYTES = 15 * 1024 * 1024;
export const DEFAULT_MAX_BANNER_WIDTH = 1280;
export const DEFAULT_MAX_BANNER_HEIGHT = 720;
export const DEFAULT_BANNER_QUALITY = 0.82;
export const MAX_BANNER_DATA_URL_LENGTH = 450_000;

export const MAX_WALL_PHOTO_BYTES = 10 * 1024 * 1024;
export const DEFAULT_MAX_WALL_PHOTO_DIMENSION = 720;
export const DEFAULT_WALL_PHOTO_QUALITY = 0.8;
export const MAX_WALL_PHOTO_DATA_URL_LENGTH = 250_000;

const ALLOWED_BANNER_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
]);
const ALLOWED_BANNER_EXTENSION_PATTERN = /\.(jpe?g|png)$/i;

const ALLOWED_WALL_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const ALLOWED_WALL_EXTENSION_PATTERN = /\.(jpe?g|png|webp|gif)$/i;

export function validateBannerFile(file) {
  if (!file) {
    return { valid: false, error: "Choose a JPG or PNG image." };
  }
  const type = typeof file.type === "string" ? file.type.toLowerCase() : "";
  const name = typeof file.name === "string" ? file.name : "";
  const isAllowedType =
    ALLOWED_BANNER_MIME_TYPES.has(type) ||
    (!type && ALLOWED_BANNER_EXTENSION_PATTERN.test(name));

  if (!isAllowedType) {
    return {
      valid: false,
      error: "Please upload a JPG or PNG image.",
    };
  }
  if (typeof file.size === "number" && file.size > MAX_BANNER_BYTES) {
    return {
      valid: false,
      error: "Banner images must be 15 MB or smaller.",
    };
  }
  return { valid: true, error: "" };
}

export function validateWallPhotoFile(file) {
  if (!file) {
    return { valid: false, error: "Please choose a valid image file." };
  }
  const type = typeof file.type === "string" ? file.type.toLowerCase() : "";
  const name = typeof file.name === "string" ? file.name : "";
  const isAllowedType =
    ALLOWED_WALL_MIME_TYPES.has(type) ||
    (!type && ALLOWED_WALL_EXTENSION_PATTERN.test(name));

  if (!isAllowedType) {
    return {
      valid: false,
      error: "Please choose a JPG, PNG, WebP, or GIF image.",
    };
  }
  if (typeof file.size === "number" && file.size > MAX_WALL_PHOTO_BYTES) {
    return {
      valid: false,
      error: "Wall photos must be 10 MB or smaller.",
    };
  }
  return { valid: true, error: "" };
}

export function computeResizedDimensions(
  width,
  height,
  maxWidth = DEFAULT_MAX_BANNER_WIDTH,
  maxHeight = DEFAULT_MAX_BANNER_HEIGHT,
) {
  if (!width || !height || width <= 0 || height <= 0) {
    return { width: maxWidth, height: maxHeight };
  }
  const scale = Math.min(1, maxWidth / width, maxHeight / height);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const useObjectUrl =
      typeof URL !== "undefined" && typeof URL.createObjectURL === "function";

    if (useObjectUrl) {
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("The selected image could not be decoded."));
      };
      img.src = objectUrl;
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      img.onload = () => resolve(img);
      img.onerror = () =>
        reject(new Error("The selected image could not be decoded."));
      img.src = String(reader.result || "");
    };
    reader.onerror = () =>
      reject(new Error("The selected image could not be read."));
    reader.readAsDataURL(file);
  });
}

function encodeCanvas(canvas, quality) {
  const webp = canvas.toDataURL("image/webp", quality);
  const jpeg = canvas.toDataURL("image/jpeg", quality);
  if (webp.startsWith("data:image/webp") && webp.length < jpeg.length) {
    return webp;
  }
  return jpeg;
}

async function compressImageFile(
  file,
  { maxWidth, maxHeight, initialQuality, maxChars, minWidth, minHeight },
) {
  const img = await loadImageFromFile(file);
  const naturalWidth = img.naturalWidth || img.width;
  const naturalHeight = img.naturalHeight || img.height;

  let { width, height } = computeResizedDimensions(
    naturalWidth,
    naturalHeight,
    maxWidth,
    maxHeight,
  );

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not prepare canvas to optimize this image.");
  }

  const drawAndEncode = (targetW, targetH, quality) => {
    canvas.width = targetW;
    canvas.height = targetH;
    ctx.clearRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);
    return encodeCanvas(canvas, quality);
  };

  let quality = initialQuality;
  let dataUrl = drawAndEncode(width, height, quality);

  while (dataUrl.length > maxChars && quality > 0.45) {
    quality = Math.max(0.45, Number((quality - 0.12).toFixed(2)));
    dataUrl = drawAndEncode(width, height, quality);
  }

  if (dataUrl.length > maxChars) {
    const shrinkFactor = Math.max(
      0.5,
      Math.sqrt(maxChars / dataUrl.length) * 0.9,
    );
    width = Math.max(minWidth, Math.round(width * shrinkFactor));
    height = Math.max(minHeight, Math.round(height * shrinkFactor));
    dataUrl = drawAndEncode(width, height, quality);
  }

  return dataUrl;
}

export async function compressBannerFile(file, options = {}) {
  const validation = validateBannerFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  return compressImageFile(file, {
    maxWidth: options.maxWidth ?? DEFAULT_MAX_BANNER_WIDTH,
    maxHeight: options.maxHeight ?? DEFAULT_MAX_BANNER_HEIGHT,
    initialQuality: options.quality ?? DEFAULT_BANNER_QUALITY,
    maxChars: options.maxDataUrlLength ?? MAX_BANNER_DATA_URL_LENGTH,
    minWidth: 320,
    minHeight: 120,
  });
}

export async function compressWallPhotoFile(file, options = {}) {
  const validation = validateWallPhotoFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const maxDim = options.maxDimension ?? DEFAULT_MAX_WALL_PHOTO_DIMENSION;
  return compressImageFile(file, {
    maxWidth: options.maxWidth ?? maxDim,
    maxHeight: options.maxHeight ?? maxDim,
    initialQuality: options.quality ?? DEFAULT_WALL_PHOTO_QUALITY,
    maxChars: options.maxDataUrlLength ?? MAX_WALL_PHOTO_DATA_URL_LENGTH,
    minWidth: 240,
    minHeight: 240,
  });
}
