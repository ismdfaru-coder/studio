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
            const url = new URL('https://www.google.com/travel/flights');
            url.pathname += '/search';
            url.searchParams.append('flights', [
                `f=${departureCityInfo.value}`,
                `t=${destinationCityInfo.value}`,
                `d=${departDate}`
            ].join(';'));
            if (returnDate) {
                 url.searchParams.append('flights', [
                    `f=${destinationCityInfo.value}`,
                    `t=${departureCityInfo.value}`,
                    `d=${retDate}`
                ].join(';'));
            }
            url.searchParams.append('gl', 'us');
            url.searchParams.append('hl', 'en');
            url.searchParams.append('c', 'USD');
            url.searchParams.append('pax', `${passengers},0,0`);
            return url.toString();
        }

        case "Kayak": {
            const url = new URL(provider.url);
            url.pathname += `/flights/${departureCity}-${destinationCity}/${departDate}`;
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
            params.append('passengers', `adults:${passengers},children:0,infantinlap:N`);
            params.append('mode', 'search');


            return `${baseUrl}?${params.toString()}`;
        }

        case "Skyscanner": {
            const departMonthDay = format(departureDate, 'yyMMdd');
            const returnMonthDay = returnDate ? format(returnDate, 'yyMMdd') : '';
            const url = new URL(provider.url);
            url.pathname += `/transport/flights/${departureCity.toLowerCase()}/${destinationCity.toLowerCase()}/${departMonthDay}${returnMonthDay ? `/${returnMonthDay}`:''}`;
            url.searchParams.append("adults", passengers.toString());
            url.searchParams.append("adultsv2", passengers.toString());
            url.searchParams.append("cabinclass", "economy");
            url.searchParams.append("children", "0");
            url.searchParams.append("childrenv2", "");
            url.searchParams.append("inboundaltsenabled", "false");
            url.searchParams.append("infants", "0");
            url.searchParams.append("market", "UK");
            url.searchParams.append("outboundaltsenabled", "false");
            url.searchParams.append("preferdirects", "false");
            url.searchParams.append("ref", "home");
            url.searchParams.append("rtn", returnDate ? "1" : "0");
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
