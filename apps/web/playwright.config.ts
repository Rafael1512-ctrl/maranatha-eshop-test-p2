import { defineConfig } from "@playwright/test";

export default defineConfig({
    testDir: "./e2e",
    use: {
        baseURL: "http://127.0.0.1:5173",
        trace: "retain-on-failure",
    },
    webServer: {
        command: "bun run --bun vite dev --host 127.0.0.1",
        url: "http://127.0.0.1:5173",
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
    },
});