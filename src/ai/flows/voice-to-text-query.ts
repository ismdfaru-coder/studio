'use server';
/**
 * @fileOverview Converts voice input to text for travel search queries.
 *
 * - voiceToTextQuery - A function that converts audio data to a text query.
 * - VoiceToTextQueryInput - The input type for the voiceToTextQuery function.
 * - VoiceToTextQueryOutput - The return type for the voiceToTextQuery function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VoiceToTextQueryInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "The audio data as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type VoiceToTextQueryInput = z.infer<typeof VoiceToTextQueryInputSchema>;

const VoiceToTextQueryOutputSchema = z.object({
  text: z.string().describe('The converted text from the audio input.'),
});
export type VoiceToTextQueryOutput = z.infer<typeof VoiceToTextQueryOutputSchema>;

export async function voiceToTextQuery(input: VoiceToTextQueryInput): Promise<VoiceToTextQueryOutput> {
  const {output} = await voiceToTextQueryFlow(input);
  return output!;
}

const prompt = ai.definePrompt({
  name: 'voiceToTextQueryPrompt',
  input: {schema: VoiceToTextQueryInputSchema},
  output: {schema: VoiceToTextQueryOutputSchema},
  prompt: `You are a helpful assistant that converts audio data to text.

  Convert the following audio data to text:

  {{media url=audioDataUri}}`,
});

const voiceToTextQueryFlow = ai.defineFlow(
  {
    name: 'voiceToTextQueryFlow',
    inputSchema: VoiceToTextQueryInputSchema,
    outputSchema: VoiceToTextQueryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
