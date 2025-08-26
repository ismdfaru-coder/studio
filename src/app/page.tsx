
"use client";

import { useEffect, useState } from "react";
import type { Provider, SearchParams, Flight } from "@/lib/types";
import { INITIAL_PROVIDERS } from "@/lib/constants";
import { FlightSearchForm } from "@/components/flight-search-form";
import { ProviderStatus } from "@/components/provider-status";
import { FlightResultsList } from "@/components/flight-results-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PlaneTakeoff, Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { generateMockFlights } from "@/lib/mock-data";

export default function Home() {
  const [providers, setProviders] = useState<Provider[]>(INITIAL_PROVIDERS.map(p => ({ ...p, status: 'idle' })));
  const [flights, setFlights] = useState<Flight[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchCompleted, setSearchCompleted] = useState(false);
  const [currentSearchParams, setCurrentSearchParams] = useState<SearchParams | null>(null);
  const [userRegion, setUserRegion] = useState('US');

  useEffect(() => {
    try {
      const region = Intl.DateTimeFormat().resolvedOptions().locale.split('-')[1];
      if (region) {
        setUserRegion(region);
      }
    } catch (e) {
      console.error("Could not determine user region.", e);
    }
  }, []);

  const handleSearch = async (searchParams: Omit<SearchParams, 'userRegion'>) => {
    setIsSearching(true);
    setSearchCompleted(false);
    setFlights([]);
    
    const fullSearchParams = { ...searchParams, userRegion };
    setCurrentSearchParams(fullSearchParams);
    
    setProviders(INITIAL_PROVIDERS.map((p) => ({ ...p, status: "searching" })));

    let completedProviders = 0;
    const allFlights: Flight[] = [];

    INITIAL_PROVIDERS.forEach((provider, index) => {
      const delay = Math.random() * 1500 + 500 * index;
      setTimeout(() => {
        const mockFlights = generateMockFlights(fullSearchParams, provider.name);
        
        if (mockFlights.length > 0) {
          allFlights.push(...mockFlights);
          setFlights(prev => [...prev, ...mockFlights]);
        }

        setProviders((prev) =>
          prev.map((p) =>
            p.name === provider.name ? { ...p, status: "completed" } : p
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
    setProviders(INITIAL_PROVIDERS.map(p => ({ ...p, status: 'idle' })));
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
            <div>
              <h1 className="text-2xl font-bold text-foreground">FlyHigh</h1>
              <p className="text-xs text-muted-foreground">Compare flights instantly, find the cheapest prices, and skip the hassle!</p>
            </div>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 gap-8">
            <Card>
              <CardContent className="p-6">
                <FlightSearchForm onSearch={handleSearch} isSearching={isSearching} />
              </CardContent>
            </Card>

            {(isSearching || searchCompleted) && (
              <div className="space-y-8">
                <ProviderStatus providers={providers} searchParams={currentSearchParams} />
                <FlightResultsList flights={flights} searchParams={currentSearchParams} />
                 <div className="flex justify-end mt-4">
                    {searchCompleted && (
                      <Button variant="outline" onClick={handleReset}>New Search</Button>
                    )}
                  </div>
              </div>
            )}
             {searchCompleted && flights.length > 0 && (
                <Alert className="mt-4">
                  <Info className="h-4 w-4" />
                  <AlertTitle>Disclaimer</AlertTitle>
                  <AlertDescription>
                    Prices shown are for demonstration purposes. Click "View Deal" to see real-time availability and final pricing on the provider's website.
                  </AlertDescription>
                </Alert>
              )}
          </div>
        </div>
      </main>
      <footer className="py-6 md:px-8 md:py-0 border-t">
        <div className="flex flex-col items-center justify-center gap-4 md:h-24 md:flex-row">
          <p className="text-balance text-center text-sm leading-loose text-muted-foreground">
            Built by FlyHigh AI. Your intelligent travel companion.
          </p>
        </div>
      </footer>
    </div>
  );
}
