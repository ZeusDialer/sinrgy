"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, FileText } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { useAuth } from "@/context/auth-context";


interface LandingPage {
    id: string;
    title: string;
    slug: string;
}

export default function LandingPageList() {
  const router = useRouter();
  const pathname = usePathname();
  const { currentRole } = useAuth();
  const { toast } = useToast();
  const [pages, setPages] = useState<LandingPage[]>([]);
  const [open, setOpen] = useState(false);
  const [newPageData, setNewPageData] = useState({ title: '', slug: ''});

  const editorPath = currentRole === 'Super Admin' 
    ? '/super-admin/marketing/editor' 
    : '/gestion/marketing/editor';

  const handleCreatePage = () => {
    if (!newPageData.title || !newPageData.slug) {
        toast({ variant: 'destructive', title: 'Error', description: 'El título y el slug son requeridos.' });
        return;
    }
    const newPage: LandingPage = {
        id: crypto.randomUUID(),
        ...newPageData
    };
    setPages(prev => [...prev, newPage]);
    setOpen(false);
    setNewPageData({ title: '', slug: ''});
    toast({ title: 'Página Creada', description: 'Redirigiendo al editor...' });
    router.push(`${editorPath}/${newPage.id}`);
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
            <div>
                 <CardTitle>Páginas de Captación (Landing Pages)</CardTitle>
                 <CardDescription>Crea, gestiona y publica páginas de destino para tus campañas de marketing.</CardDescription>
            </div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Crear Nueva Página
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Crear Nueva Página de Captación</DialogTitle>
                  <DialogDescription>Define el título inicial y la URL (slug) de tu nueva página.</DialogDescription>
                </DialogHeader>
                 <div className="py-4 space-y-4">
                    <div>
                        <Label htmlFor="page-title">Título de la Página</Label>
                        <Input id="page-title" value={newPageData.title} onChange={e => setNewPageData(p => ({...p, title: e.target.value}))} placeholder="Ej: Oferta de Verano" />
                    </div>
                    <div>
                        <Label htmlFor="page-slug">Slug de la URL</Label>
                        <Input id="page-slug" value={newPageData.slug} onChange={e => setNewPageData(p => ({...p, slug: e.target.value.toLowerCase().replace(/\s+/g, '-')}))} placeholder="Ej: oferta-verano" />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
                    <Button onClick={handleCreatePage}>Crear y Abrir Editor</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
        </div>
      </CardHeader>
      <CardContent>
          {pages.length === 0 ? (
            <div className="p-8 border-dashed border-2 rounded-lg text-center text-muted-foreground">
              <FileText className="mx-auto h-12 w-12 mb-4" />
              <h3 className="font-semibold">Aún no has creado ninguna página de captación.</h3>
              <p className="text-sm mt-1">Haz clic en "Crear Nueva Página" para empezar.</p>
            </div>
          ) : (
            <ul className="space-y-2">
              {pages.map((p) => (
                <li key={p.id} className="border p-3 rounded-md flex justify-between items-center hover:bg-muted/50">
                    <div>
                        <p className="font-semibold">{p.title}</p>
                        <p className="text-sm text-muted-foreground">/{p.slug}</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => router.push(`${editorPath}/${p.id}`)}>
                        Editar
                    </Button>
                </li>
              ))}
            </ul>
          )}
      </CardContent>
    </Card>
  );
}
