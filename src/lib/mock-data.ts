
import type { Flight, SearchParams } from './types';
import { CITIES, INITIAL_PROVIDERS } from './constants';

const AIRLINES_BY_PROVIDER: Record<string, { name: string; logo: string }[]> = {
  "Expedia": [
    { name: 'Delta', logo: 'https://placehold.co/40x40/003366/FFFFFF/png?text=DL' },
    { name: 'United', logo: 'https://placehold.co/40x40/00529B/FFFFFF/png?text=UA' },
  ],
  "Kayak": [
    { name: 'American Airlines', logo: 'https://placehold.co/40x40/E61923/FFFFFF/png?text=AA' },
    { name: 'JetBlue', logo: 'https://placehold.co/40x40/003876/FFFFFF/png?text=B6' },
  ],
  "Skyscanner": [
    { name: 'British Airways', logo: 'https://placehold.co/40x40/005BAC/FFFFFF/png?text=BA' },
    { name: 'Lufthansa', logo: 'https://placehold.co/40x40/05164D/FFB700/png?text=LH' },
  ],
  "Google Flights": [
    { name: 'Delta', logo: 'https://placehold.co/40x40/003366/FFFFFF/png?text=DL' },
    { name: 'United', logo: 'https://placehold.co/40x40/00529B/FFFFFF/png?text=UA' },
    { name: 'American Airlines', logo: 'https://placehold.co/40x40/E61923/FFFFFF/png?text=AA' },
  ],
  "Booking.com": [
    { name: 'Emirates', logo: 'https://placehold.co/40x40/D81921/FFFFFF/png?text=EK' },
    { name: 'Qatar Airways', logo: 'https://placehold.co/40x40/5C0632/FFFFFF/png?text=QR' },
  ],
  "British Airways": [{ name: 'British Airways', logo: 'https://placehold.co/40x40/005BAC/FFFFFF/png?text=BA' }],
  "Emirates": [{ name: 'Emirates', logo: 'https://placehold.co/40x40/D81921/FFFFFF/png?text=EK' }],
  "Qatar Airways": [{ name: 'Qatar Airways', logo: 'https://placehold.co/40x40/5C0632/FFFFFF/png?text=QR' }],
  "Lufthansa": [{ name: 'Lufthansa', logo: 'https://placehold.co/40x40/05164D/FFB700/png?text=LH' }],
  "Air France": [{ name: 'Air France', logo: 'https://placehold.co/40x40/002654/FFFFFF/png?text=AF' }],
};


const getRandomElement = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const getRandomTime = (): string => {
  const hour = Math.floor(Math.random() * 24).toString().padStart(2, '0');
  const minute = Math.floor(Math.random() * 60).toString().padStart(2, '0');
  return `${hour}:${minute}`;
};

const getRandomDuration = (): string => {
  const hours = Math.floor(Math.random() * 12) + 2;
  const minutes = Math.floor(Math.random() * 60);
  return `${hours}h ${minutes}m`;
};

const getCityLabel = (code: string) => {
    const city = CITIES.find(c => c.value === code);
    return city ? city.label : code;
}

const generateMockPrice = (cabinClass: 'economy' | 'business'): number => {
    const basePrice = Math.random() * 800 + 150; // Base price between 150 and 950
    const finalPrice = cabinClass === 'business' ? basePrice * (2 + Math.random() * 2) : basePrice; // Business 2x to 4x
    return Math.round(finalPrice / 5) * 5; // Round to nearest 5
}

export const generateLiveFlights = (
  params: Omit<SearchParams, 'userRegion'>,
  provider: string
): Flight[] => {
  // Simulate some providers having no results
  if (Math.random() < 0.1) return [];

  const numFlights = Math.floor(Math.random() * 4) + 1; // 1 to 4 flights per provider
  const flights: Flight[] = [];

  const availableAirlines = AIRLINES_BY_PROVIDER[provider] || [{ name: 'Generic Airline', logo: 'https://placehold.co/40x40.png' }];

  for (let i = 0; i < numFlights; i++) {
    const airline = getRandomElement(availableAirlines);
    flights.push({
      id: `${provider}-${i}-${Date.now()}`,
      provider,
      airline: airline.name,
      airlineLogoUrl: airline.logo,
      departure: {
        city: getCityLabel(params.departureCity),
        code: params.departureCity,
        time: getRandomTime(),
      },
      arrival: {
        city: getCityLabel(params.destinationCity),
        code: params.destinationCity,
        time: getRandomTime(),
      },
      duration: getRandomDuration(),
      stops: Math.floor(Math.random() * 3), // 0, 1, or 2 stops
      price: generateMockPrice(params.cabinClass),
    });
  }

  return flights;
};

