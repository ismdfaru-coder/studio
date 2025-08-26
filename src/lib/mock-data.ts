
import type { Flight, SearchParams } from './types';
import { CITIES } from './constants';

const AIRLINES = [
  { name: 'Delta', logo: 'https://placehold.co/40x40.png' },
  { name: 'United', logo: 'https://placehold.co/40x40.png' },
  { name: 'American', logo: 'https://placehold.co/40x40.png' },
  { name: 'Southwest', logo: 'https://placehold.co/40x40.png' },
  { name: 'JetBlue', logo: 'https://placehold.co/40x40.png' },
];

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
    const finalPrice = cabinClass === 'business' ? basePrice * 2.5 : basePrice;
    return Math.round(finalPrice);
}

export const generateMockFlights = (
  params: Omit<SearchParams, 'userRegion'>,
  provider: string
): Flight[] => {
  const numFlights = Math.floor(Math.random() * 5); // 0 to 4 flights per provider
  if (numFlights === 0) return [];

  const flights: Flight[] = [];

  for (let i = 0; i < numFlights; i++) {
    const airline = getRandomElement(AIRLINES);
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
