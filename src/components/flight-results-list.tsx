
"use client";

import { useState, useMemo } from 'react';
import type { Flight, SearchParams } from '@/lib/types';
import { FlightCard } from './flight-card';
import { Plane } from 'lucide-react';

const parseDuration = (duration: string): number => {
    const parts = duration.split(' ');
    const hours = parseInt(parts[0].replace('h', ''), 10) || 0;
    const minutes = parseInt(parts[1].replace('m', ''), 10) || 0;
    return hours * 60 + minutes;
}

interface FlightResultsListProps {
    flights: Flight[];
    searchParams: SearchParams | null;
}

export function FlightResultsList({ flights, searchParams }: FlightResultsListProps) {

  const sortedFlights = useMemo(() => {
    return [...flights].sort((a, b) => {
        // Default sort by price
        return a.price - b.price;
    });
  }, [flights]);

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
        {sortedFlights.map(flight => (
            <FlightCard key={flight.id} flight={flight} searchParams={searchParams} />
        ))}
      </div>
    </div>
  );
}
