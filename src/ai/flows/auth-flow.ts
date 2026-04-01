'use server';
/**
 * @fileOverview Flujo para autenticar usuarios.
 *
 * - login - Valida las credenciales de un usuario.
 * - LoginInput - El tipo de entrada para la función login.
 * - LoginOutput - El tipo de retorno para la función login.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

// Schemas para el login
const LoginInputSchema = z.object({
  username: z.string().describe('El nombre de usuario.'),
  password: z.string().describe('La contraseña.'),
});
export type LoginInput = z.infer<typeof LoginInputSchema>;

const LoginOutputSchema = z.object({
  success: z.boolean().describe('Indica si la autenticación fue exitosa.'),
  user: z.object({
      username: z.string(),
      name: z.string(),
      email: z.string(),
  }).describe('Datos del usuario si la autenticación es correcta.'),
});
export type LoginOutput = z.infer<typeof LoginOutputSchema>;


/**
 * Valida las credenciales de un usuario.
 * @param input Las credenciales del usuario (username y password).
 * @returns Un objeto indicando si el login fue exitoso y los datos del usuario.
 */
export async function login(input: LoginInput): Promise<LoginOutput> {
  return loginFlow(input);
}


const loginFlow = ai.defineFlow(
  {
    name: 'loginFlow',
    inputSchema: LoginInputSchema,
    outputSchema: LoginOutputSchema,
  },
  async (input) => {
    console.log(`Intentando autenticar al usuario (modo simulado): ${input.username}`);

    // LÓGICA DE AUTENTICACIÓN SIMULADA
    if (input.username === 'admin' && input.password === 'vicidial') {
        return {
          success: true,
          user: {
            username: 'admin',
            name: 'Master User',
            email: 'master@example.com',
          }
        };
    }
    
    if (input.username === 'user' && input.password === '1234') {
         return {
          success: true,
          user: {
            username: 'user',
            name: 'Juan Pérez',
            email: 'juan.perez@example.com',
          }
        };
    }

    if (input.username === 'coordinador' && input.password === '1234') {
        return {
          success: true,
          user: {
            username: 'coordinador',
            name: 'Laura García',
            email: 'laura.garcia@example.com',
          }
        };
    }
    
    if (input.username === 'proveedor' && input.password === 'proveedor') {
        return {
          success: true,
          user: {
            username: 'proveedor',
            name: 'Proveedor Externo',
            email: 'contacto@proveedor.com',
          }
        };
    }

    if (input.username === 'proveedorcrm' && input.password === 'proveedorcrm') {
        return {
          success: true,
          user: {
            username: 'proveedorcrm',
            name: 'Proveedor CRM Externo',
            email: 'contacto@proveedorcrm.com',
          }
        };
    }

    if (input.username === 'proveedorsynergy' && input.password === 'proveedorsynergy') {
        return {
          success: true,
          user: {
            username: 'proveedorsynergy',
            name: 'Proveedor Integrado Synergy',
            email: 'partner@proveedorsynergy.com',
          }
        };
    }

    // Si las credenciales no coinciden con ninguna simulación
    return { success: false, user: { username: '', name: '', email: ''} };
  }
);
