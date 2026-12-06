import { NextResponse, type NextRequest } from "next/server";
import { USER_ADMIN_ROLES } from "@/config/roles";
import { apiError, formatZodError, handleRouteError } from "@/lib/http";
import { protectPayload } from "@/lib/security";
import { requireServerSession } from "@/lib/session";
import { updateUserSchema } from "@/modules/users/schemas/user.schema";
import {
  deleteUserAdmin,
  updateUserAdmin,
} from "@/modules/users/server/users.service";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: Context) {
  try {
    const session = await requireServerSession(USER_ADMIN_ROLES);
    const { id } = await context.params;
    const raw = await request.json().catch(() => null);
    const { password, ...rest } = (raw ?? {}) as Record<string, unknown>;
    const parsed = updateUserSchema.safeParse({ ...protectPayload(rest), password });

    if (!parsed.success) {
      return apiError(
        "VALIDATION_ERROR",
        "Data pembaruan user tidak valid.",
        400,
        formatZodError(parsed.error),
      );
    }

    const data = await updateUserAdmin(id, parsed.data, session.id);
    return NextResponse.json({ data }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_request: NextRequest, context: Context) {
  try {
    const session = await requireServerSession(USER_ADMIN_ROLES);
    const { id } = await context.params;
    await deleteUserAdmin(id, session.id);
    return NextResponse.json({ data: { id } }, { status: 200 });
  } catch (error) {
    return handleRouteError(error);
  }
}
