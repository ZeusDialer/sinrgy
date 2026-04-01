
'use server';
/**
 * @fileOverview Flujo de IA para extraer la paleta de colores de una marca a partir de una imagen.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { 
    BrandExtractorInputSchema, 
    BrandColorsOutputSchema,
    type BrandExtractorInput,
    type BrandColorsOutput
} from '@/ai/schemas/brand-schemas';
import { googleAI } from '@genkit-ai/googleai';


export async function extractBrandFromImage(input: BrandExtractorInput): Promise<BrandColorsOutput> {
  return brandExtractorFlow(input);
}

const prompt = ai.definePrompt({
  name: 'brandExtractorPrompt',
  input: { schema: BrandExtractorInputSchema },
  output: { schema: BrandColorsOutputSchema },
  model: googleAI.model('gemini-1.5-flash'),
  prompt: `Actúa como un diseñador de UI/UX experto en identidad de marca. Analiza la siguiente imagen de un documento corporativo. Tu tarea es identificar la paleta de colores principal de la marca y proponer dos temas (claro y oscuro) basados en ella.

**Instrucciones:**
1.  **Identifica Colores Clave:** Extrae el color primario (el más prominente en logos o títulos), el color de fondo principal y un color de acento.
2.  **Genera Tema Claro:** Crea una paleta para el modo claro. El color de fondo debe ser muy claro (L > 95%). El color primario debe ser vibrante. El color de acento debe complementar al primario.
3.  **Genera Tema Oscuro:** Crea una paleta para el modo oscuro. El color de fondo debe ser muy oscuro (L < 10%). El color primario debe ser una versión más clara y brillante del primario original para asegurar el contraste. El acento también debe adaptarse.
4.  **Formato HSL:** Devuelve todos los colores en formato de string HSL, sin la función \`hsl()\`. Ejemplo: "240 10% 3.9%".

**Imagen del Documento:**
{{media url=documentImageUri}}`,
});

const brandExtractorFlow = ai.defineFlow(
  {
    name: 'brandExtractorFlow',
    inputSchema: BrandExtractorInputSchema,
    outputSchema: BrandColorsOutputSchema,
  },
  async (input) => {
    
    console.log("Ejecutando extracción de marca desde imagen...");

    const { output } = await prompt(input);
    
    if (!output) {
        throw new Error("El análisis de IA no devolvió ningún resultado.");
    }
    
    console.log("Colores extraídos:", JSON.stringify(output, null, 2));
    return output;
  }
);
