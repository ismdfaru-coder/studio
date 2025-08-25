export type Provider = {
  name: string;
  logo: React.ComponentType<{ className?: string }>;
  status: 'idle' | 'searching' | 'completed' | 'error';
  priceRange: { min: number; max: number } | null;
  url: string;
};

export type Flight = {
  id: string;
  provider: string;
  airline: string;
  airlineLogoUrl: string;
  departure: {
    city: string;
    code: string;
    time: string;
  };
  arrival: {
    city: string;
    code: string;
    time: string;
  };
  duration: string;
  stops: number;
  price: number;
};

export type SearchParams = {
  departureCity: string;
  destinationCity: string;
  departureDate: Date;
  returnDate?: Date;
  passengers: number;
  query?: string | null;
};
