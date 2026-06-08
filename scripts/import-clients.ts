import fs from "fs";
import csv from "csv-parser";
import { prisma } from "../src/lib/prisma";

async function main() {
  const user = await prisma.user.findUnique({
    where: {
      userName: "obela",
    },
  });

  if (!user) {
    throw new Error("Usuário obela não encontrado");
  }

  const clients: any[] = [];

  fs.createReadStream("clientes.csv")
    .pipe(csv())
    .on("data", (data:any) => clients.push(data))
    .on("end", async () => {
      for (const client of clients) {
        await prisma.client.create({
          data: {
            name: client.name,
            phone: client.phone,
            city: client.city,
            excursao: client.excursao,
            sector: client.sector,
            vacancy: client.vacancy,
            observation: client.observation || "",
            userId: user.id,
          },
        });

        console.log(`Importado: ${client.name}`);
      }

      console.log("Finalizado");
      process.exit(0);
    });
}

main();