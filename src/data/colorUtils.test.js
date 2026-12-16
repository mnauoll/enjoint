import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  clamp,
  getContrastTextColor,
  hexToHsv,
  hexToRgb,
  hsvToHex,
  hsvToRgb,
  normalizeHex,
  normalizeHexColor,
  parseHexInput,
  pointerToHue,
  pointerToSv,
  rgbToHex,
  rgbToHsv,
} from "./colorUtils.js";

describe("parseHexInput / normalizeHex", () => {
  it("parses and normalizes 3-digit, 6-digit, and hashless hex strings to uppercase #RRGGBB", () => {
    assert.equal(parseHexInput("#ff813e"), "#FF813E");
    assert.equal(parseHexInput("fff0d9"), "#FFF0D9");
    assert.equal(parseHexInput(" #abc "), "#AABBCC");
    assert.equal(parseHexInput("f0a"), "#FF00AA");
    assert.equal(parseHexInput("#12345"), null);
    assert.equal(parseHexInput("not-hex"), null);
    assert.equal(parseHexInput(""), null);

    assert.equal(normalizeHex("#abc"), "#AABBCC");
    assert.equal(normalizeHex("abc"), "#AABBCC");
    assert.equal(normalizeHex("  #5e3824  "), "#5E3824");
    assert.equal(normalizeHex("f7eef2"), "#F7EEF2");
    assert.equal(normalizeHexColor("#abc"), "#AABBCC");
    assert.equal(normalizeHexColor("bad", "#FFF0D9"), "#FFF0D9");
  });

  it("returns the fallback when input is invalid", () => {
    assert.equal(normalizeHex("", "#5E3824"), "#5E3824");
    assert.equal(normalizeHex("#12345", "#5E3824"), "#5E3824");
    assert.equal(normalizeHex("not-a-color", "#112233"), "#112233");
    assert.equal(normalizeHex(null, null), null);
  });
});

describe("RGB / Hex / HSV conversions", () => {
  it("converts known hex colors to exact RGB channels and back", () => {
    assert.deepEqual(hexToRgb("#5E3824"), { r: 94, g: 56, b: 36 });
    assert.deepEqual(hexToRgb("#F7EEF2"), { r: 247, g: 238, b: 242 });
    assert.equal(rgbToHex(94, 56, 36), "#5E3824");
    assert.equal(rgbToHex(255, 127, 192), "#FF7FC0");
    assert.equal(rgbToHex(300, -10, 128.6), "#FF0081");
    assert.equal(clamp(Number.NaN, 0, 1), 0);
  });

  it("converts primary and grayscale colors accurately between RGB and HSV", () => {
    assert.deepEqual(rgbToHsv(255, 0, 0), { h: 0, s: 1, v: 1 });
    assert.deepEqual(rgbToHsv(0, 255, 0), { h: 120, s: 1, v: 1 });
    assert.deepEqual(rgbToHsv(0, 0, 255), { h: 240, s: 1, v: 1 });
    assert.deepEqual(rgbToHsv(255, 255, 255), { h: 0, s: 0, v: 1 });
    assert.deepEqual(rgbToHsv(0, 0, 0), { h: 0, s: 0, v: 0 });

    assert.deepEqual(hsvToRgb(0, 1, 1), { r: 255, g: 0, b: 0 });
    assert.deepEqual(hsvToRgb(60, 1, 1), { r: 255, g: 255, b: 0 });
    assert.deepEqual(hsvToRgb(180, 1, 1), { r: 0, g: 255, b: 255 });
    assert.deepEqual(hsvToRgb(300, 1, 1), { r: 255, g: 0, b: 255 });
    assert.deepEqual(hsvToRgb(360, 1, 1), { r: 255, g: 0, b: 0 });
    assert.equal(hsvToHex(180, 0, 1), "#FFFFFF");
    assert.equal(hsvToHex(180, 0, 0), "#000000");
  });

  it("round-trips Enjoint Profile Canvas Colors and Stamp colors cleanly through HSV", () => {
    for (const hex of [
      "#5E3824",
      "#F7EEF2",
      "#FF7FC0",
      "#FF813E",
      "#FFF0D9",
      "#0A0A0F",
      "#FFFFFF",
      "#000000",
      "#3B62C6",
    ]) {
      const hsv = hexToHsv(hex);
      assert.equal(hsvToHex(hsv.h, hsv.s, hsv.v), hex);
    }
  });
});

describe("pointer coordinate mapping", () => {
  it("maps 2D canvas pointer coordinates to clamped saturation and brightness", () => {
    const rect = { left: 100, top: 50, width: 200, height: 100 };

    assert.deepEqual(pointerToSv(100, 50, rect), { s: 0, v: 1 });
    assert.deepEqual(pointerToSv(300, 50, rect), { s: 1, v: 1 });
    assert.deepEqual(pointerToSv(300, 150, rect), { s: 1, v: 0 });
    assert.deepEqual(pointerToSv(200, 100, rect), { s: 0.5, v: 0.5 });
    assert.deepEqual(pointerToSv(50, 0, rect), { s: 0, v: 1 });
    assert.deepEqual(pointerToSv(999, 999, rect), { s: 1, v: 0 });
  });

  it("maps horizontal hue slider pointer coordinates to clamped degrees [0, 360]", () => {
    const rect = { left: 20, width: 360 };

    assert.equal(pointerToHue(20, rect), 0);
    assert.equal(pointerToHue(200, rect), 180);
    assert.equal(pointerToHue(380, rect), 360);
    assert.equal(pointerToHue(-10, rect), 0);
    assert.equal(pointerToHue(500, rect), 360);
  });
});

describe("getContrastTextColor", () => {
  it("returns light ink on dark Profile Canvas Colors and dark ink on light ones", () => {
    assert.equal(getContrastTextColor("#5E3824"), "#FFFFFF");
    assert.equal(getContrastTextColor("#0A0A0F"), "#FFFFFF");
    assert.equal(getContrastTextColor("#000000"), "#FFFFFF");
    assert.equal(getContrastTextColor("#F7EEF2"), "#18181B");
    assert.equal(getContrastTextColor("#FFFFFF"), "#18181B");
    assert.equal(getContrastTextColor("#FF7FC0"), "#18181B");
  });
});
