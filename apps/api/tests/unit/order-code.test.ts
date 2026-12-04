import { describe, expect, test } from "bun:test";
import { generateOrderCode } from "../../src/lib/order-code";

describe("generateOrderCode", () => {
    test("menghasilkan kode dengan prefix dan alfabet yang diizinkan", () => {
        for (let i = 0; i < 100; i++) {
            expect(generateOrderCode()).toMatch(
                /^ORD-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/,
            );
        }
    });
});
