import type { Flight, SearchParams } from './types';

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

export const generateMockFlights = (
  params: SearchParams,
  provider: string
): Flight[] => {
  const numFlights = Math.floor(Math.random() * 5) + 1; // 1 to 5 flights per provider
  const flights: Flight[] = [];

  for (let i = 0; i < numFlights; i++) {
    const airline = getRandomElement(AIRLINES);
    flights.push({
      id: `${provider}-${i}-${Date.now()}`,
      provider,
      airline: airline.name,
      airlineLogoUrl: airline.logo,
      departure: {
        city: params.departureCity,
        code: params.departureCity.substring(0, 3).toUpperCase(),
        time: getRandomTime(),
      },
      arrival: {
        city: params.destinationCity,
        code: params.destinationCity.substring(0, 3).toUpperCase(),
        time: getRandomTime(),
      },
      duration: getRandomDuration(),
      stops: Math.floor(Math.random() * 3), // 0, 1, or 2 stops
      price: Math.floor(Math.random() * 800) + 200, // Price between 200 and 1000
    });
  }

  return flights;
};
