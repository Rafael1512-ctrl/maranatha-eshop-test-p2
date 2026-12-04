import { describe, expect, test } from "bun:test";
import { adminPasswordMatches, adminToken } from "../../src/lib/auth";

describe("adminToken", () => {
    test("stabil untuk secret yang sama", () => {
        expect(adminToken("secret")).toBe(adminToken("secret"));
    });

    test("berbeda untuk secret yang berbeda", () => {
        expect(adminToken("secret-a")).not.toBe(adminToken("secret-b"));
    });
});

describe("adminPasswordMatches", () => {
    test("menerima password yang sama", () => {
        expect(adminPasswordMatches("password", "password")).toBe(true);
    });

    test("menolak password yang berbeda", () => {
        expect(adminPasswordMatches("wrong", "password")).toBe(false);
    });

    test("menolak password dengan panjang berbeda", () => {
        expect(adminPasswordMatches("short", "longer-password")).toBe(false);
    });
});
