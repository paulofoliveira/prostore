export { cn } from "cn"
import { ZodError } from "zod";
import qs from 'query-string';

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

// Format currency using formatter:

const CURRENCY_FORMATTER = new Intl.NumberFormat('en-US', {
    currency: 'USD',
    style: 'currency',
    minimumFractionDigits: 2
});

export function formatCurrency(amount: number | string | null) {

    if (typeof amount === 'number') {
        return CURRENCY_FORMATTER.format(amount);
    }

    if (typeof amount === 'string') {
        return CURRENCY_FORMATTER.format(Number(amount));
    }

    return 'NaN';
}

// Shorten UUID:

export function formatId(id: string) {
    return `..${id.substring(id.length - 6)}`;
}

// Format date and times:

export const formatDateTime = (dateString: Date) => {

    const dateTimeOptions: Intl.DateTimeFormatOptions = {
        month: 'short', // abbreviated month name (e.g., 'Oct')
        year: 'numeric', // abbreviated month name (e.g., 'Oct')
        day: 'numeric', // numeric day of the month (e.g., '25')
        hour: 'numeric', // numeric hour (e.g., '8')
        minute: 'numeric', // numeric minute (e.g., '30')
        hour12: true, // use 12-hour clock (true) or 24-hour clock (false)
    };
    const dateOptions: Intl.DateTimeFormatOptions = {
        weekday: 'short', // abbreviated weekday name (e.g., 'Mon')
        month: 'short', // abbreviated month name (e.g., 'Oct')
        year: 'numeric', // numeric year (e.g., '2023')
        day: 'numeric', // numeric day of the month (e.g., '25')
    };
    const timeOptions: Intl.DateTimeFormatOptions = {
        hour: 'numeric', // numeric hour (e.g., '8')
        minute: 'numeric', // numeric minute (e.g., '30')
        hour12: true, // use 12-hour clock (true) or 24-hour clock (false)
    };

    const formattedDateTime: string = new Date(dateString).toLocaleString('en-US', dateTimeOptions);
    const formattedDate: string = new Date(dateString).toLocaleString('en-US', dateOptions);
    const formattedTime: string = new Date(dateString).toLocaleString('en-US', timeOptions);

    return {
        dateTime: formattedDateTime,
        dateOnly: formattedDate,
        timeOnly: formattedTime,
    };
};

// Format Number: 

const NUMBER_FORMATTER = new Intl.NumberFormat('en-US');

export function formatNumber(number: number) {
    return NUMBER_FORMATTER.format(number);
}

// Form the pagination links:

export function formUrlQuery({ params, key, value, }: { params: string; key: string; value: string | null; }) {

    const query = qs.parse(params);
    query[key] = value;

    return qs.stringifyUrl({ url: window.location.pathname, query }, { skipNull: true });
}
