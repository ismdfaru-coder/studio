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
            url.searchParams.append('gl', 'us');
            url.searchParams.append('curr', 'USD');
            const tfs = `CBwQAhoeEgoyMDI1LTA4LTI2agcIARIDR0xBcgcIARIDTUFBGh4SCjIwMjUtMDgtMzFqBwgBEgNNQUFyBwgBEgNHTEFAAUgBcAGCAQsI____________AZgBAQ`;
            const dynamicTfs = `CBwQAhoeEgoy${departDate.substring(2).replace(/-/g,'')}agcIARID${departureCity}cgcIARID${destinationCity}Gh4SCjIw${retDate ? retDate.substring(2).replace(/-/g,'') : ''}qBwgBEgN${destinationCity}ByBwgBEgN${departureCity}AFAAUgBcAGCAQsI____________AZgBAQ`;
            url.searchParams.append('tfs', tfs);
            // The tfs parameter is very complex. This is a simplified version.
            const path = `/${departureCity}-to-${destinationCity}/?departure=${departDate}${retDate ? `&arrival=${retDate}`:''}&adults=${passengers}`;
            const newUrl = `https://www.google.com/travel/flights/search?tfs=CBwQAhoeEgoyMDI1LTA4LTI2agcIARIDR0xBcgcIARIDTUFBGh4SCjIwMjUtMDgtMzFqBwgBEgNNQUFyBwgBEgNHTEFAAUgBcAGCAQsI____________AZgBAQ`;
            
            let finalUrl = 'https://www.google.com/travel/flights/search';
            const params = new URLSearchParams();

            const flightsData = {
                "tfs": `CBwQAhoeEgoy${departDate.substring(2).replace(/-/g,'')}agcIARID${departureCity}cgcIARID${destinationCity}${retDate ? `Gh4SCjIw${retDate.substring(2).replace(/-/g,'')}qBwgBEgN${destinationCity}ByBwgBEgN${departureCity}`: ''}AFAAUgBcAGCAQsI____________AZgBAQ`
            }
            
            // This is a simplified example, the actual encoding is much more complex
            // and might not work for all cases.
            const urlParams = new URLSearchParams();
            urlParams.append('hl', 'en');
            urlParams.append('gl', 'us');
            urlParams.append('curr', 'USD');

            // Constructing a simplified version of the tfs parameter might not be feasible.
            // A more direct query param approach is safer.
            const directUrl = new URL('https://www.google.com/flights');
            directUrl.pathname += '/#search;';
            directUrl.searchParams.append('f', departureCity);
            directUrl.searchParams.append('t', destinationCity);
            directUrl.searchParams.append('d', departDate);
            if(retDate) {
              directUrl.searchParams.append('r', retDate);
            }
            directUrl.searchParams.append('a', passengers.toString());
            
            // The most reliable method is often a simplified pathname structure
            const pathnameUrl = new URL(provider.url);
            pathnameUrl.pathname += `/search/flights/${departureCity}-to-${destinationCity}`;
            pathnameUrl.searchParams.append("depart", departDate);
            if (retDate) {
              pathnameUrl.searchParams.append("return", retDate);
            }
            pathnameUrl.searchParams.append("adults", passengers.toString());
            
            // Let's go with the hash based approach which is more common
            const hashUrl = new URL(provider.url);
            hashUrl.hash = `flt=${departureCity}.${destinationCity}.${departDate}${retDate ? `*${destinationCity}.${departureCity}.${retDate}` : ''};c:USD;e:1;p:${passengers};sd:1;t:f`;
            return hashUrl.toString();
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
            url.pathname += `/${departureCity}/${destinationCity}/${departMonthDay}${returnMonthDay ? `/${returnMonthDay}`:''}`;
            url.searchParams.append("adults", passengers.toString());
            url.searchParams.append("ch", "true");
            return url.toString();
        }
        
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
