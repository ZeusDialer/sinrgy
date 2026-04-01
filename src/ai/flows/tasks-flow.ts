'use server';
/**
 * @fileOverview Flow para gestionar Tareas.
 *
 * - createFollowUpTask - Crea una tarea de seguimiento para un lead.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';


const FollowUpTaskInputSchema = z.object({
    leadId: z.string().describe("El ID del lead en la base de datos de Vicidial."),
    customerName: z.string().describe("Nombre del cliente."),
    dueDate: z.string().describe("Fecha en la que la tarea debe ser gestionada."),
    assignedTo: z.string().optional().describe("ID del agente o grupo al que se asigna la tarea."),
    description: z.string().describe("Descripción de la tarea a realizar."),
});
export type FollowUpTaskInput = z.infer<typeof FollowUpTaskInputSchema>;

const FollowUpTaskOutputSchema = z.object({
    success: z.boolean().describe("Indica si la tarea se creó con éxito."),
    taskId: z.string().optional().describe("El ID de la nueva tarea creada."),
    message: z.string().describe("Mensaje con el resultado de la operación."),
});
export type FollowUpTaskOutput = z.infer<typeof FollowUpTaskOutputSchema>;


/**
 * Crea una tarea de seguimiento en el sistema interno.
 * @param input Los datos para la creación de la tarea.
 * @returns El resultado de la operación.
 */
export async function createFollowUpTask(input: FollowUpTaskInput): Promise<FollowUpTaskOutput> {
    return createFollowUpTaskFlow(input);
}


const createFollowUpTaskFlow = ai.defineFlow(
    {
        name: 'createFollowUpTaskFlow',
        inputSchema: FollowUpTaskInputSchema,
        outputSchema: FollowUpTaskOutputSchema,
    },
    async (input) => {
        console.log(`Intentando crear tarea para el lead ${input.leadId}: "${input.description}"`);
        
        // LÓGICA SIMULADA DE CREACIÓN DE TAREA
        // En un caso real, aquí se insertaría un registro en la tabla `Tareas` de la base de datos.
        
        const newTaskId = `TASK-${Date.now()}`;
        console.log(`Tarea ${newTaskId} creada para ${input.customerName} con fecha ${input.dueDate}. Asignada a ${input.assignedTo || 'Cola General'}.`);
        
        // Aquí se podría añadir lógica para asignar la tarea al agente original si está activo,
        // o a un grupo/manager si no lo está.

        return { 
            success: true, 
            taskId: newTaskId,
            message: `Tarea de seguimiento creada con éxito para el lead ${input.leadId}.`
        };
    }
);
