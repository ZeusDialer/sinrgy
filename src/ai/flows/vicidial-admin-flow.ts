'use server';
/**
 * @fileOverview Flow para tareas administrativas en Vicidial.
 *
 * - createVicidialRecycleList - Crea una lista de reciclaje para un agente.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const CreateListInputSchema = z.object({
  agentId: z.string().describe("El ID del agente (ej: 1001)."),
  agentName: z.string().describe("El nombre del agente para la descripción de la lista."),
});

const CreateListOutputSchema = z.object({
    success: z.boolean(),
    message: z.string(),
    listId: z.string().optional(),
});

/**
 * Crea una lista de reciclaje dedicada para un nuevo agente en Vicidial.
 */
export async function createVicidialRecycleList(input: z.infer<typeof CreateListInputSchema>): Promise<z.infer<typeof CreateListOutputSchema>> {
  return createVicidialRecycleListFlow(input);
}


const createVicidialRecycleListFlow = ai.defineFlow(
  {
    name: 'createVicidialRecycleListFlow',
    inputSchema: CreateListInputSchema,
    outputSchema: CreateListOutputSchema,
  },
  async (input) => {
    
    // El ID de la lista sigue un formato predefinido para facilitar su localización.
    const listId = `${input.agentId}_RECYCLE`;
    const listName = `Reciclaje - ${input.agentName}`;
    const campaignId = process.env.RECYCLE_CAMPAIGN_ID || 'RECYCLE'; // ID de la campaña de reciclaje

    console.log(`Intentando crear la lista de reciclaje '${listId}' para la campaña '${campaignId}'.`);

    const params = new URLSearchParams({
      source: process.env.ZEUS_API_SOURCE || 'synergy-crm',
      user: process.env.ZEUS_API_USER!,
      pass: process.env.ZEUS_API_PASS!,
      function: 'add_list',
      list_id: listId,
      list_name: listName,
      campaign_id: campaignId,
      active: 'Y',
    });
    
    const apiUrl = `${process.env.ZEUS_API_URL}?${params.toString()}`;

    try {
      const response = await fetch(apiUrl);
      if (!response.ok) {
        throw new Error(`La API de Vicidial devolvió un error: ${response.statusText}`);
      }
      
      const textResponse = await response.text();
      
      if (textResponse.includes("ERROR: List ID already exists")) {
          return { success: true, message: `La lista de reciclaje ${listId} ya existía. No se ha realizado ninguna acción.`, listId };
      }

      if (textResponse.includes("SUCCESS: list ADDED")) {
          return { success: true, message: `Lista ${listId} creada con éxito.`, listId };
      }

      // Cualquier otra respuesta es un error.
      throw new Error(`Respuesta inesperada de Vicidial: ${textResponse}`);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Error desconocido";
      console.error(`Fallo al crear la lista de reciclaje ${listId} en Vicidial:`, error);
      return { success: false, message: errorMessage };
    }
  }
);
