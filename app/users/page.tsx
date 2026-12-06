import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import { canAccessRoute } from "@/config/roles";
import { getServerSession } from "@/lib/session";
import { UsersManager } from "@/modules/users";
import { listUsersAdmin } from "@/modules/users/server/users.service";

export const metadata: Metadata = {
  title: "Manajemen User",
};

async function UsersContent() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login?next=/users");
  }
  if (!canAccessRoute(session.role, "/users")) {
    redirect("/menu");
  }

  const users = await listUsersAdmin();

  return (
    <UsersManager
      namaLengkap={session.namaLengkap}
      role={session.role}
      currentUserId={session.id}
      initialUsers={users}
    />
  );
}

export default function UsersPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surface p-7">
          <Skeleton className="mx-auto h-96 w-full max-w-[1160px] rounded-3xl" />
        </div>
      }
    >
      <UsersContent />
    </Suspense>
  );
}
