import { expect, test } from "@playwright/test";

test("member bisa daftar, login, lalu logout", async ({ page }) => {
    const hydration = page.waitForResponse((response) =>
        response.url().includes("/api/auth/me"),
    );
    await page.goto("/register");
    await hydration;

    const name = "Member E2E";
    const email = `member-e2e-${Date.now()}@example.com`;
    const password = "password123";

    await page.getByLabel("Nama").fill(name);
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password (min. 6 karakter)").fill(password);
    await page.getByRole("button", { name: "Daftar" }).click();

    await expect(page).toHaveURL("/");
    await expect(page.getByText(name, { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Logout" }).click();
    await expect(page.getByRole("link", { name: "Login" })).toBeVisible();

    await page.goto("/login");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill(password);
    await page.getByRole("button", { name: "Login" }).click();

    await expect(page).toHaveURL("/");
    await expect(page.getByText(name, { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Logout" }).click();
    await expect(page.getByRole("link", { name: "Login" })).toBeVisible();
});