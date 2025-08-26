
"use client";

import { useMemo } from 'react';
import type { Flight, SearchParams } from '@/lib/types';
import { FlightCard } from './flight-card';
import { Plane } from 'lucide-react';

interface FlightResultsListProps {
    flights: Flight[];
    searchParams: SearchParams | null;
}

export function FlightResultsList({ flights, searchParams }: FlightResultsListProps) {

  if (flights.length === 0) {
    return (
        <div className="text-center py-16 border-dashed border-2 rounded-lg">
            <Plane className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium text-muted-foreground">Waiting for results...</h3>
            <p className="mt-1 text-sm text-muted-foreground">Your flight options will appear here once found.</p>
        </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="space-y-4">
        {flights.map(flight => (
            <FlightCard key={flight.id} flight={flight} searchParams={searchParams} />
        ))}
      </div>
    </div>
  );
}
