"use client";
import React from "react";
import TemplateEditor from "../editor/TemplateEditor";

export default function TemplatePreviewModal({ template, onClose }: any) {
  const [config, setConfig] = React.useState({
    colors: { primary: "#1d4ed8", secondary: "#f59e0b", background: "#ffffff", text: "#111827" },
    positions: {
      header: { x: 0, y: 0 },
      companyInfo: { x: 0, y: 80 },
      clientInfo: { x: 0, y: 160 },
      itemsTable: { x: 0, y: 240 },
      footer: { x: 0, y: 700 },
      logo: { x: 0, y: 0 },
    },
    visible: { logo: true, footer: true, total: true },
    logoUrl: "",
    content: "<p>Contenido editable</p>",
  });

  const TemplateComponent = template.component;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-card w-[90%] h-[90%] rounded-lg shadow-lg overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-4 border-b">
          <h3 className="text-lg font-bold">
            Grupo {template.groupId} - {template.type}
          </h3>
          <button onClick={onClose} className="px-2 py-1 bg-gray-200 rounded">
            Cerrar
          </button>
        </div>
        <div className="flex-1 overflow-auto">
          <TemplateEditor templateConfig={config} setTemplateConfig={setConfig} TemplateComponent={TemplateComponent} />
        </div>
      </div>
    </div>
  );
}
