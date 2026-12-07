import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import { canAccessRoute } from "@/config/roles";
import { getServerSession } from "@/lib/session";
import { UserProfileView } from "@/modules/users";
import { getUserProfileById } from "@/modules/users/server/users.service";

export const metadata: Metadata = {
  title: "Profil Pengguna",
};

async function ProfileContent() {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }
  if (!canAccessRoute(session.role, "/profil")) {
    redirect("/menu");
  }

  const profile = await getUserProfileById(session.id);
  if (!profile) {
    redirect("/login");
  }

  return <UserProfileView user={profile} />;
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-44 w-full rounded-3xl" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Skeleton className="h-80 w-full rounded-3xl lg:col-span-7" />
            <Skeleton className="h-80 w-full rounded-3xl lg:col-span-5" />
          </div>
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
