import bcrypt from "bcrypt";
import { prisma } from "../lib/prisma";

async function main() {
  const password = await bcrypt.hash("comunicacao123", 10);

  await prisma.user.create({
    data: {
      name: "Comunicador",
      email: "comunicacao@paroquia.com",
      password: password,
      role: "COMUNICACAO",
    },
  });

  console.log("Usuário de comunicação criado com sucesso");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
