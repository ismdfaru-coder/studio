
"use client";

import type { Provider, SearchParams } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { LoaderCircle, CheckCircle, XCircle } from "lucide-react";
import { format } from "date-fns";

type ProviderStatusProps = {
  providers: Provider[];
  searchParams: SearchParams | null;
};

export function ProviderStatus({ providers, searchParams }: ProviderStatusProps) {
    const handleSelectProvider = (provider: Provider) => {
        if (!searchParams) return;

        const { departureCity, destinationCity, departureDate, returnDate, passengers } = searchParams;
        const url = new URL(provider.url);
        const params = new URLSearchParams();

        // This is a generic mapping. Each provider might have different query param names.
        // This is a best-effort attempt.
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

  const sortedProviders = [...providers].sort((a, b) => {
    if (a.status !== 'completed') return 1;
    if (b.status !== 'completed') return -1;
    if (a.bestPrice === null) return 1;
    if (b.bestPrice === null) return -1;
    return a.bestPrice - b.bestPrice;
  });

  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight mb-4">Checking Partners...</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {sortedProviders.map((provider) => (
          <Card key={provider.name} className="flex flex-col justify-between overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{provider.name}</CardTitle>
              <provider.logo className="h-6 w-6 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {provider.status === "searching" && (
                <>
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2 mt-1" />
                </>
              )}
              {provider.status === "completed" && (
                <>
                  {provider.bestPrice ? (
                    <>
                      <div className="text-2xl font-bold text-primary">${provider.bestPrice}</div>
                      <p className="text-xs text-muted-foreground">Best price found</p>
                    </>
                  ) : (
                    <>
                      <div className="text-lg font-semibold text-muted-foreground">No flights</div>
                      <p className="text-xs text-muted-foreground">Try different criteria</p>
                    </>
                  )}
                </>
              )}
               {provider.status === "error" && (
                <div className="flex items-center text-destructive">
                  <XCircle className="h-4 w-4 mr-2"/>
                  <p className="text-sm font-medium">Error</p>
                </div>
              )}
              <div className="flex items-center justify-between pt-1 mt-2">
                  <div className="flex items-center">
                    {provider.status === 'searching' && <LoaderCircle className="h-4 w-4 text-muted-foreground animate-spin"/>}
                    {provider.status === 'completed' && <CheckCircle className="h-4 w-4 text-green-500"/>}
                    <p className="text-xs text-muted-foreground ml-2">
                        {provider.status.charAt(0).toUpperCase() + provider.status.slice(1)}
                    </p>
                  </div>
                  {provider.status === 'completed' && provider.bestPrice && (
                     <Button size="sm" variant="outline" onClick={() => handleSelectProvider(provider)} disabled={!searchParams}>Select</Button>
                  )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
