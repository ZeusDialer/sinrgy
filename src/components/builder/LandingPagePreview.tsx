
"use client";

import React from "react";
import type { PageSection } from "@/ai/schemas/page-schemas";
import { Button } from "../ui/button";
import Image from "next/image";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";

interface LandingPagePreviewProps {
  sections: PageSection[];
  title?: string;
}

const SectionRenderer: React.FC<{ section: PageSection }> = ({ section }) => {
  switch (section.type) {
    case 'hero':
      return (
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-card rounded-lg shadow-lg overflow-hidden relative">
          {section.imageUrl && (
             <Image
              src={section.imageUrl}
              alt={section.heading || 'Hero image'}
              fill
              className="object-cover z-0 opacity-20"
              data-ai-hint="hero background"
            />
          )}
          <div className="container px-4 md:px-6 relative z-10">
            <div className="flex flex-col items-center space-y-4 text-center">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                    {section.heading}
                  </h1>
                  <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
                    {section.content}
                  </p>
                </div>
                {section.cta && (
                  <div className="space-x-4">
                    <Button size="lg">{section.cta.text}</Button>
                  </div>
                )}
            </div>
          </div>
        </section>
      );
    case 'features':
       return (
        <section className="w-full py-12 md:py-24 lg:py-32 bg-card rounded-lg shadow-lg">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">{section.heading}</h2>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                {section.content}
              </p>
            </div>
             {section.imageUrl && (
                <div className="mx-auto mt-8 max-w-5xl aspect-video relative">
                    <Image
                        src={section.imageUrl}
                        alt={section.heading || 'Features image'}
                        fill
                        className="rounded-lg object-cover"
                        data-ai-hint="product feature"
                    />
                </div>
             )}
          </div>
        </section>
      );
    case 'text':
        return (
             <section className="w-full py-12 md:py-24 lg:py-32">
                <div className="container px-4 md:px-6 text-center">
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl mb-4">{section.heading}</h2>
                    <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">{section.content}</p>
                </div>
            </section>
        )
     case 'image':
        return (
             <section className="w-full py-12 md:py-24">
                <div className="container px-4 md:px-6 flex justify-center">
                    {section.imageUrl && (
                        <div className="relative w-full max-w-4xl aspect-video">
                            <Image
                                src={section.imageUrl}
                                alt={section.heading || 'Section image'}
                                fill
                                className="rounded-lg object-cover shadow-lg"
                                data-ai-hint="section image"
                            />
                        </div>
                    )}
                </div>
             </section>
        )
    case 'form':
        return (
             <section className="w-full py-12 md:py-24 lg:py-32 bg-card rounded-lg shadow-lg">
                <div className="container grid items-center justify-center gap-4 px-4 text-center md:px-6">
                     <div className="space-y-3">
                        <h2 className="text-3xl font-bold tracking-tighter md:text-4xl/tight">{section.heading}</h2>
                        <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                         {section.content}
                        </p>
                    </div>
                    <div className="mx-auto w-full max-w-md space-y-4">
                        {(section.fields || []).map(field => (
                            <div key={field.id} className="space-y-2 text-left">
                                <Label htmlFor={field.name}>{field.label}</Label>
                                {field.type === 'textarea' ? (
                                    <Textarea id={field.name} placeholder={`Escribe tu ${field.label.toLowerCase()}...`} />
                                ) : (
                                    <Input id={field.name} type={field.type} placeholder={`Tu ${field.label.toLowerCase()}`} />
                                )}
                            </div>
                        ))}
                         {section.cta && (
                           <Button size="lg" className="w-full">{section.cta.text}</Button>
                        )}
                    </div>
                </div>
             </section>
        )
    default:
      return (
        <div className="p-4 my-2 border rounded-md bg-red-100">
          <p>Sección desconocida: {section.type}</p>
        </div>
      );
  }
};

const LandingPagePreview: React.FC<LandingPagePreviewProps> = ({ sections, title }) => {
  return (
    <div className="bg-background font-sans">
      <main className="flex-1">
        <div className="space-y-8">
            {sections.map(section => (
                <SectionRenderer key={section.id} section={section} />
            ))}
        </div>
      </main>
       <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t mt-12">
        <p className="text-xs text-muted-foreground">&copy; {new Date().getFullYear()} {title || "Mi Empresa"}. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
};

export default LandingPagePreview;
