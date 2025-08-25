'use server';
/**
 * @fileOverview Provides an AI-powered flight price estimation.
 *
 * - estimateFlightPrice - A function that returns an estimated price range for a given flight route.
 * - EstimateFlightPriceInput - The input type for the estimateFlightPrice function.
 * - EstimateFlightPriceOutput - The return type for the estimateFlightPrice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { CITIES } from '@/lib/constants';

const cityCodes = CITIES.map(c => c.value);

const EstimateFlightPriceInputSchema = z.object({
  departureCity: z.enum(cityCodes as [string, ...string[]]).describe('The IATA code for the departure city.'),
  destinationCity: z.enum(cityCodes as [string, ...string[]]).describe('The IATA code for the destination city.'),
});
export type EstimateFlightPriceInput = z.infer<typeof EstimateFlightPriceInputSchema>;

const EstimateFlightPriceOutputSchema = z.object({
  minPrice: z.number().describe('The estimated minimum price for a round-trip ticket in USD.'),
  maxPrice: z.number().describe('The estimated maximum price for a round-trip ticket in USD.'),
});
export type EstimateFlightPriceOutput = z.infer<typeof EstimateFlightPriceOutputSchema>;

export async function estimateFlightPrice(input: EstimateFlightPriceInput): Promise<EstimateFlightPriceOutput> {
  const {output} = await estimateFlightPriceFlow(input);
  return output!;
}

const prompt = ai.definePrompt({
  name: 'estimateFlightPricePrompt',
  input: {schema: EstimateFlightPriceInputSchema},
  output: {schema: EstimateFlightPriceOutputSchema},
  prompt: `You are an expert travel market analyst. Your task is to provide a realistic price range for a standard economy round-trip flight ticket between two cities.

    The price should be in USD.
    Base your estimate on typical market rates, considering factors like distance and route popularity.
    The output should be a sensible range with a reasonable difference between the minimum and maximum price. For example, a range of $500 to $700 is good, but $500 to $1500 is too broad.
    Ensure the minPrice is always less than the maxPrice.

    Available cities for mapping codes to names: ${JSON.stringify(CITIES)}

    Departure City: {{{departureCity}}}
    Destination City: {{{destinationCity}}}
    `,
});

const estimateFlightPriceFlow = ai.defineFlow(
  {
    name: 'estimateFlightPriceFlow',
    inputSchema: EstimateFlightPriceInputSchema,
    outputSchema: EstimateFlightPriceOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    
    if (!output || output.minPrice === undefined || output.maxPrice === undefined) {
        throw new Error("AI failed to return a valid price estimate.");
    }
    
    // Ensure min is less than max, swap if necessary
    if (output.minPrice > output.maxPrice) {
        [output.minPrice, output.maxPrice] = [output.maxPrice, output.minPrice];
    }

    return output;
  }
);
