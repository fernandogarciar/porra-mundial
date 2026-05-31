import { prisma } from "@/lib/prisma";

async function test() {
  const match = await prisma.match.findUnique({
    where: { id: "cmps7yxer0000z18z6bkxj7di" },
  });

  console.log(match);
}

test();