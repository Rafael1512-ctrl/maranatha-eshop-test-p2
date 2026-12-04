import { Hono } from "hono";
import { describe, expect, test } from "bun:test";
import type { Env } from "../../src/env";
import {
    MEMBER_COOKIE,
    memberIdFromCookie,
    memberToken,
} from "../../src/lib/member-session";

const env: Env = {
    adminPassword: "test",
    adminSessionSecret: "test-secret",
    shippingFlatFee: 0,
    bankName: "BCA",
    bankAccountNumber: "123",
    bankAccountHolder: "Test",
    s3Bucket: "test",
    s3Region: "us-east-1",
    s3PublicBaseUrl: "http://localhost:9000/test",
    awsAccessKeyId: "test",
    awsSecretAccessKey: "test",
};

const app = new Hono();
app.get("/", (c) => c.json({ id: memberIdFromCookie(c, env) }));

describe("member session", () => {
    test("token konsisten untuk secret dan id yang sama", () => {
        expect(memberToken("secret", 7)).toBe(memberToken("secret", 7));
    });

    test("mengembalikan id dari cookie valid", async () => {
        const response = await app.request("/", {
            headers: {
                cookie: `${MEMBER_COOKIE}=${memberToken(env.adminSessionSecret, 7)}`,
        },
    });

    expect(await response.json()).toEqual({ id: 7 });
    });

    test("mengembalikan null untuk cookie yang salah", async () => {
        const response = await app.request("/", {
            headers: { cookie: `${MEMBER_COOKIE}=invalid-token` },
    });

    expect(await response.json()).toEqual({ id: null });
    });

    test("mengembalikan null jika cookie tidak ada", async () => {
        const response = await app.request("/");

        expect(await response.json()).toEqual({ id: null });
    });
});