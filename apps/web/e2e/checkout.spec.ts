import { expect, test } from "@playwright/test";

test("checkout membuat pesanan pending dengan instruksi transfer", async ({ page }) => {
    const hydration = page.waitForResponse((response) =>
        response.url().includes("/api/auth/me"),
    );

    await page.goto("/products/1");
    await hydration;

    await page.getByRole("button", { name: "Tambah ke Cart" }).click();
    await expect(page.getByTestId("cart-badge")).toHaveText("1");

    await page.goto("/checkout");
    await page.getByLabel("Nama").fill("Pembeli E2E");
    await page.getByLabel("Email").fill("e2e@example.com");
    await page.getByLabel("Telepon").fill("081234567890");
    await page.getByLabel("Alamat Pengiriman").fill("Jalan Mawar No. 10, Bandung");

    await page.getByRole("button", { name: "Buat Pesanan" }).click();

    await expect(page).toHaveURL(/\/order\/ORD-[A-Z0-9]{8}$/);
    await expect(page.getByText("Menunggu Pembayaran")).toBeVisible();
    await expect(
        page.getByRole("heading", { name: "Instruksi Pembayaran" }),
    ).toBeVisible();
    await expect(page.getByText("Kaos Katun Maranatha × 1")).toBeVisible();
});