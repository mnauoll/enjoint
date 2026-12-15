import { useEffect, useState } from "react";
import AppHeader from "../components/AppHeader";
import ProfileIdentityCard from "../components/profile/ProfileIdentityCard";
import { resolveMemberProfile } from "../data/mockProfiles";
import { DEFAULT_BANNER_URL } from "../data/profilePresets";
import {
  getProfileCustomizationWithDefaults,
  getProfileUserKey,
  subscribeToProfileCustomization,
} from "../data/profileStore";

export default function ProfilePage({
  eventHistory = [],
  isDark,
  onOpenChat,
  onOpenFriendChat,
  onOpenOwnProfile,
  onTabChange,
  profileTarget = null,
  setIsDark,
  user,
}) {
  const activeMember = resolveMemberProfile(profileTarget, user);
  const isOwnProfile = activeMember.isOwnProfile;
  const memberKey = getProfileUserKey(activeMember);
  const openFriendChat = onOpenFriendChat || onOpenChat;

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

  const handleMessageMember = () => {
    if (openFriendChat) {
      openFriendChat({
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
        className="pointer-events-none absolute inset-x-0 top-0 h-[460px] overflow-hidden sm:h-[540px] lg:h-[620px]"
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

      <div className="relative z-10 mx-auto w-full max-w-[1408px] px-4 pt-[220px] pb-14 sm:px-8 sm:pt-[280px] lg:px-10 lg:pt-[326px]">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,928fr)_minmax(340px,452fr)] lg:gap-x-7 lg:gap-y-6">
          {/* Identity card */}
          <div className="min-w-0 lg:h-full">
            <ProfileIdentityCard
              actions={
                !isOwnProfile ? (
                  <button
                    className="inline-flex h-11 min-w-[136px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-[#FF7FC0] to-[#FF813E] px-6 text-[14px] font-semibold text-[#1A1A1A] shadow-sm transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0]"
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

          {/* Stamps slot (Ticket 07) */}
          <div className="min-w-0 lg:h-full">
            <section
              aria-label="Stamps"
              className="flex h-full min-h-[240px] flex-col justify-between rounded-3xl bg-white p-7 shadow-[0_10px_30px_rgba(0,0,0,0.10)] dark:border dark:border-[#242333] dark:bg-[#111118] dark:shadow-[0_16px_36px_rgba(0,0,0,0.42)]"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-rubik text-[22px] font-bold text-[#18181B] sm:text-[24px] dark:text-[#F5F5F7]">
                  Stamps
                </h2>
              </div>
              <p className="my-auto py-6 text-center text-[14px] text-[#777777] dark:text-[#848699]">
                No stamps received yet.
              </p>
            </section>
          </div>

          {/* Profile Wall slot (Ticket 06) */}
          <div className="min-w-0">
            <section
              aria-label="Profile wall"
              className="rounded-3xl bg-white p-7 shadow-[0_10px_30px_rgba(0,0,0,0.10)] dark:border dark:border-[#242333] dark:bg-[#111118] dark:shadow-[0_16px_36px_rgba(0,0,0,0.42)]"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-rubik text-[22px] font-bold text-[#18181B] sm:text-[24px] dark:text-[#F5F5F7]">
                  Profile wall
                </h2>
              </div>
              <p className="mt-4 rounded-2xl border border-[#F5D0E6] bg-[#FFF7FB] px-5 py-6 text-[14px] text-[#4B5563] dark:border-[#2C2A3B] dark:bg-[#181722] dark:text-[#B4B4C2]">
                A little corner for real connection. Posts on this wall will appear here.
              </p>
            </section>
          </div>

          {/* History of Events slot (Ticket 05) */}
          <div className="min-w-0">
            <section
              aria-label="History of Events"
              className="rounded-3xl bg-[linear-gradient(135deg,#FCEAF2_0%,#FDF2EA_100%)] p-7 shadow-[0_10px_30px_rgba(0,0,0,0.10)] dark:border dark:border-[#242333] dark:bg-none dark:bg-[#111118] dark:shadow-[0_16px_36px_rgba(0,0,0,0.42)]"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-rubik text-[22px] font-bold text-[#18181B] sm:text-[24px] dark:text-[#F5F5F7]">
                  History of Events
                </h2>
              </div>
              <p className="mt-4 text-[14px] text-[#4B5563] dark:text-[#848699]">
                {eventHistory.length > 0
                  ? `${eventHistory.length} completed ${eventHistory.length === 1 ? "event" : "events"}`
                  : "Completed events will appear here."}
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
