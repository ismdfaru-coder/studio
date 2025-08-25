
"use client";

import type { Provider, SearchParams } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
    if (a.status === 'error' && b.status !== 'error') return 1;
    if (b.status === 'error' && a.status !== 'error') return -1;
    if (a.price === undefined && b.price !== undefined) return 1;
    if (a.price !== undefined && b.price === undefined) return -1;
    if (a.price !== undefined && b.price !== undefined) return a.price - b.price;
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
              <div className="flex flex-col h-16 justify-center">
                {provider.status === "searching" && (
                  <div className="flex items-center text-muted-foreground">
                    <LoaderCircle className="h-4 w-4 mr-2 animate-spin"/>
                    <p className="text-sm font-medium">Searching...</p>
                  </div>
                )}
                {provider.status === "completed" && provider.price !== undefined && (
                  <div>
                    <p className="text-xs text-muted-foreground">From</p>
                    <p className="text-2xl font-bold text-primary">${provider.price}</p>
                  </div>
                )}
                 {provider.status === "completed" && provider.price === undefined && (
                  <div className="flex items-center text-muted-foreground">
                    <CheckCircle className="h-4 w-4 mr-2"/>
                    <p className="text-sm font-medium">No flights found</p>
                  </div>
                )}
                {provider.status === "error" && (
                  <div className="flex items-center text-destructive">
                    <XCircle className="h-4 w-4 mr-2"/>
                    <p className="text-sm font-medium">Error</p>
                  </div>
                )}
              </div>
              <div className="flex items-center justify-end pt-1 mt-2">
                  {(provider.status === 'completed' || provider.status === 'error') && (
                     <Button size="sm" variant="outline" onClick={() => handleSelectProvider(provider)} disabled={!searchParams}>
                       {provider.status === 'completed' && provider.price !== undefined ? 'View Deal' : 'Visit Site'}
                     </Button>
                  )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
