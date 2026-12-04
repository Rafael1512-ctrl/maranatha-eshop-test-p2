import { describe, expect, test } from "bun:test";
import { envFromProcess } from "../../src/env";

const ENV_KEYS = [
    "ADMIN_PASSWORD",
    "ADMIN_SESSION_SECRET",
    "SHIPPING_FLAT_FEE",
    "BANK_NAME",
    "BANK_ACCOUNT_NUMBER",
    "BANK_ACCOUNT_HOLDER",
    "S3_BUCKET",
    "S3_REGION",
    "S3_ENDPOINT",
    "S3_PUBLIC_BASE_URL",
    "S3_ACCESS_KEY_ID",
    "S3_SECRET_ACCESS_KEY",
] as const;

type EnvKey = (typeof ENV_KEYS)[number];

function withEnv<T>(
    values: Partial<Record<EnvKey, string>>,
    run: () => T,
): T {
    const previous = new Map(
        ENV_KEYS.map((key) => [key, process.env[key]] as const),
    );

    for (const key of ENV_KEYS) delete process.env[key];

    for (const key of ENV_KEYS) {
        const value = values[key];
        if (value !== undefined) process.env[key] = value;
    }

    try {
        return run();
    } finally {
        for (const key of ENV_KEYS) {
        const value = previous.get(key);
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
        }
    }
}

const validValues = {
    ADMIN_PASSWORD: "admin-test",
    ADMIN_SESSION_SECRET: "test-secret",
    BANK_NAME: "BCA",
    BANK_ACCOUNT_NUMBER: "1234567890",
    BANK_ACCOUNT_HOLDER: "PT Test",
    S3_BUCKET: "maranatha",
    S3_PUBLIC_BASE_URL: "https://cdn.example.test/maranatha",
    S3_ACCESS_KEY_ID: "test-access",
    S3_SECRET_ACCESS_KEY: "test-secret",
};

describe("envFromProcess", () => {
    test("membentuk Env dari konfigurasi yang lengkap", () => {
        withEnv(
        {
            ...validValues,
            SHIPPING_FLAT_FEE: "15000",
            S3_REGION: "ap-southeast-1",
            S3_ENDPOINT: "http://localhost:9000",
        },
        () => {
            expect(envFromProcess()).toEqual({
            adminPassword: "admin-test",
            adminSessionSecret: "test-secret",
            shippingFlatFee: 15000,
            bankName: "BCA",
            bankAccountNumber: "1234567890",
            bankAccountHolder: "PT Test",
            s3Bucket: "maranatha",
            s3Region: "ap-southeast-1",
            s3Endpoint: "http://localhost:9000",
            s3PublicBaseUrl: "https://cdn.example.test/maranatha",
            awsAccessKeyId: "test-access",
            awsSecretAccessKey: "test-secret",
            });
        },
        );
    });

    test("menggunakan nilai default untuk konfigurasi opsional", () => {
        withEnv(validValues, () => {
            const env = envFromProcess();

        expect(env.shippingFlatFee).toBe(0);
        expect(env.s3Region).toBe("us-east-1");
        expect(env.s3Endpoint).toBeUndefined();
        });
    });

    test("melempar error jika variabel wajib tidak ada", () => {
        withEnv(validValues, () => {
            delete process.env.BANK_NAME;

            expect(() => envFromProcess()).toThrow("env BANK_NAME is required");
        });
    });
});