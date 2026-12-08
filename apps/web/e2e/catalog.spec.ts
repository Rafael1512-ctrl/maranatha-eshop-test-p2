import { expect, test } from "@playwright/test";

test("produk masuk cart dan tetap tersimpan setelah reload", async ({ page }) => {
    // page.on("pageerror", (error) => console.log("PAGE ERROR:", error.message));
    // page.on("console", (message) => {
    //     if (message.type() === "error") console.log("CONSOLE ERROR:", message.text());
    // });

    const hydration = page.waitForResponse((response) =>
        response.url().includes("/api/auth/me"),
    );

    await page.goto("/products");
    await hydration;

    await page.getByRole("link", { name: /Kaos Katun Maranatha/ }).click();
    await page.getByRole("button", { name: "Tambah ke Cart" }).click();

    // console.log(
    //     "cart localStorage:",
    //     await page.evaluate(() => localStorage.getItem("cart")),
    // );

    await expect(page.getByTestId("cart-badge")).toHaveText("1");

    await page.reload();
    await expect(page.getByTestId("cart-badge")).toHaveText("1");

    await page.goto("/cart");
    await expect(page.getByRole("heading", { name: "Cart" })).toBeVisible();
    await expect(page.getByText("Kaos Katun Maranatha")).toBeVisible();
    await expect(page.getByRole("spinbutton")).toHaveValue("1");
});

test("beranda dan katalog menampilkan produk", async ({ page }) => {
    const hydration = page.waitForResponse((response) =>
        response.url().includes("/api/auth/me"),
    );

    await page.goto("/");
    await hydration;
    await expect(
        page.getByRole("heading", { name: "Maranatha", exact: true }),
    ).toBeVisible();

    await page.goto("/products");
    await expect(
        page.getByRole("heading", { name: "Semua Produk" }),
    ).toBeVisible();
    await expect(
        page.getByRole("heading", { name: "Kaos Katun Maranatha" }),
    ).toBeVisible();
});

// test("diagnosis baca cart dari localStorage", async ({ page }) => {
//     await page.addInitScript(() => {
//         localStorage.setItem("cart", JSON.stringify({ 1: 1 }));
//     });

//     await page.goto("/products");
//     await expect(page.getByTestId("cart-badge")).toHaveText("1");
// });