import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  MAX_BANNER_BYTES,
  computeResizedDimensions,
  validateBannerFile,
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

describe("computeResizedDimensions", () => {
  it("scales wide and tall banners proportionally within max bounds", () => {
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
