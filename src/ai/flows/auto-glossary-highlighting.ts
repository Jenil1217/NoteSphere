'use server';
/**
 * @fileOverview This file implements the Auto Glossary Highlighting AI agent.
 *
 * - autoGlossaryHighlighting - A function that handles the auto glossary highlighting process.
 * - AutoGlossaryHighlightingInput - The input type for the autoGlossaryHighlighting function.
 * - AutoGlossaryHighlightingOutput - The return type for the autoGlossaryHighlighting function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AutoGlossaryHighlightingInputSchema = z.object({
  noteContent: z
    .string()
    .describe('The content of the note to identify and highlight key terms in.'),
});
export type AutoGlossaryHighlightingInput = z.infer<
  typeof AutoGlossaryHighlightingInputSchema
>;

const AutoGlossaryHighlightingOutputSchema = z.array(
  z.object({
    term: z.string().describe('The key term identified in the note.'),
    definition: z.string().describe('The definition or explanation of the term.'),
    startIndex: z
      .number()
      .describe('The index of the first character of the term in the note content.'),
    endIndex: z
      .number()
      .describe('The index of the last character of the term in the note content.'),
  })
);
export type AutoGlossaryHighlightingOutput = z.infer<
  typeof AutoGlossaryHighlightingOutputSchema
>;

export async function autoGlossaryHighlighting(
  input: AutoGlossaryHighlightingInput
): Promise<AutoGlossaryHighlightingOutput> {
  return autoGlossaryHighlightingFlow(input);
}

const autoGlossaryHighlightingPrompt = ai.definePrompt({
  name: 'autoGlossaryHighlightingPrompt',
  input: {schema: AutoGlossaryHighlightingInputSchema},
  output: {schema: AutoGlossaryHighlightingOutputSchema},
  prompt: `You are an AI assistant that identifies and defines key terms in a given text.

  Analyze the following note content and identify key terms that would benefit from a glossary definition. For each identified term, provide a concise definition or explanation.

  Note Content: {{{noteContent}}}

  Return a JSON array of objects, where each object contains the term, its definition, the start index, and the end index of the term in the note content.

  Example:
  [
    {
      "term": "Photosynthesis",
      "definition": "The process by which plants convert light energy into chemical energy.",
      "startIndex": 10,
      "endIndex": 23
    }
  ]
  `,
});

const autoGlossaryHighlightingFlow = ai.defineFlow(
  {
    name: 'autoGlossaryHighlightingFlow',
    inputSchema: AutoGlossaryHighlightingInputSchema,
    outputSchema: AutoGlossaryHighlightingOutputSchema,
  },
  async input => {
    const {output} = await autoGlossaryHighlightingPrompt(input);
    return output!;
  }
);
