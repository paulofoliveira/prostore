export { cn } from "cn"

// Format number with decimal places:

export function formatNumberWithDecimal(value: number): string {
    const [intValue, decimalValue] = value.toString().split('.');
    return decimalValue ? `${intValue}.${decimalValue.padEnd(2, '0')}` : `${intValue}.00`;
}
