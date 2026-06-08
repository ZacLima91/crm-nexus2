"use client";

import Image from "next/image";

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

export function PrintLabels({ clients }: { clients: Client[] }) {
  return (
    <div className="hidden print:block">
      <div className="flex flex-col print:w-screen">
        {clients.map((client) => (
          <div
            key={client.id}
            className="border w-full h-[50vh] flex flex-row justify-between page-break-inside-avoid"
          >
            <div className="flex bg-[#ebe1da] w-2/3 px-4 py-2">
              <div className="flex flex-1 p-2 flex-col w-full">
                <div className="flex-1">
                  <Image
                    src="/logoObelaPrint.png"
                    alt="Logo"
                    width={200}
                    height={120}
                  />
                </div>

                <Label title="Nome" value={client.name} />
                <Label title="Cidade e UF" value={client.city} />
                <Label title="Telefone" value={client.phone} />
                <Label title="Excursão" value={client.excursao} />
                <Label title="Setor" value={client.sector} />
                <Label title="Vaga" value={client.vacancy} />

                <div className="border border-[#cca46c] p-2 w-full mt-4">
                  <h4 className="text-3xl text-[#cca46c]">
                    OBS:{" "}
                    <span className="text-black text-base">
                      {client.observation}
                    </span>
                  </h4>
                </div>
              </div>
            </div>

            <div className="bg-[#cca46c] w-1/3 px-4 py-2">
              <Image
                src="/logoObelaWhite.png"
                alt="Obela"
                width={90}
                height={90}
                className="mt-4"
              />

              <h5 className="text-4xl font-bold mt-4">
                Oi Amore,
                <br />
                seu pedido <br />
                chegou!
              </h5>

              <div className="mt-6 space-y-4">
                <p>
                  Queremos agradecer <br />
                  pela confiança. Esperamos que <br />
                  venda tudo rapidinho!
                </p>

                <p>
                  O vídeo da abertura do pacote é <br />
                  fundamental para que você seja <br />
                  acobertada(o) de qualquer eventual <br />
                  erro nosso.
                </p>

                <p>Deus abençoe suas vendas!</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Label({ title, value }: { title: string; value: string }) {
  return (
    <div className="border-b border-[#cca46c] flex-1 w-full relative text-xl">
      <p className="text-[#cca46c] absolute bottom-0">
        {title}:{" "}
        <span className={value.length < 20 ? "text-black text-base" : "text-black text-sm"}>
          {value}
        </span>
      </p>
    </div>
  );
}