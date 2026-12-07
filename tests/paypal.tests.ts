import { describe, expect, jest, test } from "@jest/globals";
import { generateAccessToken, paypal } from "../lib/paypal";

describe("PayPal", () => {
    test("generates token from paypal", async () => {
        const token = await generateAccessToken();

        expect(typeof token).toBe("string");
        expect(token.length).toBeGreaterThan(0);
    });

    test("creates a paypal order", async () => {
        const order = await paypal.createOrder(10);

        expect(order).toHaveProperty("id");
        expect(order).toHaveProperty("status");
        expect(order.status).toBe("CREATED");
    });

    test("simulate capturing a payment from an order", async () => {

        const orderId = '100';
        const mockCapturePayment = jest
            .spyOn(paypal, "capturePayment")
            .mockResolvedValue({
                status: 'COMPLETED'
            });

        const captureResponse = await paypal.capturePayment(orderId);
        expect(captureResponse).toHaveProperty("status", "COMPLETED");

        mockCapturePayment.mockRestore();
    });
});
