'use server';
/**
 * @fileOverview Flow para interactuar con el API de Zeus.
 *
 * - getCustomerDataFromZeus - Una función que obtiene los datos de un cliente desde Zeus.
 * - getUserActivityFromZeus - Una función que obtiene los datos de actividad de un agente.
 * - updateLeadStatusInZeus - Una función que actualiza el estado de un lead en Zeus.
 * - ZeusCustomerInput - El tipo de entrada para la función de cliente.
 * - ZeusCustomerOutput - El tipo de retorno para la función de cliente.
 * - ZeusActivityInput - El tipo de entrada para la función de actividad.
 * - ZeusActivityOutput - El tipo de retorno para la función de actividad.
 * - ZeusUpdateInput - El tipo de entrada para la función de actualización.
 * - ZeusUpdateOutput - El tipo de retorno para la función de actualización.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { createFollowUpTask } from './tasks-flow';

// Schemas para datos del cliente
const ZeusCustomerInputSchema = z.object({
  phoneNumber: z.string().describe('El número de teléfono del cliente a buscar.'),
});
export type ZeusCustomerInput = z.infer<typeof ZeusCustomerInputSchema>;

const ZeusCustomerOutputSchema = z.object({
  found: z.boolean().describe('Indica si el cliente fue encontrado en Zeus.'),
  firstName: z.string().optional().describe('El nombre del cliente.'),
  lastName: z.string().optional().describe('Los apellidos del cliente.'),
  dni: z.string().optional().describe('El DNI/NIE/Pasaporte del cliente.'),
  email: z.string().optional().describe('El email del cliente.'),
  address: z.string().optional().describe('La dirección del cliente.'),
  postalCode: z.string().optional().describe('El código postal del cliente.'),
  city: z.string().optional().describe('La localidad o ciudad del cliente.'),
  province: z.string().optional().describe('La provincia del cliente.'),
  country: z.string().optional().describe('El país del cliente.'),
});
export type ZeusCustomerOutput = z.infer<typeof ZeusCustomerOutputSchema>;

// Schemas para actividad del usuario/agente
const ZeusActivityInputSchema = z.object({
    userEmail: z.string().email().describe('El email del usuario para buscar su actividad.'),
});
export type ZeusActivityInput = z.infer<typeof ZeusActivityInputSchema>;

const ZeusActivityOutputSchema = z.object({
    found: z.boolean().describe('Indica si se encontró actividad para el usuario.'),
    workedHours: z.object({
        today: z.number().optional().describe('Horas trabajadas hoy.'),
        week: z.number().optional().describe('Horas trabajadas esta semana.'),
        month: z.number().optional().describe('Horas trabajadas este mes.'),
    }).optional(),
    absences: z.object({
        unjustified: z.number().optional().describe('Faltas no justificadas en el mes.'),
        justified: z.number().optional().describe('Bajas justificadas en el mes.'),
    }).optional(),
});
export type ZeusActivityOutput = z.infer<typeof ZeusActivityOutputSchema>;


// Schemas para actualizar un lead
const ZeusUpdateInputSchema = z.object({
    leadId: z.string().describe("El ID del lead en la base de datos de Vicidial."),
    status: z.string().describe("La nueva disposición o estado para el lead (ej. 'CLAW')."),
    agentId: z.string().optional().describe("El ID del agente que realiza la acción, para la lógica de reasignación."),
    customerName: z.string().optional().describe("El nombre del cliente, para crear la tarea automática."),
});
export type ZeusUpdateInput = z.infer<typeof ZeusUpdateInputSchema>;

const ZeusUpdateOutputSchema = z.object({
    success: z.boolean().describe("Indica si la actualización se realizó con éxito."),
    message: z.string().describe("Mensaje con el resultado de la operación."),
});
export type ZeusUpdateOutput = z.infer<typeof ZeusUpdateOutputSchema>;


/**
 * Obtiene los datos de un cliente desde Zeus usando su número de teléfono.
 * Esta es una función simulada. Aquí se implementaría la lógica de llamada real al API.
 * @param input El número de teléfono del cliente.
 * @returns Los datos del cliente encontrados en Zeus.
 */
export async function getCustomerDataFromZeus(input: ZeusCustomerInput): Promise<ZeusCustomerOutput> {
  return zeusCustomerFlow(input);
}

/**
 * Obtiene los datos de actividad de un agente desde Zeus.
 * Esta es una función simulada.
 * @param input El email del usuario.
 * @returns Los datos de actividad del usuario.
 */
export async function getUserActivityFromZeus(input: ZeusActivityInput): Promise<ZeusActivityOutput> {
    return zeusActivityFlow(input);
}

/**
 * Actualiza el estado de un lead en Zeus por CLAWBACK y lo reasigna.
 * @param input Los datos para la actualización del lead.
 * @returns El resultado de la operación.
 */
export async function updateLeadStatusInZeus(input: ZeusUpdateInput): Promise<ZeusUpdateOutput> {
    return zeusUpdateLeadFlow(input);
}


