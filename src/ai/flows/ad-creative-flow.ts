
'use server';
/**
 * @fileOverview Flujo de IA para generar un creativo (anuncio) para una campaña de marketing.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { googleAI } from '@genkit-ai/googleai';
import { generateImage } from './image-generation-flow';

const AdCreativeInputSchema = z.object({
  campaignName: z.string().describe('El nombre de la campaña para la que se crea el anuncio.'),
  campaignObjective: z.string().describe('El objetivo principal de la campaña.'),
  platform: z.enum(['Google Ads', 'Meta Ads']).describe('La plataforma publicitaria para la que se crea el anuncio.'),
  keywords: z.array(z.string()).optional().describe('Una lista de palabras clave que deben incluirse en el anuncio.'),
  targetAudience: z.string().optional().describe('Una descripción del público objetivo.'),
  performanceFeedback: z.string().optional().describe("Feedback sobre el rendimiento de anuncios anteriores para que la IA pueda iterar y mejorar. Ejemplo: 'El CPA es muy alto, necesitamos un enfoque más directo' o 'El CTR es bajo, necesitamos un titular más llamativo'."),
});

const AdCreativeOutputSchema = z.object({
  title: z.string().describe('Un titular corto, llamativo y persuasivo para el anuncio (máximo 10 palabras).'),
  text: z.string().describe('El cuerpo del anuncio, explicando la oferta o el beneficio principal (máximo 30 palabras).'),
  imagePrompt: z.string().optional().describe('Un prompt conciso y visualmente descriptivo para generar una imagen para el anuncio. Solo para plataformas visuales como Meta Ads.'),
  suggestedKeywords: z.array(z.string()).optional().describe('Una lista de 5-10 nuevas palabras clave o intereses de segmentación que la IA sugiere basándose en el análisis.'),
});

const FinalAdCreativeOutputSchema = AdCreativeOutputSchema.extend({
    imageUrl: z.string().url().optional().describe('La URL de la imagen generada para el anuncio.'),
}).omit({ imagePrompt: true });


export async function generateAdCreative(input: z.infer<typeof AdCreativeInputSchema>): Promise<z.infer<typeof FinalAdCreativeOutputSchema>> {
  return adCreativeFlow(input);
}


const prompt = ai.definePrompt({
  name: 'adCreativePrompt',
  input: { schema: AdCreativeInputSchema },
  output: { schema: AdCreativeOutputSchema },
  model: googleAI.model('gemini-1.5-flash'),
  prompt: `Eres un publicista de élite mundial, un estratega de marketing con un profundo conocimiento en la creación de campañas de respuesta directa para Google Ads y Meta Ads. Tu misión es actuar como el cerebro creativo del "ZeusAI Marketing Orchestrator".

**Contexto de la Campaña:**
- **Plataforma:** {{{platform}}}
- **Nombre de Campaña:** {{{campaignName}}}
- **Objetivo Principal:** {{{campaignObjective}}}
- **Público Objetivo:** {{{targetAudience}}}
- **Palabras Clave Base:** {{#each keywords}}- {{{this}}} {{/each}}
- **Feedback de Rendimiento (si aplica):** {{{performanceFeedback}}}

**INSTRUCCIONES CLAVE (ADÁPTATE A LA PLATAFORMA):**

**1. Análisis Estratégico y Enriquecimiento de Palabras Clave (suggestedKeywords):**
- Basándote en el objetivo y la audiencia, expande la lista de palabras clave. Piensa en sinónimos, intenciones de búsqueda relacionadas y términos long-tail.
- Si la plataforma es Meta Ads, sugiere también intereses o comportamientos para la segmentación.
- Devuelve una lista de 5 a 10 nuevas ideas en el campo 'suggestedKeywords'.

**2. Creación del Anuncio (Adaptado a la Plataforma):**

- **Si la plataforma es 'Google Ads' (Search):**
    - **Título (title):** Crea un titular potente y conciso (máximo 10 palabras) que responda directamente a una posible intención de búsqueda. DEBE incluir una de las palabras clave principales.
    - **Texto (text):** Escribe una descripción persuasiva y clara (máximo 30 palabras) que incite al clic. Usa una llamada a la acción fuerte.
    - **Prompt de Imagen (imagePrompt):** NO GENERES UN PROMPT DE IMAGEN. Este campo debe omitirse o dejarse vacío.

- **Si la plataforma es 'Meta Ads' (Facebook/Instagram):**
    - **Título (title):** Crea un titular que genere curiosidad y destaque un beneficio clave (máximo 10 palabras).
    - **Texto (text):** Redacta un texto publicitario corto y directo (máximo 30 palabras) que enganche al usuario mientras hace scroll.
    - **Prompt de Imagen (imagePrompt):** ESTE CAMPO ES OBLIGATORIO. Crea una descripción vívida, emocional y visualmente impactante para una IA generativa de imágenes. La imagen debe contar una historia y ser relevante para el anuncio. Ejemplo: "Un primer plano de una persona sonriendo con alivio mientras mira una factura de electricidad en su tablet, con una bombilla de bajo consumo iluminando suavemente la escena."

**3. Iteración Basada en Feedback (si se proporciona):**
- Si se incluye 'performanceFeedback', ajusta tu enfoque. Por ejemplo, si el feedback es "CPA demasiado alto", crea un texto más directo y enfocado en la cualificación. Si es "CTR bajo", haz el titular más provocador o intrigante.

Genera una respuesta JSON válida que se ajuste al schema de salida.`,
});

const adCreativeFlow = ai.defineFlow(
  {
    name: 'adCreativeFlow',
    inputSchema: AdCreativeInputSchema,
    outputSchema: FinalAdCreativeOutputSchema,
  },
  async (input) => {
    console.log("Generando creativo para la campaña:", input.campaignName);

    const { output: textOutput } = await prompt(input);
    if (!textOutput) {
        throw new Error('La IA no generó el contenido del anuncio.');
    }

    let imageUrl: string | undefined = undefined;

    // Solo generar imagen si el prompt de imagen existe y no está vacío (para Meta Ads)
    if (textOutput.imagePrompt) {
        try {
            const imageResult = await generateImage({ prompt: textOutput.imagePrompt });
            imageUrl = imageResult.url;
        } catch (error) {
            console.error("Error al generar la imagen, se usará un placeholder:", error);
            imageUrl = `https://placehold.co/600x400?text=${encodeURIComponent(textOutput.imagePrompt)}`;
        }
    }

    return {
        title: textOutput.title,
        text: textOutput.text,
        suggestedKeywords: textOutput.suggestedKeywords,
        imageUrl: imageUrl,
    };
  }
);

    