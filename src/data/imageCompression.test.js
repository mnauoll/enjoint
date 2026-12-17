import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  MAX_BANNER_BYTES,
  MAX_WALL_PHOTO_BYTES,
  computeResizedDimensions,
  validateBannerFile,
  validateWallPhotoFile,
} from "./imageCompression.js";

describe("validateBannerFile", () => {
  it("accepts JPG and PNG files up to 15 MB", () => {
    assert.deepEqual(
      validateBannerFile({ name: "garden.jpg", type: "image/jpeg", size: 512_000 }),
      { valid: true, error: "" },
    );
    assert.deepEqual(
      validateBannerFile({ name: "park.png", type: "image/png", size: MAX_BANNER_BYTES }),
      { valid: true, error: "" },
    );
    assert.deepEqual(
      validateBannerFile({ name: "banner.JPEG", type: "", size: 1024 }),
      { valid: true, error: "" },
    );
  });

  it("rejects missing files, unsupported formats, and files larger than 15 MB", () => {
    assert.equal(validateBannerFile(null).valid, false);
    assert.equal(
      validateBannerFile({ name: "clip.gif", type: "image/gif", size: 1000 }).valid,
      false,
    );
    assert.equal(
      validateBannerFile({ name: "doc.pdf", type: "application/pdf", size: 1000 }).valid,
      false,
    );
    const oversized = validateBannerFile({
      name: "huge.png",
      type: "image/png",
      size: MAX_BANNER_BYTES + 1,
    });
    assert.equal(oversized.valid, false);
    assert.match(oversized.error, /15 MB/i);
  });
});

describe("validateWallPhotoFile", () => {
  it("accepts JPG, PNG, WebP, and GIF images up to 10 MB", () => {
    assert.deepEqual(
      validateWallPhotoFile({ name: "walk.jpg", type: "image/jpeg", size: 1024 }),
      { valid: true, error: "" },
    );
    assert.deepEqual(
      validateWallPhotoFile({ name: "coffee.webp", type: "image/webp", size: MAX_WALL_PHOTO_BYTES }),
      { valid: true, error: "" },
    );
    assert.deepEqual(
      validateWallPhotoFile({ name: "party.gif", type: "image/gif", size: 2048 }),
      { valid: true, error: "" },
    );
  });

  it("rejects missing, non-image, SVG, and oversized wall photos", () => {
    assert.equal(validateWallPhotoFile(null).valid, false);
    assert.equal(
      validateWallPhotoFile({ name: "vector.svg", type: "image/svg+xml", size: 512 }).valid,
      false,
    );
    assert.equal(
      validateWallPhotoFile({ name: "notes.txt", type: "text/plain", size: 128 }).valid,
      false,
    );
    const oversized = validateWallPhotoFile({
      name: "huge.jpg",
      type: "image/jpeg",
      size: MAX_WALL_PHOTO_BYTES + 1,
    });
    assert.equal(oversized.valid, false);
    assert.match(oversized.error, /10 MB/i);
  });
});

describe("computeResizedDimensions", () => {
  it("scales wide and tall images proportionally within max bounds", () => {
    assert.deepEqual(computeResizedDimensions(3200, 1000, 1280, 720), {
      width: 1280,
      height: 400,
    });
    assert.deepEqual(computeResizedDimensions(1600, 1600, 1280, 720), {
      width: 720,
      height: 720,
    });
  });

  it("does not upscale images smaller than the target bounds", () => {
    assert.deepEqual(computeResizedDimensions(800, 300, 1280, 720), {
      width: 800,
      height: 300,
    });
  });
});
