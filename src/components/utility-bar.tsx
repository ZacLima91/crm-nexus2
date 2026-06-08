"use client";

import { useRef, useState } from "react";
import { Printer, UserRoundPlus } from "lucide-react";
import { useReactToPrint } from "react-to-print";
import { PrintLabels } from "@/components/print-labels";

type Client = {
  id: string;
  name: string;
  city: string;
  phone: string;
  excursao: string;
  sector: string;
  vacancy: string;
  observation: string;
};

type Props = {
  clients: Client[];
  selectedClients: Client[];
  onCreate: () => void;
};

export function UtilityBar({ clients, selectedClients, onCreate }: Props) {
  const contentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef,
    documentTitle: "Etiquetas de envio",
  });

  return (
    <div className="w-full mt-10 flex justify-between items-center">
      <h2 className="text-gray-700 font-semibold text-3xl">
        Clientes ({clients.length})
      </h2>

      <div className="flex gap-4">
        <button
          onClick={handlePrint}
          disabled={selectedClients.length === 0}
          className="text-white bg-[#5174ea] disabled:bg-gray-400 flex gap-2 p-2 items-center rounded-lg"
        >
          <Printer />
          <span>Imprimir ({selectedClients.length})</span>
        </button>

        <button
          onClick={onCreate}
          className="text-white bg-[#5174ea] flex gap-2 p-2 items-center rounded-lg"
        >
          <UserRoundPlus size={20} />
          <span>Adicionar Cliente</span>
        </button>
      </div>

      <div ref={contentRef}>
        <PrintLabels clients={selectedClients} />
      </div>
    </div>
  );
}