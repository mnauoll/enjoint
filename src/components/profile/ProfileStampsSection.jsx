import { useEffect, useMemo, useState } from "react";
import { getProfileHandle, getProfileUserKey } from "../../data/profileStore";
import {
  attemptGiveStamp,
  getPersonalStamp,
  getReceivedStamps,
  getStampGiverProfileTarget,
  hasGivenStamp,
  removeStamp,
  savePersonalStamp,
  savePersonalStampAndGive,
  subscribeToStamps,
} from "../../data/stampStore";
import CreateCustomStampModal from "./CreateCustomStampModal";
import ProfileStampsCard from "./ProfileStampsCard";
import StampHistoryModal from "./StampHistoryModal";
import StampSentConfirmationModal from "./StampSentConfirmationModal";

export default function ProfileStampsSection({
  currentUser,
  member,
  isOwnProfile = true,
  onOpenProfile,
}) {
  const [, setStampRevision] = useState(0);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [pendingGiveAfterCreate, setPendingGiveAfterCreate] = useState(false);
  const [confirmationStamp, setConfirmationStamp] = useState(null);

  useEffect(() => {
    return subscribeToStamps(() => {
      setStampRevision((revision) => revision + 1);
    });
  }, []);

  const ownKey = getProfileUserKey(currentUser);
  const memberKey = getProfileUserKey(member);
  const recipientUsername = (
    member?.username ||
    member?.name ||
    "this member"
  ).trim();
  const giverUsername = (
    currentUser?.username ||
    currentUser?.name ||
    "Enjoint member"
  ).trim();

  const resolvedSeedStamps = useMemo(() => {
    return Array.isArray(member?.receivedStamps) ? member.receivedStamps : [];
  }, [member]);

  const personalStamp = getPersonalStamp(ownKey);
  const receivedStamps = getReceivedStamps(memberKey, resolvedSeedStamps);
  const hasGiven =
    !isOwnProfile && hasGivenStamp(ownKey, memberKey, resolvedSeedStamps);

  const handleOpenCreator = () => {
    setPendingGiveAfterCreate(false);
    setIsHistoryOpen(false);
    setIsCreatorOpen(true);
  };

  const handleCloseCreator = () => {
    setPendingGiveAfterCreate(false);
    setIsCreatorOpen(false);
  };

  const handleSavePersonalStamp = (draft) => {
    if (pendingGiveAfterCreate && !isOwnProfile) {
      setPendingGiveAfterCreate(false);
      setIsCreatorOpen(false);

      const result = savePersonalStampAndGive({
        giverKey: ownKey,
        giverUsername,
        giverHandle: getProfileHandle(giverUsername),
        recipientKey: memberKey,
        design: draft,
        seedStamps: resolvedSeedStamps,
      });

      if (result.ok) {
        setConfirmationStamp(result.stamp);
      }
      return;
    }

    savePersonalStamp(ownKey, draft);
    setIsCreatorOpen(false);
  };

  const handleGiveStamp = () => {
    if (isOwnProfile || hasGiven) return;

    const result = attemptGiveStamp({
      giverKey: ownKey,
      giverUsername,
      giverHandle: getProfileHandle(giverUsername),
      recipientKey: memberKey,
      seedStamps: resolvedSeedStamps,
    });

    if (result.ok) {
      setConfirmationStamp(result.stamp);
      return;
    }

    if (result.reason === "needs-personal-stamp") {
      setIsHistoryOpen(false);
      setPendingGiveAfterCreate(true);
      setIsCreatorOpen(true);
    }
  };

  const handleRemoveStamp = () => {
    if (isOwnProfile || !hasGiven) return;

    const result = removeStamp({
      giverKey: ownKey,
      recipientKey: memberKey,
      seedStamps: resolvedSeedStamps,
    });

    if (result.ok) {
      setConfirmationStamp(null);
    }
  };

  const handleGiverClick = onOpenProfile
    ? (stamp) => {
        setIsHistoryOpen(false);
        setIsCreatorOpen(false);
        setPendingGiveAfterCreate(false);
        setConfirmationStamp(null);

        const target = getStampGiverProfileTarget(stamp);
        if (target) {
          onOpenProfile(target);
        }
      }
    : undefined;

  return (
    <>
      <ProfileStampsCard
        hasGiven={hasGiven}
        hasPersonalStamp={Boolean(personalStamp)}
        isOwnProfile={isOwnProfile}
        onGiveStamp={handleGiveStamp}
        onGiverClick={handleGiverClick}
        onOpenCreateStamp={handleOpenCreator}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onRemoveStamp={handleRemoveStamp}
        receivedStamps={receivedStamps}
      />

      <StampHistoryModal
        hasPersonalStamp={Boolean(personalStamp)}
        isOpen={isHistoryOpen}
        isOwnProfile={isOwnProfile}
        onClose={() => setIsHistoryOpen(false)}
        onGiverClick={handleGiverClick}
        onOpenCreateStamp={handleOpenCreator}
        onRemoveStamp={handleRemoveStamp}
        ownKey={ownKey}
        receivedStamps={receivedStamps}
      />

      <CreateCustomStampModal
        initialStamp={personalStamp}
        isOpen={isCreatorOpen}
        onClose={handleCloseCreator}
        onSave={handleSavePersonalStamp}
        submitLabel={pendingGiveAfterCreate ? "Create & give stamp" : ""}
      />

      <StampSentConfirmationModal
        isOpen={Boolean(confirmationStamp)}
        onClose={() => setConfirmationStamp(null)}
        recipientUsername={recipientUsername}
        stamp={confirmationStamp}
      />
    </>
  );
}
