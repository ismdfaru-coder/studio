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

export const INITIAL_PROVIDERS: Omit<Provider, 'status' | 'bestPrice'>[] = [
  { name: "Expedia", logo: ExpediaLogo },
  { name: "Kayak", logo: KayakLogo },
  { name: "Skyscanner", logo: SkyscannerLogo },
  { name: "Google Flights", logo: GoogleFlightsLogo },
  { name: "Booking.com", logo: BookingComLogo },
  { name: "British Airways", logo: BritishAirwaysLogo },
  { name: "Emirates", logo: EmiratesLogo },
  { name: "Qatar Airways", logo: QatarAirwaysLogo },
  { name: "Lufthansa", logo: LufthansaLogo },
  { name: "Air France", logo: AirFranceLogo },
].map(p => ({ ...p, status: 'idle', bestPrice: null }));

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
];
