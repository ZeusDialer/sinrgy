/**
 * @fileOverview Schemas y tipos para el flujo de extracción de marca.
 */

import { z } from 'zod';

export const BrandExtractorInputSchema = z.object({
  documentImageUri: z
    .string()
    .describe(
      "La imagen de un documento de marca (factura, logo, etc.), como un data URI. Formato esperado: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type BrandExtractorInput = z.infer<typeof BrandExtractorInputSchema>;

const ColorThemeSchema = z.object({
    primary: z.string().describe("El color principal de la marca, para acentos. Formato HSL (ej: '240 10% 3.9%')."),
    background: z.string().describe("El color de fondo predominante. Formato HSL."),
    accent: z.string().describe("Un color secundario o de acento. Formato HSL."),
    buttonGradientStart: z.string().describe("El color de inicio para gradientes en botones. Formato HSL."),
    buttonGradientEnd: z.string().describe("El color de fin para gradientes en botones. Formato HSL."),
});

export const BrandColorsOutputSchema = z.object({
  light: ColorThemeSchema.describe("La paleta de colores para el tema claro."),
  dark: ColorThemeSchema.describe("La paleta de colores para el tema oscuro."),
});
export type BrandColorsOutput = z.infer<typeof BrandColorsOutputSchema>;
