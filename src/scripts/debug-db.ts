import { prisma } from "@/lib/prisma";

async function test() {
  console.log("TEST DB CONNECTION");

  const count = await prisma.match.count();
  console.log("MATCH COUNT:", count);

  const match = await prisma.match.findFirst();
  console.log("SAMPLE MATCH:", match);
}

test();