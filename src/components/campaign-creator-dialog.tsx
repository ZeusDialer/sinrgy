
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusCircle } from "lucide-react";
import type { Campaign, BiddingStrategy, BiddingControl } from "@/app/super-admin/marketing/orchestrator/page";
import { biddingStrategies } from "@/app/super-admin/marketing/orchestrator/page";

const campaignCreatorSchema = z.object({
  name: z.string().min(5, "El nombre debe tener al menos 5 caracteres."),
  platform: z.enum(['Google Ads', 'Meta Ads', 'DV360']),
  budget: z.preprocess((a) => parseFloat(z.string().parse(a || '0')), z.number().min(1, "El presupuesto debe ser mayor que 0.")),
  biddingStrategy: z.custom<BiddingStrategy>(),
});

type CampaignCreatorFormValues = z.infer<typeof campaignCreatorSchema>;

interface CampaignCreatorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateCampaign: (data: Omit<Campaign, 'id' | 'spent' | 'cpa' | 'roas' | 'creatives'>) => void;
}

export function CampaignCreatorDialog({ open, onOpenChange, onCreateCampaign }: CampaignCreatorDialogProps) {
  const form = useForm<CampaignCreatorFormValues>({
    resolver: zodResolver(campaignCreatorSchema),
    defaultValues: {
        name: "",
        platform: "Google Ads",
        budget: 1000,
        biddingStrategy: "Maximizar conversiones"
    },
  });

  const onSubmit = (data: CampaignCreatorFormValues) => {
    const strategyInfo = biddingStrategies.find(s => s.value === data.biddingStrategy)!;
    
    const newCampaignData = {
        ...data,
        status: 'Pausada' as const,
        controlBy: strategyInfo.control,
    };
    
    onCreateCampaign(newCampaignData);
    onOpenChange(false);
    form.reset();
  };
  
  React.useEffect(() => {
    if(!open) form.reset();
  }, [open, form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Crear Nueva Campaña de Marketing</DialogTitle>
          <DialogDescription>
            Define los parámetros iniciales para tu nueva campaña. Podrás añadir creativos más tarde.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
              <FormField control={form.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Nombre de la Campaña</FormLabel><FormControl><Input placeholder="Ej: Campaña Display - Q4" {...field} /></FormControl><FormMessage /></FormItem> )}/>
              <div className="grid grid-cols-2 gap-4">
                 <FormField control={form.control} name="platform" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Plataforma</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                            <SelectContent>
                                <SelectItem value="Google Ads">Google Ads</SelectItem>
                                <SelectItem value="Meta Ads">Meta Ads</SelectItem>
                                <SelectItem value="DV360">DV360</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                 )}/>
                 <FormField control={form.control} name="budget" render={({ field }) => ( <FormItem><FormLabel>Presupuesto Total (€)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem> )}/>
              </div>
               <FormField control={form.control} name="biddingStrategy" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Estrategia de Puja Inicial</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                            <SelectContent>
                                {biddingStrategies.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                 )}/>

            <DialogFooter className="pt-4">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit">
                <PlusCircle className="mr-2 h-4 w-4" />
                Crear Campaña
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
