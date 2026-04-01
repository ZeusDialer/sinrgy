
import { z } from 'zod';
import { v4 as uuidv4 } from "uuid";

export const CTASchema = z.object({
  type: z.enum(['button', 'link']),
  text: z.string().describe("El texto del Call To Action, ej: 'Comprar Ahora'"),
  link: z.string().describe("La URL a la que debe dirigir el CTA. Puede ser '#'."),
});
export type CTA = z.infer<typeof CTASchema>;

const FormFieldSchema = z.object({
  id: z.string().default(() => uuidv4()),
  name: z.string().describe("El nombre del campo (para el atributo 'name' del input)."),
  label: z.string().describe("La etiqueta visible para el usuario."),
  type: z.enum(['text', 'email', 'tel', 'textarea']).describe("El tipo de input HTML."),
});

export const PageSectionSchema = z.object({
  id: z.string().default(() => uuidv4()),
  type: z.enum(['hero', 'features', 'form', 'cta', 'text', 'image']).describe("El tipo de sección."),
  heading: z.string().optional().describe("El encabezado principal de la sección (h2)."),
  content: z.string().optional().describe("El contenido de texto principal de la sección."),
  imagePrompt: z.string().optional().describe("Un prompt para una IA de imágenes para generar una imagen relevante."),
  imageUrl: z.string().url().optional().describe("La URL de la imagen placeholder."),
  cta: CTASchema.optional().describe("El Call to Action para esta sección, si aplica."),
  fields: z.array(FormFieldSchema).optional().describe("Una lista de campos si la sección es de tipo 'form'."),
});
export type PageSection = z.infer<typeof PageSectionSchema>;


export const LandingPageInputSchema = z.object({
  prompt: z.string().describe("La descripción de la página que el usuario quiere crear."),
});
export type LandingPageInput = z.infer<typeof LandingPageInputSchema>;

export const LandingPageOutputSchema = z.object({
  id: z.string().default(() => uuidv4()),
  title: z.string().describe("Un título SEO-friendly para la página (máx. 60 caracteres)."),
  description: z.string().describe("Una meta descripción SEO-friendly (máx. 155 caracteres)."),
  keywords: z.array(z.string()).describe("Una lista de 5-7 palabras clave relevantes para SEO."),
  sections: z.array(PageSectionSchema).describe("Un array de las secciones que compondrán la página."),
});
export type LandingPageOutput = z.infer<typeof LandingPageOutputSchema>;
