'use server';
/**
 * @fileOverview Flow para gestionar la lista DNC (Do Not Call) en Vicidial.
 *
 * - addPhoneNumberToDNC - Añade un número de teléfono a la lista DNC de Vicidial.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const DNCInputSchema = z.object({
  phoneNumber: z.string().describe("El número de teléfono a añadir a la lista DNC."),
  campaignId: z.string().describe("El ID de la campaña para la lista DNC. 'SYSTEM_INTERNAL' para la lista global."),
});

const DNCOutputSchema = z.object({
    success: z.boolean(),
    message: z.string(),
});

/**
 * Añade un número de teléfono a la lista de no llamar (DNC) de Vicidial.
 */
export async function addPhoneNumberToDNC(input: z.infer<typeof DNCInputSchema>): Promise<z.infer<typeof DNCOutputSchema>> {
  return addPhoneNumberToDNCFlow(input);
}


const addPhoneNumberToDNCFlow = ai.defineFlow(
  {
    name: 'addPhoneNumberToDNCFlow',
    inputSchema: DNCInputSchema,
    outputSchema: DNCOutputSchema,
  },
  async ({ phoneNumber, campaignId }) => {
    
    console.log(`Intentando añadir el número '${phoneNumber}' a la lista DNC de la campaña '${campaignId}'.`);

    const params = new URLSearchParams({
      source: process.env.ZEUS_API_SOURCE || 'synergy-crm',
      user: process.env.ZEUS_API_USER!,
      pass: process.env.ZEUS_API_PASS!,
      function: 'add_dnc_phone',
      phone_number: phoneNumber,
      campaign_id: campaignId,
    });
    
    const apiUrl = `${process.env.ZEUS_API_URL}?${params.toString()}`;

    try {
      const response = await fetch(apiUrl);
      if (!response.ok) {
        throw new Error(`La API de Vicidial devolvió un error: ${response.statusText}`);
      }
      
      const textResponse = await response.text();
      
      if (textResponse.includes("ERROR: PHONE NUMBER HAS BEEN ADDED TO THE DNC LIST ALREADY")) {
          return { success: true, message: `El número ${phoneNumber} ya estaba en la lista DNC de la campaña ${campaignId}.` };
      }

      if (textResponse.includes("SUCCESS: PHONE NUMBER HAS BEEN ADDED TO THE DNC LIST")) {
          return { success: true, message: `Número ${phoneNumber} añadido a la lista DNC de la campaña ${campaignId} con éxito.` };
      }

      // Cualquier otra respuesta se considera un error.
      throw new Error(`Respuesta inesperada de Vicidial: ${textResponse}`);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Error desconocido";
      console.error(`Fallo al añadir el número ${phoneNumber} a la lista DNC en Vicidial:`, error);
      return { success: false, message: errorMessage };
    }
  }
);
