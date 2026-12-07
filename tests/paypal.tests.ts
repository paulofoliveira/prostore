import { describe, expect, test } from "@jest/globals";
import { generateAccessToken } from "../lib/paypal";

describe("PayPal", () => {
    test("generates token from paypal", async () => {
        const token = await generateAccessToken();

        expect(typeof token).toBe("string");
        expect(token.length).toBeGreaterThan(0);
    });
});
