import { Card } from "@/components/common/Card";
import type { UserProfile } from "../types/user";

interface UserProfileCardProps {
  profile: UserProfile;
}

export function UserProfileCard({ profile }: UserProfileCardProps) {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            {profile.nickname}
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {profile.email}
          </p>
        </div>
        <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs font-medium uppercase dark:bg-zinc-800">
          {profile.role}
        </span>
      </div>
    </Card>
  );
}
