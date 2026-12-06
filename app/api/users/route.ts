import { NextResponse, type NextRequest } from "next/server";
import { USER_ADMIN_ROLES } from "@/config/roles";
import { apiError, formatZodError, handleRouteError } from "@/lib/http";
import { protectPayload } from "@/lib/security";
import { requireServerSession } from "@/lib/session";
import { createUserSchema } from "@/modules/users/schemas/user.schema";
import {
  createUserAdmin,
  listUsersAdmin,
} from "@/modules/users/server/users.service";

export async function GET() {
  try {
    await requireServerSession(USER_ADMIN_ROLES);
    const data = await listUsersAdmin();
    return NextResponse.json({ data }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireServerSession(USER_ADMIN_ROLES);
    const raw = await request.json().catch(() => null);
    // Kata sandi bebas karakter, jadi tidak ikut diperiksa filter injeksi.
    const { password, ...rest } = (raw ?? {}) as Record<string, unknown>;
    const parsed = createUserSchema.safeParse({ ...protectPayload(rest), password });

    if (!parsed.success) {
      return apiError(
        "VALIDATION_ERROR",
        "Data user tidak valid.",
        400,
        formatZodError(parsed.error),
      );
    }

    const data = await createUserAdmin(parsed.data);
    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
