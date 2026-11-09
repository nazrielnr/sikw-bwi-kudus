import { describe, it, expect } from "vitest";
import { diffFields } from "../src/utils/audit-diff";

describe("diffFields", () => {
  it("hanya mengembalikan field yang berubah", () => {
    const d = diffFields({ amount: 100, name: "A" }, { amount: 250, name: "A" }, ["amount", "name"]);
    expect(d).toEqual({ amount: { from: 100, to: 250 } });
  });
  it("mengabaikan field yang tidak dikirim", () => {
    expect(diffFields({ amount: 100 }, {}, ["amount"])).toEqual({});
  });
  it("menganggap null, undefined, dan string kosong sama", () => {
    expect(diffFields({ phone: null }, { phone: "" }, ["phone"])).toEqual({});
    expect(diffFields({ phone: "" }, { phone: "0812" }, ["phone"])).toEqual({ phone: { from: null, to: "0812" } });
  });
});
