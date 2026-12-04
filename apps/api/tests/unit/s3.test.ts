import { describe, expect, test } from "bun:test";
import type { Env } from "../../src/env";
import { createS3Presigner } from "../../src/lib/s3";

const env: Env = {
    adminPassword: "test",
    adminSessionSecret: "test-secret",
    shippingFlatFee: 0,
    bankName: "BCA",
    bankAccountNumber: "123",
    bankAccountHolder: "Test",
    s3Bucket: "maranatha",
    s3Region: "us-east-1",
    s3Endpoint: "http://localhost:9000",
    s3PublicBaseUrl: "https://cdn.example.test/maranatha",
    awsAccessKeyId: "test-access-key",
    awsSecretAccessKey: "test-secret-key",
};

describe("createS3Presigner", () => {
    test("menolak content type yang tidak diizinkan", async () => {
        const presigner = createS3Presigner(env);

    await expect(
        presigner.createPresignedUpload({
            filename: "file.txt",
            contentType: "text/plain",
        }),
    ).rejects.toThrow("INVALID_CONTENT_TYPE");
});

    test("membuat upload PNG dengan URL dan batas ukuran yang benar", async () => {
        const presigner = createS3Presigner(env);
        const upload = await presigner.createPresignedUpload({
            filename: "photo.png",
            contentType: "image/png",
        });

    expect(upload.uploadUrl).toContain("localhost:9000");
    expect(upload.fields["Content-Type"]).toBe("image/png");
    expect(upload.publicUrl).toMatch(
        /^https:\/\/cdn\.example\.test\/maranatha\/products\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}-photo\.png$/,
    );

    const encodedPolicy = upload.fields["Policy"];
    if (!encodedPolicy) throw new Error("Presigned upload tidak memiliki Policy");

    const policy = Buffer.from(encodedPolicy, "base64").toString("utf8");
    expect(policy).toMatch(/"content-length-range"\s*,\s*1\s*,\s*5242880/);
    });
});