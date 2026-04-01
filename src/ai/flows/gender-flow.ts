
'use server';
/**
 * @fileOverview Flujo de IA para determinar el género de un nombre.
 *
 * - getGenderForName - Una función que determina el género de un nombre.
 * - GenderInput - El tipo de entrada para la función getGenderForName.
 * - GenderOutput - El tipo de retorno para la función getGenderForName.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { googleAI } from '@genkit-ai/googleai';

const GenderInputSchema = z.object({
  name: z.string().describe('El nombre de pila a analizar.'),
});
export type GenderInput = z.infer<typeof GenderInputSchema>;

const GenderOutputSchema = z.object({
  gender: z.enum(['masculino', 'femenino', 'desconocido']).describe('El género determinado para el nombre.'),
});
export type GenderOutput = z.infer<typeof GenderOutputSchema>;

export async function getGenderForName(input: GenderInput): Promise<GenderOutput> {
  return genderDetectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'genderPrompt',
  input: { schema: GenderInputSchema },
  output: { schema: GenderOutputSchema },
  model: googleAI.model('gemini-1.5-flash'),
  prompt: `Analiza el siguiente nombre de pila y determina su género.
Si el nombre es claramente masculino, responde 'masculino'.
Si el nombre es claramente femenino, responde 'femenino'.
Si el nombre es ambiguo, unisex o no puedes determinarlo con seguridad, responde 'desconocido'.

Nombre: {{{name}}}`,
});

const genderDetectionFlow = ai.defineFlow(
  {
    name: 'genderDetectionFlow',
    inputSchema: GenderInputSchema,
    outputSchema: GenderOutputSchema,
  },
  async (input) => {
    // For local testing, we can simulate some names
    if (process.env.NODE_ENV !== 'production') {
        const lowerName = input.name.toLowerCase();
        if (['juan', 'pedro', 'carlos', 'santiago'].includes(lowerName)) {
            return { gender: 'masculino' };
        }
        if (['ana', 'maría', 'lucía', 'laura'].includes(lowerName)) {
            return { gender: 'femenino' };
        }
    }

    const { output } = await prompt(input);
    return output!;
  }
);
