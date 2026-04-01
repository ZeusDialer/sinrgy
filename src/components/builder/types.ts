export type SectionType = "hero" | "features" | "form" | "cta" | "text" | "image";

export interface CTA {
    type: 'button' | 'link';
    text: string;
    link: string;
}

export interface PageSection {
  id: string;
  type: SectionType;
  heading?: string;
  content?: string;
  imagePrompt?: string;
  imageUrl?: string;
  cta?: CTA;
}

export interface PageSchema {
    title: string;
    description: string;
    keywords: string[];
    sections: PageSection[];
}
