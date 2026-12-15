import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  hexToHsv,
  hsvToHex,
  parseHexInput,
} from "./colorUtils.js";

describe("colorUtils HSV / HEX conversions", () => {
  it("converts known Figma stamp colors between HEX and HSV accurately", () => {
    const orange = hexToHsv("#FF813E");
    assert.ok(orange.h >= 20 && orange.h <= 22, `expected hue ~21, got ${orange.h}`);
    assert.ok(orange.s >= 75 && orange.s <= 76, `expected sat ~76, got ${orange.s}`);
    assert.equal(orange.v, 100);
    assert.equal(hsvToHex(orange.h, orange.s, orange.v), "#FF813E");

    const cream = hexToHsv("#FFF0D9");
    assert.equal(hsvToHex(cream.h, cream.s, cream.v), "#FFF0D9");
  });

  it("handles pure primaries, white, black, and hue wrap-around", () => {
    assert.equal(hsvToHex(0, 100, 100), "#FF0000");
    assert.equal(hsvToHex(120, 100, 100), "#00FF00");
    assert.equal(hsvToHex(240, 100, 100), "#0000FF");
    assert.equal(hsvToHex(360, 100, 100), "#FF0000");
    assert.equal(hsvToHex(180, 0, 100), "#FFFFFF");
    assert.equal(hsvToHex(180, 0, 0), "#000000");
  });

  it("parses valid user-typed hex inputs with or without leading #", () => {
    assert.equal(parseHexInput("#ff813e"), "#FF813E");
    assert.equal(parseHexInput("fff0d9"), "#FFF0D9");
    assert.equal(parseHexInput(" #abc "), "#AABBCC");
    assert.equal(parseHexInput("f0a"), "#FF00AA");
    assert.equal(parseHexInput("#12345"), null);
    assert.equal(parseHexInput("not-hex"), null);
    assert.equal(parseHexInput(""), null);
  });
});
