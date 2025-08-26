
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { format, parseISO } from "date-fns";
import { cn } from "@/lib/utils";
import { CITIES, INITIAL_PROVIDERS } from "@/lib/constants";
import { getProviderUrl } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { VoiceInput } from "@/components/voice-input";
import type { SearchParams } from "@/lib/types";
import { CalendarIcon, Users, ArrowRightLeft, Search, LoaderCircle, Briefcase, ExternalLink } from "lucide-react";
import { processTravelQuery } from "@/ai/flows/process-travel-query";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";


const formSchema = z.object({
  departureCity: z.string().min(1, "Departure city is required."),
  destinationCity: z.string().min(1, "Destination city is required."),
  departureDate: z.date({ required_error: "Departure date is required." }),
  returnDate: z.date().optional(),
  passengers: z.number().min(1).max(10),
  cabinClass: z.enum(['economy', 'business']),
  query: z.string().optional(),
});

type FlightSearchFormProps = {
  onSearch: (data: Omit<SearchParams, 'userRegion'>) => void;
  isSearching: boolean;
};

export function FlightSearchForm({ onSearch, isSearching }: FlightSearchFormProps) {
  const { toast } = useToast();
  const [isProcessingAi, setIsProcessingAi] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      passengers: 1,
      cabinClass: 'economy',
      query: "",
    },
  });

  const queryValue = form.watch("query");

  useEffect(() => {
    const processQuery = async () => {
      if (queryValue && queryValue.length > 5) { // Basic check to avoid firing on every keystroke
        setIsProcessingAi(true);
        try {
            const result = await processTravelQuery({ query: queryValue });
            
            if (result.departureCity) form.setValue('departureCity', result.departureCity, { shouldValidate: true });
            if (result.destinationCity) form.setValue('destinationCity', result.destinationCity, { shouldValidate: true });
            if (result.departureDate) form.setValue('departureDate', parseISO(result.departureDate), { shouldValidate: true });
            if (result.returnDate) form.setValue('returnDate', parseISO(result.returnDate), { shouldValidate: true });
            if (result.passengers) form.setValue('passengers', result.passengers, { shouldValidate: true });
            
            // Check if all required fields are now populated by the AI
            const { departureCity, destinationCity, departureDate } = form.getValues();
            if (departureCity && destinationCity && departureDate) {
              toast({ title: "AI Search Complete", description: "Your travel plan is ready. Starting search..." });
              form.handleSubmit(onSubmit)();
            } else {
               toast({ title: "AI Search Updated", description: "We've filled in what we could. Please complete the form." });
            }

        } catch (error) {
            console.error("AI query processing failed", error);
            toast({ variant: 'destructive', title: "AI Error", description: "Could not process your travel query." });
        } finally {
            setIsProcessingAi(false);
        }
      }
    };
    
    const handler = setTimeout(() => {
        processQuery();
    }, 1000); // Debounce AI processing

    return () => clearTimeout(handler);
  }, [queryValue, form, toast]);


  function onSubmit(values: z.infer<typeof formSchema>) {
    onSearch(values);
  }

  const handleVoiceInput = (text: string) => {
    form.setValue("query", text, { shouldValidate: true });
  };
  
  const handleSearchAllProviders = async () => {
    const isValid = await form.trigger();
    if (!isValid) {
      toast({
        variant: 'destructive',
        title: "Incomplete Form",
        description: "Please fill out all required fields before searching all providers.",
      });
      return;
    }

    const searchParams = form.getValues();
    const metaSearchProviders = INITIAL_PROVIDERS.filter(p => ["Kayak", "Expedia", "Skyscanner", "Google Flights", "Booking.com"].includes(p.name));
    
    metaSearchProviders.forEach(provider => {
        const url = getProviderUrl(provider, searchParams);
        if (url) {
            window.open(url, '_blank');
        }
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-start">
          <FormField
            control={form.control}
            name="departureCity"
            render={({ field }) => (
              <FormItem className="lg:col-span-1">
                <FormLabel>From</FormLabel>
                <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select departure" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {CITIES.map(city => (
                      <SelectItem key={city.value} value={city.value}>{city.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex items-center justify-center self-end h-10">
            <ArrowRightLeft className="h-5 w-5 text-muted-foreground hidden lg:block" />
          </div>
          <FormField
            control={form.control}
            name="destinationCity"
            render={({ field }) => (
              <FormItem className="lg:col-span-1">
                <FormLabel>To</FormLabel>
                <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select destination" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {CITIES.map(city => (
                      <SelectItem key={city.value} value={city.value}>{city.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-2 gap-4 lg:col-span-2">
            <FormField
              control={form.control}
              name="departureDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Depart</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="returnDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Return</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) =>
                          date < (form.getValues("departureDate") || new Date())
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
             <FormField
                control={form.control}
                name="passengers"
                render={({ field }) => (
                <FormItem className="md:col-span-1">
                    <FormLabel>Passengers</FormLabel>
                    <div className="relative">
                        <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value) || 1)} value={field.value} className="pl-9" min={1} max={10} />
                    </div>
                    <FormMessage />
                </FormItem>
                )}
            />
             <FormField
                control={form.control}
                name="cabinClass"
                render={({ field }) => (
                <FormItem className="md:col-span-1">
                    <FormLabel>Cabin Class</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                            <SelectTrigger>
                                <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <div className="pl-5">
                                    <SelectValue placeholder="Select class" />
                                </div>
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            <SelectItem value="economy">Economy</SelectItem>
                            <SelectItem value="business">Business</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="query"
                render={({ field }) => (
                    <FormItem className="md:col-span-2">
                        <FormLabel>AI-Powered Search</FormLabel>
                        <div className="relative">
                            <FormControl>
                                <Input placeholder="Or... tell us your travel plans (e.g., 'weekend trip to Paris next month for 2 people')" {...field} />
                            </FormControl>
                            <VoiceInput onTextReceived={handleVoiceInput} disabled={isSearching || isProcessingAi} />
                        </div>
                    </FormItem>
                )}
            />
        </div>
        <div className="flex justify-end gap-2">
            <Button type="button" size="lg" variant="outline" onClick={handleSearchAllProviders} disabled={isSearching || isProcessingAi}>
              <ExternalLink className="mr-2 h-4 w-4" />
              Search All Providers
            </Button>
            <Button type="submit" size="lg" disabled={isSearching || isProcessingAi}>
              {(isSearching || isProcessingAi) ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
              {isSearching ? 'Searching...' : (isProcessingAi ? 'AI is thinking...' : 'Search Flights')}
            </Button>
        </div>
      </form>
    </Form>
  );
}
