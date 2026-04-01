
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
        return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    // Integración Genkit o DALL·E (aquí se usaría el flow de image-generation)
    // Por ahora, usamos un placeholder como en tu ejemplo.
    const generatedUrl = `https://placehold.co/600x400?text=${encodeURIComponent(
        prompt
    )}`;

    return NextResponse.json({ url: generatedUrl });

  } catch (error) {
    console.error('Error in gen-image endpoint:', error);
    return NextResponse.json({ error: 'Failed to generate image' }, { status: 500 });
  }
}
