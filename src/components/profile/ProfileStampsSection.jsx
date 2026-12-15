import { useEffect, useMemo, useState } from "react";
import { getProfileHandle, getProfileUserKey } from "../../data/profileStore";
import {
  getDemoSeedStampsForMember,
  getPersonalStamp,
  getReceivedStamps,
  giveStamp,
  hasGivenStamp,
  savePersonalStamp,
  subscribeToStamps,
} from "../../data/stampStore";
import CreateCustomStampModal from "./CreateCustomStampModal";
import ProfileStampsCard from "./ProfileStampsCard";
import StampHistoryModal from "./StampHistoryModal";

export default function ProfileStampsSection({
  currentUser,
  member,
  isOwnProfile = true,
  seedStamps,
  onGiveStamp,
  onStampGiven,
  onGiverClick,
}) {
  const [, setStampRevision] = useState(0);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);

  useEffect(() => {
    return subscribeToStamps(() => {
      setStampRevision((revision) => revision + 1);
    });
  }, []);

  const ownKey = getProfileUserKey(currentUser);
  const memberKey = getProfileUserKey(member);

  const resolvedSeedStamps = useMemo(() => {
    if (Array.isArray(seedStamps)) return seedStamps;
    if (Array.isArray(member?.receivedStamps) && member.receivedStamps.length > 0) {
      return member.receivedStamps;
    }
    return getDemoSeedStampsForMember(member);
  }, [member, seedStamps]);

  const personalStamp = getPersonalStamp(ownKey);
  const receivedStamps = getReceivedStamps(memberKey, resolvedSeedStamps);
  const hasGiven =
    !isOwnProfile && hasGivenStamp(ownKey, memberKey, resolvedSeedStamps);

  const handleOpenCreator = () => {
    setIsHistoryOpen(false);
    setIsCreatorOpen(true);
  };

  const handleSavePersonalStamp = (draft) => {
    savePersonalStamp(ownKey, draft);
    setIsCreatorOpen(false);
  };

  const handleGiveStamp = () => {
    if (onGiveStamp) {
      onGiveStamp({
        giverKey: ownKey,
        recipientKey: memberKey,
        seedStamps: resolvedSeedStamps,
      });
      return;
    }

    const giverUsername = (
      currentUser?.username ||
      currentUser?.name ||
      "Enjoint member"
    ).trim();
    const result = giveStamp({
      giverKey: ownKey,
      giverUsername,
      giverHandle: getProfileHandle(giverUsername),
      recipientKey: memberKey,
      seedStamps: resolvedSeedStamps,
    });
    if (result.ok) {
      onStampGiven?.(result.stamp);
    }
  };

  return (
    <>
      <ProfileStampsCard
        hasGiven={hasGiven}
        hasPersonalStamp={Boolean(personalStamp)}
        isOwnProfile={isOwnProfile}
        onGiveStamp={handleGiveStamp}
        onGiverClick={onGiverClick}
        onOpenCreateStamp={handleOpenCreator}
        onOpenHistory={() => setIsHistoryOpen(true)}
        receivedStamps={receivedStamps}
      />

      <StampHistoryModal
        hasPersonalStamp={Boolean(personalStamp)}
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onGiverClick={
          onGiverClick
            ? (stamp) => {
                setIsHistoryOpen(false);
                onGiverClick(stamp);
              }
            : undefined
        }
        onOpenCreateStamp={handleOpenCreator}
        receivedStamps={receivedStamps}
      />

      <CreateCustomStampModal
        initialStamp={personalStamp}
        isOpen={isCreatorOpen}
        onClose={() => setIsCreatorOpen(false)}
        onSave={handleSavePersonalStamp}
      />
    </>
  );
}
