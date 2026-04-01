
"use server";
/**
 * @fileOverview Flujo de IA para generar imágenes a partir de un prompt de texto.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { googleAI } from '@genkit-ai/googleai';

const ImageGenerationInputSchema = z.object({
  prompt: z.string().describe("La descripción detallada de la imagen a generar."),
});

const ImageGenerationOutputSchema = z.object({
    url: z.string().url().describe("La URL de la imagen generada, en formato Data URI Base64."),
});

export async function generateImage(input: z.infer<typeof ImageGenerationInputSchema>): Promise<z.infer<typeof ImageGenerationOutputSchema>> {
  return imageGenerationFlow(input);
}

const imageGenerationFlow = ai.defineFlow(
  {
    name: 'imageGenerationFlow',
    inputSchema: ImageGenerationInputSchema,
    outputSchema: ImageGenerationOutputSchema,
  },
  async (input) => {
    console.log("Generando imagen para el prompt:", input.prompt);
    
    // Usamos Imagen 2 para la generación de imágenes de alta calidad.
    const { media } = await ai.generate({
        model: googleAI.model('imagen-2'),
        prompt: input.prompt,
        config: {
            // Puedes añadir configuraciones específicas como aspect ratio si es necesario
        }
    });

    if (!media.url) {
        throw new Error("La API de generación de imágenes no devolvió una URL.");
    }
    
    return { url: media.url };
  }
);
