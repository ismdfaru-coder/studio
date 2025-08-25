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
    
    // Ensure we have valid data before proceeding
    if (!departureCity || !destinationCity || !departureDate) return provider.url;

    const departDate = format(departureDate, 'yyyy-MM-dd');
    const retDate = returnDate ? format(returnDate, 'yyyy-MM-dd') : '';

    switch (provider.name) {
        case "Google Flights":
            // Google Flights uses a specific matrix-based URL format
            const googleUrl = new URL(provider.url);
            googleUrl.hash = `flt=${departureCity}.${destinationCity}.${departDate}${returnDate ? `*${destinationCity}.${departureCity}.${retDate}` : ''};c:USD;e:1;p:${passengers};sd:1;t:f`;
            return googleUrl.toString();

        case "Kayak": {
            // Kayak uses a path-based structure with query params
            const url = new URL(provider.url);
            url.pathname += `/${departureCity}-${destinationCity}/${departDate}`;
            if (retDate) {
                url.pathname += `/${retDate}`;
            }
            url.searchParams.append("adults", passengers.toString());
            url.searchParams.append("sort", "price_a");
            return url.toString();
        }

        case "Expedia": {
             // Expedia has a complex URL structure. This is a common pattern.
             const url = new URL(provider.url);
             url.searchParams.append("leg1", `from:${departureCity},to:${destinationCity},departure:${departDate}TANYT`);
             if (retDate) {
                url.searchParams.append("leg2", `from:${destinationCity},to:${departureCity},departure:${retDate}TANYT`);
             }
             url.searchParams.append("passengers", `adults:${passengers}`);
             url.searchParams.append("mode", "search");
             return url.toString();
        }

        case "Skyscanner": {
            // Skyscanner uses a path-based structure with date formats MMDD
            const departMonthDay = format(departureDate, 'yyMMdd');
            const returnMonthDay = returnDate ? format(returnDate, 'yyMMdd') : '';
            const url = new URL(provider.url);
            url.pathname += `/${departureCity}/${destinationCity}/${departMonthDay}/${returnMonthDay}/`;
            url.searchParams.append("adults", passengers.toString());
            url.searchParams.append("ch", "true");
            return url.toString();
        }
        
        // A generic fallback for other providers that might use standard params
        default: {
            const url = new URL(provider.url);
            url.searchParams.append("from", departureCity);
            url.searchParams.append("to", destinationCity);
            url.searchParams.append("depart_date", departDate);
            if (retDate) {
                url.searchParams.append("return_date", retDate);
            }
            url.searchParams.append("adults", passengers.toString());
            return url.toString();
        }
    }
}
