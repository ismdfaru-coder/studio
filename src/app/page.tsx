
"use client";

import { useState } from "react";
import type { Provider, SearchParams } from "@/lib/types";
import { INITIAL_PROVIDERS } from "@/lib/constants";
import { FlightSearchForm } from "@/components/flight-search-form";
import { ProviderStatus } from "@/components/provider-status";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PlaneTakeoff, Info } from "lucide-react";
import { estimateFlightPrice } from "@/ai/flows/estimate-flight-price-flow";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function Home() {
  const [providers, setProviders] = useState<Provider[]>(INITIAL_PROVIDERS.map(p => ({ ...p, status: 'idle' })));
  const [isSearching, setIsSearching] = useState(false);
  const [searchCompleted, setSearchCompleted] = useState(false);
  const [currentSearchParams, setCurrentSearchParams] = useState<SearchParams | null>(null);

  const handleSearch = async (searchParams: SearchParams) => {
    setIsSearching(true);
    setSearchCompleted(false);
    setCurrentSearchParams(searchParams);
    
    // Reset providers to searching state
    setProviders(INITIAL_PROVIDERS.map((p) => ({ ...p, status: "searching", priceRange: null })));

    try {
      // Get the estimated price range from the new AI flow
      const priceEstimate = await estimateFlightPrice({ 
        departureCity: searchParams.departureCity, 
        destinationCity: searchParams.destinationCity 
      });

      // Ensure priceEstimate and its properties exist before using them
      if (priceEstimate && typeof priceEstimate.minPrice === 'number' && typeof priceEstimate.maxPrice === 'number') {
        const priceRange = { min: priceEstimate.minPrice, max: priceEstimate.maxPrice };

        // Simulate providers completing their search
        let completedProviders = 0;
        INITIAL_PROVIDERS.forEach((provider, index) => {
          const delay = Math.random() * 1500 + 500 * index;
          setTimeout(() => {
            setProviders((prev) =>
              prev.map((p) =>
                p.name === provider.name
                  ? { ...p, status: "completed", priceRange }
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
      } else {
        // Handle cases where the AI doesn't return a valid estimate
        throw new Error("Invalid price estimate received from AI.");
      }

    } catch (error) {
      console.error("Failed to estimate flight price:", error);
      setIsSearching(false);
      setSearchCompleted(true);
      // Set providers to an error state
      setProviders(prev => prev.map(p => ({...p, status: 'error', priceRange: null})));
    }
  };

  const handleReset = () => {
    setProviders(INITIAL_PROVIDERS.map(p => ({ ...p, status: 'idle' })));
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
                 <div className="flex justify-end mt-4">
                    {searchCompleted && (
                      <Button variant="outline" onClick={handleReset}>New Search</Button>
                    )}
                  </div>
                <Alert className="mt-4">
                  <Info className="h-4 w-4" />
                  <AlertTitle>Price Estimation</AlertTitle>
                  <AlertDescription>
                    Prices shown are AI-powered estimates for a round trip ticket per passenger. Click "Select" to see real-time availability and final pricing on the provider's website.
                  </AlertDescription>
                </Alert>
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
