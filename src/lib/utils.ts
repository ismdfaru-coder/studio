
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

    const { departureCity, destinationCity, departureDate, returnDate, passengers, cabinClass } = searchParams;
    
    // Ensure we have valid data before proceeding
    if (!departureCity || !destinationCity || !departureDate) return provider.url;

    const departDate = format(departureDate, 'yyyy-MM-dd');
    const retDate = returnDate ? format(returnDate, 'yyyy-MM-dd') : '';

    const departureCityInfo = CITIES.find(c => c.value === departureCity);
    const destinationCityInfo = CITIES.find(c => c.value === destinationCity);

    // If city info is not found for some providers, we cannot proceed with detailed URL generation.
    // For others, we might be able to use the raw codes.

    switch (provider.name) {
        case "Google Flights": {
            if (!departureCityInfo || !destinationCityInfo) return provider.url;
            const baseUrl = 'https://www.google.com/travel/flights';
            let q = `Flights to ${destinationCityInfo.label} from ${departureCityInfo.label} on ${departDate}`;
            if (retDate) {
                q += ` through ${retDate}`;
            }

            const params = new URLSearchParams();
            params.set('q', q);
            
            if (passengers > 1) {
                params.set('tp_adults', passengers.toString());
            }

            if (cabinClass && cabinClass !== 'economy') {
                 // sc:e for economy, sc:b for business
                params.set('sc', cabinClass === 'business' ? 'b' : 'e');
            }

            return `${baseUrl}?${params.toString()}`;
        }

        case "Kayak": {
            let kayakUrl = new URL(provider.url);
            
            let path = `/flights/${departureCity}-${destinationCity}/${departDate}`;
            if (retDate) {
                path += `/${retDate}`;
            }
            kayakUrl.pathname = path;
            
            if (passengers > 1) {
                kayakUrl.searchParams.append("adults", passengers.toString());
            }
            if (cabinClass && cabinClass !== 'economy') {
                kayakUrl.searchParams.append("cabin", cabinClass);
            }
            kayakUrl.searchParams.append("sort", "bestflight_a");
            return kayakUrl.toString();
        }

        case "Expedia": {
            if (!departureCityInfo || !destinationCityInfo) return provider.url;
            const baseUrl = 'https://www.expedia.com/Flights-Search';
            const params = new URLSearchParams();
            
            params.append('trip', returnDate ? 'roundtrip' : 'oneway');
            
            const leg1 = `from:${departureCityInfo.label} (${departureCityInfo.value}),to:${destinationCityInfo.label} (${destinationCityInfo.value}),departure:${format(departureDate, 'MM/dd/yyyy')}TANYT`;
            params.append('leg1', leg1);

            if (returnDate) {
                const leg2 = `from:${destinationCityInfo.label} (${destinationCityInfo.value}),to:${departureCityInfo.label} (${departureCityInfo.value}),departure:${format(returnDate, 'MM/dd/yyyy')}TANYT`;
                params.append('leg2', leg2);
            }
            
            params.append('passengers', `adults:${passengers},children:0,infantinlap:N`);
            params.append('mode', 'search');
            
            let cabinClassParam = 'economy';
            if (cabinClass === 'business') cabinClassParam = 'business';
            params.append('options', `cabinclass:${cabinClassParam}`);

            return `${baseUrl}?${params.toString()}`;
        }

        case "Skyscanner": {
            const url = new URL(provider.url);
            
            const departMonthDay = format(departureDate, 'yyMMdd');
            let path = `/transport/flights/${departureCity.toLowerCase()}/${destinationCity.toLowerCase()}/${departMonthDay}`;
            
            if (returnDate) {
                const returnMonthDay = format(returnDate, 'yyMMdd');
                path += `/${returnMonthDay}`;
            }

            url.pathname = path;
            url.searchParams.append("adults", passengers.toString());
            url.searchParams.append("children", "0");
            url.searchParams.append("adultsv2", passengers.toString());
            url.searchParams.append("childrenv2", "");
            url.searchParams.append("infants", "0");
            url.searchParams.append("cabinclass", cabinClass);
            url.searchParams.append("rtn", returnDate ? "1" : "0");
            
            return url.toString();
        }

        case "Booking.com": {
            if (!departureCityInfo || !destinationCityInfo) return provider.url;
            const baseUrl = new URL(provider.url);
            const path = '/flights/search-results/';

            const params = new URLSearchParams({
                type: retDate ? 'ROUNDTRIP' : 'ONEWAY',
                adults: passengers.toString(),
                cabinClass: cabinClass.toUpperCase(),
                children: '',
                from: `${departureCityInfo.value}.CITY`,
                to: `${destinationCityInfo.value}.CITY`,
                fromLocationName: departureCityInfo.label,
                toLocationName: destinationCityInfo.label,
                depart: departDate,
                sort: 'BEST'
            });

            if (retDate) {
                params.append('return', retDate);
            }
            
            return `${baseUrl.origin}${path}?${params.toString()}`;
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
            if (cabinClass) {
                url.searchParams.append("cabin", cabinClass);
            }
            return url.toString();
        }
    }
}
