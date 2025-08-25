import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Provider, SearchParams } from './types';
import { format } from "date-fns";
import { CITIES } from "./constants";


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

    const departureCityInfo = CITIES.find(c => c.value === departureCity);
    const destinationCityInfo = CITIES.find(c => c.value === destinationCity);

    // If city info is not found, we cannot proceed with detailed URL generation for some providers.
    if (!departureCityInfo || !destinationCityInfo) return provider.url;


    switch (provider.name) {
        case "Google Flights": {
            const url = new URL(provider.url);
            url.pathname += '/search'; // Use the /search path
            // Format for one-way: /flights/JFK-LHR/2024-12-25
            // Format for round-trip: /flights/JFK-LHR/2024-12-25/2025-01-10
            const path = `/flights/${departureCity}-${destinationCity}/${departDate}${retDate ? `/${retDate}` : ''}`;
            url.searchParams.append('gl', 'us'); // Geo location
            url.searchParams.append('curr', 'USD'); // Currency
            // The actual flight data is in the hash
            url.hash = `flt=${departureCity}.${destinationCity}.${departDate}${returnDate ? `*${destinationCity}.${departureCity}.${retDate}` : ''};c:USD;e:1;p:${passengers};sd:1;t:f`;
            return url.toString().replace('/search#', '#'); // The path is actually in the hash
        }

        case "Kayak": {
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
            const baseUrl = 'https://www.expedia.com/Flights-Search';
            const params = new URLSearchParams();

            params.append('flight-type', 'on');
            params.append('mode', 'search');
            
            // Expedia uses M/d/yyyy format
            const departDateExpedia = format(departureDate, 'M/d/yyyy');

            const leg1 = `from:${departureCityInfo.label} (${departureCityInfo.value}),to:${destinationCityInfo.label} (${destinationCityInfo.value}),departure:${departDateExpedia}TANYT`;
            params.append('leg1', leg1);

            if (returnDate) {
                const returnDateExpedia = format(returnDate, 'M/d/yyyy');
                const leg2 = `from:${destinationCityInfo.label} (${destinationCityInfo.value}),to:${departureCityInfo.label} (${departureCityInfo.value}),departure:${returnDateExpedia}TANYT`;
                params.append('leg2', leg2);
                params.append('trip', 'roundtrip');
                params.append('toDate', returnDateExpedia);
            } else {
                params.append('trip', 'oneway');
            }
            
            params.append('options', 'cabinclass:economy');
            params.append('fromDate', departDateExpedia);
            params.append('passengers', `adults:${passengers},infantinlap:N`);

            return `${baseUrl}?${params.toString()}`;
        }

        case "Skyscanner": {
            const departMonthDay = format(departureDate, 'yyMMdd');
            const returnMonthDay = returnDate ? format(returnDate, 'yyMMdd') : '';
            const url = new URL(provider.url);
            url.pathname += `/${departureCity}/${destinationCity}/${departMonthDay}/${returnMonthDay}/`;
            url.searchParams.append("adults", passengers.toString());
            url.searchParams.append("ch", "true");
            return url.toString();
        }
        
        default: {
            const url = new URL(provider.url);
            url.searchParams.append("from", departureCity);
            url.searchParams.append("to", destinationCity);
            url.search_params.append("depart_date", departDate);
            if (retDate) {
                url.search_params.append("return_date", retDate);
            }
            url.search_params.append("adults", passengers.toString());
            return url.toString();
        }
    }
}
