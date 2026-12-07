import type { UserAdminItem } from "../types";
import { ProfileAccessCard } from "./profile/profile-access-card";
import { ProfileHeroCard } from "./profile/profile-hero-card";
import { ProfileInfoCard } from "./profile/profile-info-card";
import { ProfileSessionCard } from "./profile/profile-session-card";

export interface UserProfileViewProps {
  user: UserAdminItem;
}

export function UserProfileView({ user }: UserProfileViewProps) {
  return (
    <div className="space-y-6">
      <ProfileHeroCard user={user} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <ProfileInfoCard user={user} />

        <div className="space-y-6 lg:col-span-5">
          <ProfileAccessCard role={user.role} />
          <ProfileSessionCard />
        </div>
      </div>
    </div>
  );
}
