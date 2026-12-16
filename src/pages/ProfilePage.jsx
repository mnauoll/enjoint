import { useEffect, useMemo, useState } from "react";
import AppHeader from "../components/AppHeader";
import ProfileEventHistoryCard from "../components/profile/ProfileEventHistoryCard";
import ProfileIdentityCard from "../components/profile/ProfileIdentityCard";
import ProfileStampsSection from "../components/profile/ProfileStampsSection";
import ProfileWallCard from "../components/profile/ProfileWallCard";
import { resolveMemberProfile } from "../data/mockProfiles";
import { DEFAULT_BANNER_URL } from "../data/profilePresets";
import {
  getProfileCustomizationWithDefaults,
  getProfileUserKey,
  subscribeToProfileCustomization,
} from "../data/profileStore";

export default function ProfilePage({
  eventHistory = [],
  upcomingEvents = [],
  isDark,
  onOpenFriendChat,
  onOpenOwnProfile,
  onOpenProfile,
  onTabChange,
  profileTarget = null,
  setIsDark,
  user,
}) {
  const activeMember = resolveMemberProfile(profileTarget, user);
  const isOwnProfile = activeMember.isOwnProfile;
  const memberKey = getProfileUserKey(activeMember);

  const [, setStoreRevision] = useState(0);
  const [failedBannerUrl, setFailedBannerUrl] = useState("");

  useEffect(() => {
    return subscribeToProfileCustomization(() => {
      setStoreRevision((revision) => revision + 1);
    });
  }, []);

  const customization = getProfileCustomizationWithDefaults(memberKey, {
    banner: activeMember.banner,
    canvasColor: activeMember.canvasColor,
  });

  const bannerUrl =
    failedBannerUrl && failedBannerUrl === customization.banner
      ? DEFAULT_BANNER_URL
      : customization.banner;
  const canvasColor = customization.canvasColor;

  const profileEvents = useMemo(() => {
    if (!isOwnProfile) return activeMember?.eventHistory || [];
    const completed = eventHistory.map((event) => ({ ...event, completed: true }));
    const seen = new Set(completed.map((event) => event?.id));
    const upcoming = upcomingEvents
      .filter((event) => event && !seen.has(event.id))
      .map((event) => ({ ...event, completed: false }));
    return [...completed, ...upcoming];
  }, [activeMember, eventHistory, isOwnProfile, upcomingEvents]);

  const handleMessageMember = () => {
    if (onOpenFriendChat) {
      onOpenFriendChat({
        id: activeMember.friendId || activeMember.id || memberKey,
        friendId: activeMember.friendId || activeMember.id || memberKey,
        name: activeMember.username,
        username: activeMember.username,
        photo: activeMember.photo,
      });
    } else {
      onTabChange?.("Chat");
    }
  };

  return (
    <main
      className="relative min-h-screen overflow-x-clip text-[#18181B] transition-colors dark:text-[#F5F5F7]"
      style={{ backgroundColor: canvasColor }}
    >
      <AppHeader
        activeTab="Profile"
        fixed
        isDark={isDark}
        onOpenOwnProfile={onOpenOwnProfile}
        onTabChange={onTabChange}
        onToggleTheme={() => setIsDark((current) => !current)}
        user={user}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[368px] overflow-hidden sm:h-[432px] lg:h-[496px]"
      >
        <img
          alt=""
          className="h-full w-full object-cover object-center"
          onError={() => {
            if (bannerUrl !== DEFAULT_BANNER_URL) {
              setFailedBannerUrl(bannerUrl);
            }
          }}
          src={bannerUrl}
        />
        <div className="absolute inset-0 bg-black/25 dark:bg-black/35" />
        <div
          className="absolute inset-x-0 bottom-0 h-[72%]"
          style={{
            background: `linear-gradient(180deg, transparent 0%, ${canvasColor} 95%, ${canvasColor} 100%)`,
          }}
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1128px] px-4 pt-[176px] pb-11 sm:px-6 sm:pt-[224px] lg:px-8 lg:pt-[260px]">
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,928fr)_minmax(272px,452fr)] lg:gap-x-[22px] lg:gap-y-5">
          {/* Identity card */}
          <div className="min-w-0 lg:h-full">
            <ProfileIdentityCard
              actions={
                !isOwnProfile ? (
                  <button
                    className="inline-flex h-9 min-w-[110px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-[#FF7FC0] to-[#FF813E] px-5 text-[12px] font-semibold text-[#1A1A1A] shadow-sm transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0]"
                    onClick={handleMessageMember}
                    type="button"
                  >
                    Message
                  </button>
                ) : null
              }
              customization={customization}
              isOnline={activeMember.isOnline}
              isOwnProfile={isOwnProfile}
              member={activeMember}
              onEditProfile={() => onTabChange?.("Settings")}
            />
          </div>

          {/* Stamps slot (Tickets 07 & 08) */}
          <div className="min-w-0 lg:h-full">
            <ProfileStampsSection
              currentUser={user}
              isOwnProfile={isOwnProfile}
              key={memberKey}
              member={activeMember}
              onOpenProfile={onOpenProfile}
            />
          </div>

          {/* Profile Wall slot (Ticket 06) */}
          <div className="min-w-0">
            <ProfileWallCard
              currentUser={user}
              isProfileOwner={isOwnProfile}
              onOpenProfile={onOpenProfile}
              profileKey={memberKey}
              seedPosts={activeMember?.wallPosts || []}
            />
          </div>

          {/* History of Events slot (Ticket 05) */}
          <div className="min-w-0">
            <ProfileEventHistoryCard
              events={profileEvents}
              isOwnProfile={isOwnProfile}
              memberKey={memberKey}
              username={activeMember?.username || activeMember?.name || ""}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
