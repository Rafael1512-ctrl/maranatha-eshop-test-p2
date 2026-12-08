import { expect, test } from "@playwright/test";

test("admin menyetujui pesanan hasil checkout", async ({ page }) => {
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword) {
        throw new Error("ADMIN_PASSWORD belum dimuat ke proses Playwright");
    }

    const hydration = page.waitForResponse((response) =>
        response.url().includes("/api/auth/me"),
    );
    await page.goto("/products/1");
    await hydration;

    await page.getByRole("button", { name: "Tambah ke Cart" }).click();
    await expect(page.getByTestId("cart-badge")).toHaveText("1");

    await page.goto("/checkout");
    await page.getByLabel("Nama").fill("Pembeli E2E");
    await page.getByLabel("Email").fill(`e2e-${Date.now()}@example.com`);
    await page.getByLabel("Telepon").fill("081234567890");
    await page.getByLabel("Alamat Pengiriman").fill("Jalan Mawar No. 10, Bandung");
    await page.getByRole("button", { name: "Buat Pesanan" }).click();

    await expect(page).toHaveURL(/\/order\/ORD-[A-Z0-9]{8}$/);
    const orderPath = new URL(page.url()).pathname;
    const orderCode = orderPath.split("/").pop()!;

    await page.goto("/admin");
    await page.getByLabel("Password Admin").fill(adminPassword);
    await page.getByRole("button", { name: "Masuk" }).click();

    const orderRow = page.locator("div.p-4").filter({ hasText: orderCode });
    await expect(orderRow).toBeVisible();
    await orderRow.getByRole("button", { name: "Approve" }).click();
    await expect(orderRow).toHaveCount(0);
});