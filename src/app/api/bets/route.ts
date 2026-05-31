import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const { email } = body;

    if (!email) {
      return Response.json(
        {
          ok: false,
          error: "Email requerido",
        },
        { status: 400 }
      );
    }

    // buscar usuario
    let user = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    // crear usuario si no existe
    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
        },
      });
    }

    // crear apuesta
    const bet = await prisma.bet.create({
      data: {
        userId: user.id,
      },
    });

    return Response.json({
      ok: true,
      user,
      bet,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      {
        ok: false,
        error: "Error interno",
      },
      { status: 500 }
    );
  }
}