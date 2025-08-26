
"use client";

import { useState, useMemo } from 'react';
import type { Flight, SearchParams } from '@/lib/types';
import { FlightCard } from './flight-card';
import { Button } from './ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowUpDown, Plane, Ticket } from 'lucide-react';

type SortKey = 'price' | 'duration' | 'stops';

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
  const [sortBy, setSortBy] = useState<SortKey>('price');

  const sortedFlights = useMemo(() => {
    return [...flights].sort((a, b) => {
      switch (sortBy) {
        case 'duration':
          return parseDuration(a.duration) - parseDuration(b.duration);
        case 'stops':
          return a.stops - b.stops;
        case 'price':
        default:
          return a.price - b.price;
      }
    });
  }, [flights, sortBy]);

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
      <div className="flex justify-between items-center gap-2">
        <div className="flex items-center gap-2">
            <Ticket className="h-5 w-5 text-primary" />
            <p className="font-semibold">Found {flights.length} flights</p>
        </div>
        <div className="flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
            <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortKey)}>
            <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="price">Price (Lowest)</SelectItem>
                <SelectItem value="duration">Duration (Shortest)</SelectItem>
                <SelectItem value="stops">Stops (Fewest)</SelectItem>
            </SelectContent>
            </Select>
        </div>
      </div>
      <div className="space-y-4">
        {sortedFlights.map(flight => (
            <FlightCard key={flight.id} flight={flight} searchParams={searchParams} />
        ))}
      </div>
    </div>
  );
}
