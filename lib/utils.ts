export { cn } from "cn"
import { ZodError } from "zod";

// Format number with decimal places:

export function formatNumberWithDecimal(value: number): string {
    const [intValue, decimalValue] = value.toString().split('.');
    return decimalValue ? `${intValue}.${decimalValue.padEnd(2, '0')}` : `${intValue}.00`;
}

// Format errors:
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function formatError(error: any) {

    if (error instanceof ZodError) {
        return error.issues.map((issue) => issue.message).join(". ");
    }

    if (error instanceof Error) {
        return error.message;
    }

    return "Unknown error.";
}

// Round number to 2 decimal places:

export function round2(value: number | string) {

    if (typeof value === 'number') {
        return Math.round(((value + Number.EPSILON) * 100)) / 100;
    }

    if (typeof value === 'string') {
        return Math.round(((Number(value) + Number.EPSILON) * 100)) / 100;
    }

    throw new Error("Value is not a number or string");
}