import { describe, expect, test } from "bun:test";
import { createOrderSchema } from "shared";

const validOrder = {
    customerName: "Test Buyer",
    customerEmail: "buyer@example.com",
    customerPhone: "081234567890",
    shippingAddress: "Jalan Mawar No. 10",
    items: [{ productId: 1, qty: 1 }],
};

describe("createOrderSchema", () => {
    test("menolak email yang tidak valid", () => {
        const result = createOrderSchema.safeParse({
        ...validOrder,
        customerEmail: "bukan-email",
        });

        expect(result.success).toBe(false);
    });

    test("menolak qty lebih dari 99", () => {
        const result = createOrderSchema.safeParse({
        ...validOrder,
        items: [{ productId: 1, qty: 100 }],
        });

        expect(result.success).toBe(false);
    });

    test("menerima batas qty 99", () => {
    const result = createOrderSchema.safeParse({
        ...validOrder,
        items: [{ productId: 1, qty: 99 }],
    });

        expect(result.success).toBe(true);
    });

    test("menolak alamat yang kurang dari 10 karakter", () => {
        const result = createOrderSchema.safeParse({
        ...validOrder,
        shippingAddress: "Jalan",
        });

        expect(result.success).toBe(false);
    });

    test("menghapus harga dan total yang dikirim client", () => {
        const result = createOrderSchema.safeParse({
        ...validOrder,
        total: 1,
        items: [{ productId: 1, qty: 1, price: 999999 }],
        });

        expect(result.success).toBe(true);
        if (!result.success) throw new Error("Order valid seharusnya diterima");

        expect(result.data).toEqual(validOrder);
    });
});