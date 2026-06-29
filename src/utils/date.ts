import { format, subDays } from 'date-fns';

export const toLocalDate = (value: number | Date = new Date()) => format(value, 'yyyy-MM-dd');
export const toLocalTime = (value: number | Date = new Date()) => format(value, 'HH:mm');
export const daysAgo = (days: number) => toLocalDate(subDays(new Date(), days));
