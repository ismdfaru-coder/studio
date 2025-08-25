'use server';
/**
 * @fileOverview Processes a natural language travel query to extract structured search parameters.
 *
 * - processTravelQuery - A function that takes a text query and returns structured flight search parameters.
 * - ProcessTravelQueryInput - The input type for the processTravelQuery function.
 * - ProcessTravelQueryOutput - The return type for the processTravelQuery function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {CITIES} from '@/lib/constants';

const cityCodes = CITIES.map(c => c.value);

const ProcessTravelQueryInputSchema = z.object({
  query: z.string().describe("The user's natural language query about their travel plans."),
});
export type ProcessTravelQueryInput = z.infer<typeof ProcessTravelQueryInputSchema>;

const ProcessTravelQueryOutputSchema = z.object({
    departureCity: z.enum(cityCodes as [string, ...string[]]).optional().describe('The IATA code for the departure city.'),
    destinationCity: z.enum(cityCodes as [string, ...string[]]).optional().describe('The IATA code for the destination city.'),
    departureDate: z.string().optional().describe("The departure date in 'YYYY-MM-DD' format."),
    returnDate: z.string().optional().describe("The return date in 'YYYY-MM-DD' format if specified, otherwise it's a one-way trip."),
    passengers: z.number().optional().describe('The number of passengers.'),
});
export type ProcessTravelQueryOutput = z.infer<typeof ProcessTravelQueryOutputSchema>;


export async function processTravelQuery(input: ProcessTravelQueryInput): Promise<ProcessTravelQueryOutput> {
    const {output} = await processTravelQueryFlow(input);
    return output!;
}

const prompt = ai.definePrompt({
    name: 'processTravelQueryPrompt',
    input: {schema: ProcessTravelQueryInputSchema},
    output: {schema: ProcessTravelQueryOutputSchema},
    prompt: `You are an expert travel agent assistant. Your task is to parse a user's travel query and extract the key information into a structured format.

    Today's date is ${new Date().toISOString().split('T')[0]}.

    Analyze the following query and extract the departure city, destination city, departure date, return date, and number of passengers.

    - Determine dates relative to today. For example, "next month" means the same day next month. "next weekend" means the upcoming Friday to Sunday.
    - If a return date is implied (e.g., "a week in Paris", "weekend trip"), calculate it. If the query is one-way, do not provide a return date.
    - If the number of people is not specified, default to 1.
    - You must use the provided IATA city codes for cities. Available cities: ${JSON.stringify(CITIES)}

    Query: {{{query}}}
    `,
});

const processTravelQueryFlow = ai.defineFlow(
    {
        name: 'processTravelQueryFlow',
        inputSchema: ProcessTravelQueryInputSchema,
        outputSchema: ProcessTravelQueryOutputSchema,
    },
    async (input) => {
        const {output} = await prompt(input);
        return output!;
    }
);
