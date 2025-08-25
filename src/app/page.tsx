
"use client";

import { useState } from "react";
import type { Flight, Provider, SearchParams } from "@/lib/types";
import { INITIAL_PROVIDERS } from "@/lib/constants";
import { generateMockFlights } from "@/lib/mock-data";
import { FlightSearchForm } from "@/components/flight-search-form";
import { ProviderStatus } from "@/components/provider-status";
import { FlightResultsList } from "@/components/flight-results-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PlaneTakeoff } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const [providers, setProviders] = useState<Provider[]>(INITIAL_PROVIDERS);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchCompleted, setSearchCompleted] = useState(false);
  const [currentSearchParams, setCurrentSearchParams] = useState<SearchParams | null>(null);

  const handleSearch = (searchParams: SearchParams) => {
    setIsSearching(true);
    setSearchCompleted(false);
    setFlights([]);
    setCurrentSearchParams(searchParams);
    setProviders(INITIAL_PROVIDERS.map((p) => ({ ...p, status: "searching" })));

    let completedProviders = 0;

    INITIAL_PROVIDERS.forEach((provider) => {
      const delay = Math.random() * 2500 + 500;
      setTimeout(() => {
        const newFlights = generateMockFlights(searchParams, provider.name);
        const bestPrice = newFlights.length > 0 ? Math.min(...newFlights.map((f) => f.price)) : null;

        setFlights((prev) => [...prev, ...newFlights]);
        setProviders((prev) =>
          prev.map((p) =>
            p.name === provider.name
              ? { ...p, status: "completed", bestPrice }
              : p
          )
        );

        completedProviders++;
        if (completedProviders === INITIAL_PROVIDERS.length) {
          setIsSearching(false);
          setSearchCompleted(true);
        }
      }, delay);
    });
  };

  const handleReset = () => {
    setProviders(INITIAL_PROVIDERS);
    setFlights([]);
    setIsSearching(false);
    setSearchCompleted(false);
    setCurrentSearchParams(null);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-16 items-center space-x-4 px-4 sm:justify-between sm:space-x-0">
          <div className="flex gap-2 items-center">
            <PlaneTakeoff className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">FlightWise</h1>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <div className="px-4 py-8">
          <div className="grid grid-cols-1 gap-8">
            <Card>
              <CardContent className="p-6">
                <FlightSearchForm onSearch={handleSearch} isSearching={isSearching} />
              </CardContent>
            </Card>

            {(isSearching || searchCompleted) && (
              <>
                <ProviderStatus providers={providers} searchParams={currentSearchParams} />
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold tracking-tight">
                      Flight Results
                    </h2>
                    {searchCompleted && (
                      <Button variant="outline" onClick={handleReset}>New Search</Button>
                    )}
                  </div>
                  {isSearching && flights.length === 0 ? (
                     <div className="space-y-4">
                        <Skeleton className="h-24 w-full" />
                        <Skeleton className="h-24 w-full" />
                        <Skeleton className="h-24 w-full" />
                      </div>
                  ) : (
                    <FlightResultsList flights={flights} searchParams={currentSearchParams} />
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </main>
      <footer className="py-6 md:px-8 md:py-0 border-t">
        <div className="flex flex-col items-center justify-center gap-4 md:h-24 md:flex-row">
          <p className="text-balance text-center text-sm leading-loose text-muted-foreground">
            Built by FlightWise AI. Your intelligent travel companion.
          </p>
        </div>
      </footer>
    </div>
  );
}
