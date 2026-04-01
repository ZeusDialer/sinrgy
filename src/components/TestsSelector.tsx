
"use client";
import React, { useEffect, useState } from 'react';
import { getTestTemplates, assignTestsToCandidate } from '@/services/recruitment';
import { useToast } from '@/hooks/use-toast';
import { Button } from './ui/button';
import { Loader2 } from 'lucide-react';

interface TestsSelectorProps {
  candidateId: string;
}

export default function TestsSelector({ candidateId }: TestsSelectorProps){
  const { toast } = useToast();
  const [templates, setTemplates] = useState<{ id: string; name: string }[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(()=> {
    async function fetchTemplates() {
        setLoading(true);
        try {
            const data = await getTestTemplates();
            setTemplates(data);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar los tests.' });
        } finally {
            setLoading(false);
        }
    }
    fetchTemplates();
  }, [toast]);

  async function assign(){
    if (selected.length === 0) {
        toast({ variant: 'destructive', title: 'Error', description: 'Por favor, selecciona al menos un test para asignar.' });
        return;
    }
    setSaving(true);
    try {
        await assignTestsToCandidate(candidateId, selected);
        toast({ title: 'Éxito', description: `${selected.length} tests asignados correctamente.` });
    } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron asignar los tests.' });
    } finally {
        setSaving(false);
    }
  }

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const templateId = e.target.value;
    if (e.target.checked) {
        setSelected(prev => [...prev, templateId]);
    } else {
        setSelected(prev => prev.filter(id => id !== templateId));
    }
  }
  
  if (loading) return <div className="flex items-center justify-center p-4"><Loader2 className="h-5 w-5 animate-spin"/></div>

  return (
    <div className="p-4 border rounded-md mt-2">
      <div className="space-y-2">
        {templates.map(t => (
          <div key={t.id} className="flex items-center gap-2">
            <input 
                type="checkbox" 
                id={`test-${t.id}`}
                value={t.id} 
                onChange={handleCheckboxChange} 
                checked={selected.includes(t.id)}
            />
            <label htmlFor={`test-${t.id}`} className="text-sm font-medium">{t.name}</label>
          </div>
        ))}
      </div>
      <Button onClick={assign} className="mt-4 w-full" disabled={saving}>
        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
        Asignar Tests Seleccionados
      </Button>
    </div>
  );
}
