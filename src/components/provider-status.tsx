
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

  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight mb-4">Checking Partners...</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {providers.map((provider) => (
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
                {provider.status === "completed" && (
                  <div className="flex items-center text-green-600">
                    <CheckCircle className="h-4 w-4 mr-2"/>
                    <p className="text-sm font-medium">Ready to search</p>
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
                  <Button size="sm" variant="outline" onClick={() => handleSelectProvider(provider)} disabled={!searchParams || provider.status === 'searching'}>
                    Visit Site
                  </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
