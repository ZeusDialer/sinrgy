import React, { useEffect, useState } from 'react';
import api from '../api';

export default function TestsSelector({ candidateId }){
  const [templates, setTemplates] = useState([]);
  const [selected, setSelected] = useState([]);

  useEffect(()=>{ api.get('/tests/templates').then(r=>setTemplates(r.data)); }, []);

  async function assign(){
    if (selected.length === 0) {
        alert('Por favor, selecciona al menos un test para asignar.');
        return;
    }
    await api.post('/tests/assign', { candidateId, templateIds: selected });
    alert('Tests asignados correctamente.');
  }

  const handleCheckboxChange = (e) => {
    const templateId = Number(e.target.value);
    if (e.target.checked) {
        setSelected(prev => [...prev, templateId]);
    } else {
        setSelected(prev => prev.filter(id => id !== templateId));
    }
  }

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
      <button onClick={assign} className="p-2 bg-blue-600 text-white rounded mt-4">Asignar Tests Seleccionados</button>
    </div>
  );
}
