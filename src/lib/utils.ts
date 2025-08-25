import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Provider, SearchParams } from './types';
import { format } from "date-fns";


export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getProviderUrl(provider: Provider, searchParams: SearchParams): string | null {
    if (!searchParams) return null;

    const { departureCity, destinationCity, departureDate, returnDate, passengers } = searchParams;
    
    const departDate = format(departureDate, 'yyyy-MM-dd');
    const retDate = returnDate ? format(returnDate, 'yyyy-MM-dd') : '';

    switch (provider.name) {
        case "Google Flights":
            return `https://www.google.com/flights#flt=${departureCity}.${destinationCity}.${departDate}*${destinationCity}.${departureCity}.${retDate};c:USD;e:1;p:${passengers};sd:1;t:f`;
        case "Kayak": {
            const url = new URL(provider.url);
            url.pathname += `/${departureCity}-${destinationCity}/${departDate}`;
            if (retDate) {
                url.pathname += `/${retDate}`;
            }
            url.searchParams.append("sort", "price_a");
            return url.toString();
        }
        case "Expedia": {
             const url = new URL(provider.url);
             const path = `/Flights-From-${departureCity}-To-${destinationCity}.thtml`;
             const params = new URLSearchParams({
                 "f-num-adults": passengers.toString(),
                 "d1": departDate,
             });
             if (retDate) {
                 params.append("d2", retDate);
             }
             return `${url.origin}${path}?${params.toString()}`;
        }
        // A generic fallback for other providers
        default: {
            const url = new URL(provider.url);
            const params = new URLSearchParams();
            params.append("from", departureCity);
            params.append("to", destinationCity);
            params.append("depart_date", departDate);
            if (retDate) {
                params.append("return_date", retDate);
            }
            params.append("adults", passengers.toString());
            url.search = params.toString();
            return url.toString();
        }
    }
}
