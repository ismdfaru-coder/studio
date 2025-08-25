import type { Provider } from './types';
import { 
  ExpediaLogo, 
  KayakLogo, 
  SkyscannerLogo,
  GoogleFlightsLogo,
  BookingComLogo,
  BritishAirwaysLogo,
  EmiratesLogo,
  QatarAirwaysLogo,
  LufthansaLogo,
  AirFranceLogo
} from '@/components/provider-logos';

export const INITIAL_PROVIDERS: Omit<Provider, 'status' | 'priceRange'>[] = [
  { name: "Expedia", logo: ExpediaLogo, url: "https://www.expedia.com/flights" },
  { name: "Kayak", logo: KayakLogo, url: "https://www.kayak.com/flights" },
  { name: "Skyscanner", logo: SkyscannerLogo, url: "https://www.skyscanner.com/flights" },
  { name: "Google Flights", logo: GoogleFlightsLogo, url: "https://www.google.com/flights" },
  { name: "Booking.com", logo: BookingComLogo, url: "https://www.booking.com/flights" },
  { name: "British Airways", logo: BritishAirwaysLogo, url: "https://www.britishairways.com/travel/fx/public/en_us" },
  { name: "Emirates", logo: EmiratesLogo, url: "https://www.emirates.com/us/english/book-a-flight/" },
  { name: "Qatar Airways", logo: QatarAirwaysLogo, url: "https://www.qatarairways.com/en-us/homepage.html" },
  { name: "Lufthansa", logo: LufthansaLogo, url: "https://www.lufthansa.com/us/en/flights" },
  { name: "Air France", logo: AirFranceLogo, url: "https://wwws.airfrance.us/" },
].map(p => ({ ...p, status: 'idle', priceRange: null }));

export const CITIES = [
  { value: "NYC", label: "New York" },
  { value: "LON", label: "London" },
  { value: "PAR", label: "Paris" },
  { value: "TYO", label: "Tokyo" },
  { value: "DXB", label: "Dubai" },
  { value: "LAX", label: "Los Angeles" },
  { value: "SFO", label: "San Francisco" },
  { value: "SIN", label: "Singapore" },
  { value: "SYD", label: "Sydney" },
  { value: "BER", label: "Berlin" },
  { value: "GLA", label: "Glasgow" },
  { value: "MAA", label: "Chennai" },
];
