
"use client";

import Image from "next/image";
import type { Flight, SearchParams } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ArrowRight, Clock } from "lucide-react";
import { format } from "date-fns";
import { INITIAL_PROVIDERS } from "@/lib/constants";

interface FlightCardProps {
    flight: Flight;
    searchParams: SearchParams | null;
}

export function FlightCard({ flight, searchParams }: FlightCardProps) {
    const handleViewDeal = () => {
        if (!searchParams) return;
    
        const provider = INITIAL_PROVIDERS.find(p => p.name === flight.provider);
        if (!provider) return;

        const { departureCity, destinationCity, departureDate, returnDate, passengers } = searchParams;
        const url = new URL(provider.url);
        const params = new URLSearchParams();

        if (provider.name === "Google Flights") {
             const departDate = departureDate ? format(departureDate, 'yyyy-MM-dd') : '';
             const retDate = returnDate ? format(returnDate, 'yyyy-MM-dd') : '';
             const url = `https://www.google.com/flights#flt=${departureCity}.${destinationCity}.${departDate}*${destinationCity}.${departureCity}.${retDate};c:USD;e:1;sd:1;t:f;tt:o`;
             window.open(url, '_blank');
             return;
        } else if (provider.name === "Kayak") {
            params.append("origin", departureCity);
            params.append("destination", destinationCity);
        } else {
            params.append("from", departureCity);
            params.append("to", destinationCity);
        }

        if (departureDate) {
            params.append("depart_date", format(departureDate, 'yyyy-MM-dd'));
        }
        if (returnDate) {
            params.append("return_date", format(returnDate, 'yyyy-MM-dd'));
        }
        params.append("adults", passengers.toString());
        
        url.search = params.toString();
        window.open(url.toString(), '_blank');
    }

  return (
    <Card className="hover:shadow-lg transition-shadow duration-300">
      <CardContent className="p-4 flex flex-col md:flex-row items-center gap-4">
        <div className="flex items-center gap-4 w-full md:w-1/4">
          <Image
            src={flight.airlineLogoUrl}
            alt={`${flight.airline} logo`}
            width={40}
            height={40}
            className="rounded-full"
            data-ai-hint="airline logo"
          />
          <div>
            <p className="font-semibold">{flight.airline}</p>
            <p className="text-xs text-muted-foreground">via {flight.provider}</p>
          </div>
        </div>
        
        <div className="flex items-center justify-between w-full md:w-1/2">
            <div className="text-center md:text-left">
                <p className="text-xl font-mono">{flight.departure.time}</p>
                <p className="text-sm text-muted-foreground">{flight.departure.code}</p>
            </div>
            
            <div className="flex-1 mx-4 text-center">
                <div className="text-xs text-muted-foreground">{flight.duration}</div>
                <div className="relative h-1 bg-border rounded-full my-1">
                    <div className="absolute top-1/2 left-0 -translate-y-1/2 w-full flex justify-center">
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                </div>
                <div className="text-xs font-medium text-primary">
                    {flight.stops === 0 ? 'Non-stop' : `${flight.stops} stop${flight.stops > 1 ? 's' : ''}`}
                </div>
            </div>

            <div className="text-center md:text-right">
                <p className="text-xl font-mono">{flight.arrival.time}</p>
                <p className="text-sm text-muted-foreground">{flight.arrival.code}</p>
            </div>
        </div>
        
        <Separator orientation="vertical" className="h-16 hidden md:block" />
        
        <div className="flex flex-col items-center justify-center w-full md:w-1/4 text-center md:text-right mt-4 md:mt-0">
          <p className="text-3xl font-bold text-primary">${flight.price}</p>
          <p className="text-sm text-muted-foreground">per passenger</p>
          <Button className="mt-2 w-full md:w-auto" size="sm" onClick={handleViewDeal} disabled={!searchParams}>View Deal</Button>
        </div>
      </CardContent>
    </Card>
  );
}