const zeusCustomerFlow = ai.defineFlow(
  {
    name: 'zeusCustomerFlow',
    inputSchema: ZeusCustomerInputSchema,
    outputSchema: ZeusCustomerOutputSchema,
  },
  async (input) => {
    // 1. Construir la URL para la petición a la API
    const params = new URLSearchParams({
      source: process.env.ZEUS_API_SOURCE || 'synergy-crm',
      user: process.env.ZEUS_API_USER!,
      pass: process.env.ZEUS_API_PASS!,
      function: 'search_lead',
      phone_number: input.phoneNumber,
    });
    
    const apiUrl = `${process.env.ZEUS_API_URL}?${params.toString()}`;

    try {
      // 2. Realizar la llamada a la API
      const response = await fetch(apiUrl);

      if (!response.ok) {
        console.error('Error en la respuesta de la API de Zeus:', response.statusText);
        // Devolver que no se encontró para evitar errores en la interfaz
        return { found: false };
      }

      const textResponse = await response.text();
      
      // 3. Procesar la respuesta
      // La API non_agent_api suele devolver texto plano o con un formato específico.
      if (textResponse.includes("ERROR: Lead not found")) {
          return { found: false };
      }
      
      const responseParams = new URLSearchParams(textResponse);

      // 4. Mapear los datos al formato de salida esperado
      return {
        found: true,
        firstName: responseParams.get('first_name') || undefined,
        lastName: responseParams.get('last_name') || undefined,
        dni: responseParams.get('vendor_lead_code') || undefined,
        email: responseParams.get('email') || undefined,
        address: responseParams.get('address1') || undefined,
        postalCode: responseParams.get('postal_code') || undefined,
        city: responseParams.get('city') || undefined,
        province: responseParams.get('state') || undefined,
        country: responseParams.get('country_code') || undefined,
      };

    } catch (error) {
      console.error('Fallo al contactar con la API de Zeus:', error);
      // En caso de fallo de red, devolver que no se encontró
      return { found: false };
    }
  }
);


const zeusActivityFlow = ai.defineFlow(
    {
        name: 'zeusActivityFlow',
        inputSchema: ZeusActivityInputSchema,
        outputSchema: ZeusActivityOutputSchema,
    },
    async (input) => {
        console.log('Llamando al flujo de actividad de Zeus con el email:', input.userEmail);

        // !! LÓGICA DE EJEMPLO !!
        // Aquí harías la llamada al API de Zeus para obtener la actividad del agente.
        // Simulamos una respuesta para un usuario de ejemplo.
        if (input.userEmail === "master@example.com") {
            return {
                found: true,
                workedHours: {
                    today: 5.5,
                    week: 25,
                    month: 110,
                },
                absences: {
                    unjustified: 1,
                    justified: 2,
                }
            };
        }

        return { found: false };
    }
);


const zeusUpdateLeadFlow = ai.defineFlow(
    {
        name: 'zeusUpdateLeadFlow',
        inputSchema: ZeusUpdateInputSchema,
        outputSchema: ZeusUpdateOutputSchema,
    },
    async (input) => {
        console.log(`Intentando actualizar el lead ${input.leadId} al estado ${input.status}.`);
        
        let listId = '';
        let assignedAgentId = '';
        let wasClawback = false;

        // Lógica de reasignación basada en el agente original
        if (input.status === 'CLAW' && input.agentId) {
            wasClawback = true;
            const isAgentActive = true; 

            if (isAgentActive) {
                listId = `${input.agentId}_RECYCLE`;
                assignedAgentId = input.agentId;
                console.log(`Agente ${input.agentId} está activo. Reasignando a la lista de reciclaje ${listId}`);
            } else {
                listId = process.env.RECYCLE_GROUP_LIST_ID || '9999';
                assignedAgentId = 'Coordinador';
                console.log(`Agente ${input.agentId} no está activo. Reasignando a la lista general ${listId}`);
            }
        }

        const params = new URLSearchParams({
            source: process.env.ZEUS_API_SOURCE || 'synergy-crm',
            user: process.env.ZEUS_API_USER!,
            pass: process.env.ZEUS_API_PASS!,
            function: 'update_lead',
            status: input.status,
            vendor_lead_code: input.leadId, 
            search_method: 'LEAD_ID',
        });

        if (listId) {
            params.append('list_id', listId);
        }
        
        const apiUrl = `${process.env.ZEUS_API_URL}?${params.toString()}`;
        
        try {
            const response = await fetch(apiUrl);
            if (!response.ok) {
                console.error(`Error en la respuesta de la API de Zeus: ${response.statusText}`);
                return { success: false, message: `Error de API: ${response.statusText}` };
            }
            
            const textResponse = await response.text();
            
            if (textResponse.includes("ERROR:")) {
                 console.error(`Error de Vicidial: ${textResponse}`);
                 return { success: false, message: textResponse };
            }

            console.log(`Respuesta de Vicidial: ${textResponse}`);
            
            let finalMessage = `Lead ${input.leadId} actualizado a ${input.status}.`;

            if (wasClawback) {
                finalMessage += ` Reasignado a la lista de reciclaje ${listId}.`;
                // Crear tarea en el pipeline de Backoffice
                await createFollowUpTask({
                    leadId: input.leadId,
                    customerName: `(CLAWBACK) ${input.customerName || 'Cliente sin nombre'}`,
                    dueDate: new Date().toISOString(),
                    assignedTo: "Equipo Backoffice",
                    description: `Recuperar cliente con baja temprana. Venta original del agente ${assignedAgentId}.`
                });
                finalMessage += ` Caso creado en Backoffice para seguimiento.`
            }


            return { success: true, message: finalMessage };

        } catch (error) {
            console.error('Fallo al contactar con la API de Zeus:', error);
            const errorMessage = error instanceof Error ? error.message : "Error desconocido";
            return { success: false, message: `Excepción de red: ${errorMessage}` };
        }
    }
);
