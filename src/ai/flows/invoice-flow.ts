
'use server';
/**
 * @fileOverview Flujo de IA para procesar y digitalizar facturas.
 *
 * - processInvoice - Una función que extrae datos de la imagen de una factura.
 * - InvoiceInput - El tipo de entrada para la función processInvoice.
 * - InvoiceOutput - El tipo de retorno para la función processInvoice.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { googleAI } from '@genkit-ai/googleai';

const InvoiceInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "La imagen de una factura, como un data URI que debe incluir un MIME type y usar codificación Base64. Formato esperado: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type InvoiceInput = z.infer<typeof InvoiceInputSchema>;

const InvoiceOutputSchema = z.object({
  provider: z.string().optional().describe('El nombre del proveedor o empresa que emite la factura.'),
  invoiceDate: z.string().optional().describe('La fecha de emisión de la factura en formato YYYY-MM-DD.'),
  totalAmount: z.number().optional().describe('El importe total de la factura, con impuestos incluidos.'),
  taxAmount: z.number().optional().describe('El importe total de los impuestos (ej. IVA).'),
});
export type InvoiceOutput = z.infer<typeof InvoiceOutputSchema>;

export async function processInvoice(input: InvoiceInput): Promise<InvoiceOutput> {
  return invoiceProcessingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'invoicePrompt',
  input: { schema: InvoiceInputSchema },
  output: { schema: InvoiceOutputSchema },
  model: googleAI.model('gemini-1.5-flash'),
  prompt: `Analiza la siguiente imagen de una factura o recibo. Extrae la siguiente información y devuélvela en formato JSON:
- El nombre del proveedor.
- La fecha de la factura (en formato YYYY-MM-DD).
- El importe total final (con impuestos).
- El valor total de los impuestos (IVA o similar).

Si algún campo no se encuentra, déjalo como nulo.

Factura: {{media url=photoDataUri}}`,
});

const invoiceProcessingFlow = ai.defineFlow(
  {
    name: 'invoiceProcessingFlow',
    inputSchema: InvoiceInputSchema,
    outputSchema: InvoiceOutputSchema,
  },
  async (input) => {
    // Simulación de retraso para emular el procesamiento de IA
    // await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Simulación de una respuesta de la IA
    // En un caso real, aquí llamarías al prompt de Genkit:
    // const { output } = await prompt(input);
    // return output!;

    // ** LÓGICA DE EJEMPLO para pruebas sin API **
    // Esta lógica se ejecuta si no se hace la llamada real al prompt.
    if (input.photoDataUri) {
        return {
            provider: "Compañía Eléctrica Ficticia",
            invoiceDate: "2024-08-20",
            totalAmount: 152.45,
            taxAmount: 26.46
        };
    }
    
    // Llamada real al prompt de Genkit
    const { output } = await prompt(input);
    return output!;

  }
);
