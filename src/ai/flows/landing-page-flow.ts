
"use server";
/**
 * @fileOverview Flujo de IA para generar la estructura completa de una landing page.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import {
    LandingPageInputSchema,
    LandingPageOutputSchema,
    type LandingPageInput,
    type LandingPageOutput,
    PageSectionSchema,
} from '@/ai/schemas/page-schemas';
import { generateImage } from './image-generation-flow';
import { googleAI } from '@genkit-ai/googleai';


export async function generateLandingPage(input: LandingPageInput): Promise<LandingPageOutput> {
  return landingPageFlow(input);
}

// Define un esquema de salida interno sin imageUrl para la IA.
const LandingPageAIOutputSchema = LandingPageOutputSchema.extend({
    sections: z.array(PageSectionSchema.omit({ imageUrl: true }))
});


const prompt = ai.definePrompt({
  name: 'landingPageGeneratorPrompt',
  input: { schema: LandingPageInputSchema },
  output: { schema: LandingPageAIOutputSchema },
  model: googleAI.model('gemini-1.5-flash'),
  prompt: `Eres un experto en marketing digital y diseño de páginas de captación (landing pages) que convierten. Tu tarea es generar la estructura completa y el contenido de una landing page en formato JSON, basada en la descripción del usuario.

**Instrucciones CRÍTICAS:**
1.  **Analiza el Prompt:** Extrae el objetivo principal, el público objetivo y el producto/servicio del prompt del usuario.
2.  **SEO y Meta-tags:** Genera un título (title), una meta descripción (description) y una lista de palabras clave (keywords) que sean altamente relevantes y optimizadas para SEO.
3.  **Estructura de Secciones:** Crea un array de secciones lógicas para la página. El orden debe ser: 'hero', 'features', 'text', 'cta', 'form'.
    *   **Tipos de Sección:** Usa los tipos disponibles: 'hero', 'features', 'cta', 'text', 'form', 'image'.
    *   **Contenido Persuasivo:** Para CADA sección, escribe un encabezado ('heading') y un contenido de texto ('content') que sea claro, conciso y muy persuasivo, enfocado en los beneficios. No dejes ningún campo de texto vacío.
    *   **Image Prompt:** Para las secciones 'hero', 'features', y 'image', genera un 'imagePrompt' descriptivo y conciso (máximo 25 palabras) para que una IA de imágenes pueda crear una foto relevante.
    *   **NO INCLUYAS EL CAMPO 'imageUrl' en tu respuesta. Este campo no es parte de tu tarea.**
    *   **CTAs Efectivos:** Para las secciones de 'hero' y 'cta', define un objeto 'cta' con un 'text' convincente (ej. 'Consigue tu Descuento Ahora', 'Empieza Gratis') y un 'link' (usa '#').
    *   **Formulario Funcional:** Incluye OBLIGATORIAMENTE una sección de tipo 'form'. Esta sección debe tener un 'heading' y un 'content', y un array 'fields' con los siguientes campos: 'Nombre' (text), 'Email' (email), 'Teléfono' (tel), y 'Mensaje' (textarea). También debe tener un 'cta' con el texto "Enviar Consulta".
    *   **NO incluyas 'id' en ninguna sección, se generará automáticamente.**

**Prompt del Usuario:**
"{{prompt}}"

Genera una respuesta JSON válida que se ajuste al schema de salida. RECUERDA: NO incluyas el campo 'imageUrl' ni 'id'.`,
});


const landingPageFlow = ai.defineFlow(
  {
    name: 'landingPageFlow',
    inputSchema: LandingPageInputSchema,
    outputSchema: LandingPageOutputSchema,
  },
  async (input) => {
    
    console.log("Ejecutando generación de landing page con prompt:", input.prompt);

    const { output } = await prompt(input);
    
    if (!output) {
        throw new Error("El análisis de IA no devolvió ninguna estructura de página.");
    }
    
    // Post-procesamiento para añadir imageUrls válidas
    const processedSections = await Promise.all(output.sections.map(async (section) => {
      const sec = section as any; // Cast to any to handle both with/without imageUrl
      if ((sec.type === 'hero' || sec.type === 'features' || sec.type === 'image') && sec.imagePrompt) {
        try {
          const imageResult = await generateImage({ prompt: sec.imagePrompt });
          return {
            ...sec,
            imageUrl: imageResult.url
          };
        } catch (error) {
          console.error(`Fallo al generar imagen para la sección ${sec.type}:`, error);
          // Fallback a una imagen de placeholder si la generación falla
          const width = sec.type === 'hero' ? 1200 : 800;
          const height = sec.type === 'hero' ? 600 : 500;
          return {
            ...sec,
            imageUrl: `https://picsum.photos/seed/${Math.random()}/${width}/${height}`
          };
        }
      }
      return sec;
    }));

    const finalOutput: LandingPageOutput = {
      ...output,
      sections: processedSections as any,
    }

    console.log("Estructura de página generada y procesada:", JSON.stringify(finalOutput, null, 2));
    return finalOutput;
  }
);
