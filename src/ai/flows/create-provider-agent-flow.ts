'use server';
/**
 * @fileOverview Flow para crear un agente de proveedor en su propio servidor Zeus.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const CreateProviderAgentInputSchema = z.object({
  agentId: z.string().describe("El ID del agente (ej: 1001)."),
  agentName: z.string().describe("El nombre del agente para la descripción de la lista."),
  // Provider-specific credentials
  apiUrl: z.string().url().describe("La URL de la API Non-Agent del servidor Zeus del proveedor."),
  apiUser: z.string().describe("El usuario de la API del proveedor."),
  apiPass: z.string().describe("La contraseña de la API del proveedor."),
  recycleCampaignId: z.string().default('RECYCLE').describe("ID de la campaña de reciclaje en el Zeus del proveedor."),
});

const CreateProviderAgentOutputSchema = z.object({
    success: z.boolean(),
    message: z.string(),
    listId: z.string().optional(),
});

/**
 * Crea una lista de reciclaje dedicada para un nuevo agente en el servidor Zeus de un proveedor.
 */
export async function createProviderAgent(input: z.infer<typeof CreateProviderAgentInputSchema>): Promise<z.infer<typeof CreateProviderAgentOutputSchema>> {
  return createProviderAgentFlow(input);
}


const createProviderAgentFlow = ai.defineFlow(
  {
    name: 'createProviderAgentFlow',
    inputSchema: CreateProviderAgentInputSchema,
    outputSchema: CreateProviderAgentOutputSchema,
  },
  async (input) => {
    
    const listId = `${input.agentId}_RECYCLE`;
    const listName = `Reciclaje - ${input.agentName}`;
    const campaignId = input.recycleCampaignId;

    console.log(`Intentando crear la lista de reciclaje '${listId}' en el servidor del proveedor: ${input.apiUrl}`);

    // Usamos las credenciales pasadas en el input, no las de process.env
    const params = new URLSearchParams({
      source: process.env.ZEUS_API_SOURCE || 'synergy-crm-provider',
      user: input.apiUser,
      pass: input.apiPass,
      function: 'add_list',
      list_id: listId,
      list_name: listName,
      campaign_id: campaignId,
      active: 'Y',
    });
    
    const apiUrl = `${input.apiUrl}?${params.toString()}`;

    try {
      const response = await fetch(apiUrl);
      if (!response.ok) {
        throw new Error(`La API de Zeus del proveedor devolvió un error: ${response.statusText}`);
      }
      
      const textResponse = await response.text();
      
      if (textResponse.includes("ERROR: List ID already exists")) {
          return { success: true, message: `La lista de reciclaje ${listId} ya existía.`, listId };
      }

      if (textResponse.includes("SUCCESS: list ADDED")) {
          return { success: true, message: `Lista ${listId} creada con éxito en el servidor del proveedor.`, listId };
      }

      throw new Error(`Respuesta inesperada de la API de Zeus del proveedor: ${textResponse}`);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Error desconocido";
      console.error(`Fallo al crear la lista de reciclaje ${listId} en el Zeus del proveedor:`, error);
      return { success: false, message: errorMessage };
    }
  }
);
