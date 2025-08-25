
"use client";

import type { Provider, SearchParams } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { LoaderCircle, CheckCircle, XCircle } from "lucide-react";
import { getProviderUrl } from "@/lib/utils";

type ProviderStatusProps = {
  providers: Provider[];
  searchParams: SearchParams | null;
};

export function ProviderStatus({ providers, searchParams }: ProviderStatusProps) {
    const handleSelectProvider = (provider: Provider) => {
        if (!searchParams) return;

        const url = getProviderUrl(provider, searchParams);
        if (url) {
            window.open(url, '_blank');
        }
    }

  const sortedProviders = [...providers].sort((a, b) => {
    // Both have completed and have a valid price range
    if (a.status === 'completed' && a.priceRange && b.status === 'completed' && b.priceRange) {
        return a.priceRange.min - b.priceRange.min;
    }
    // a is completed with price, b is not
    if (a.status === 'completed' && a.priceRange) return -1;
    // b is completed with price, a is not
    if (b.status === 'completed' && b.priceRange) return 1;
    // a is an error, b is not
    if (a.status === 'error' && b.status !== 'error') return 1;
    // b is an error, a is not
    if (b.status === 'error' && a.status !== 'error') return -1;
    // no change in order for other cases
    return 0; 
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
                  {provider.priceRange ? (
                    <>
                      <div className="text-2xl font-bold text-primary">${provider.priceRange.min} - ${provider.priceRange.max}</div>
                      <p className="text-xs text-muted-foreground">Estimated range</p>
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
                  <p className="text-sm font-medium">Estimate Failed</p>
                </div>
              )}
              <div className="flex items-center justify-between pt-1 mt-2">
                  <div className="flex items-center">
                    {provider.status === 'searching' && <LoaderCircle className="h-4 w-4 text-muted-foreground animate-spin"/>}
                    {provider.status === 'completed' && <CheckCircle className="h-4 w-4 text-green-500"/>}
                     {provider.status === 'error' && <XCircle className="h-4 w-4 text-destructive"/>}
                    <p className="text-xs text-muted-foreground ml-2">
                        {provider.status.charAt(0).toUpperCase() + provider.status.slice(1)}
                    </p>
                  </div>
                  {provider.status === 'completed' && provider.priceRange && (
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
