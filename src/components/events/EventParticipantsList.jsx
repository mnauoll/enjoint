import { useEffect, useState } from "react";
import { apiRequest } from "../../api";

function ParticipantAvatar({ name, photo, isDark }) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    photo ? (
      <img
        alt=""
        className="size-9 shrink-0 rounded-full object-cover"
        src={photo}
      />
    ) : (
      <span
        aria-hidden="true"
        className={`flex size-9 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
          isDark ? "bg-[#3a2938] text-[#ff9acb]" : "bg-[#ffe5f1] text-[#b83272]"
        }`}
      >
        {initials}
      </span>
    )
  );
}

export default function EventParticipantsList({
  accessToken,
  eventId,
  host,
  isDark,
  audience,
  onOpenProfile,
  participantCount,
}) {
  const [participants, setParticipants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isActive = true;

    apiRequest(`/events/${eventId}/participants`, { token: accessToken })
      .then((result) => {
        if (!Array.isArray(result)) {
          throw new Error("The participants API returned an invalid response.");
        }
        if (isActive) setParticipants(result);
      })
      .catch((requestError) => {
        if (isActive) {
          setParticipants([]);
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [accessToken, eventId, retryCount]);

  const retry = () => {
    setIsLoading(true);
    setError("");
    setRetryCount((count) => count + 1);
  };
  const displayedCount = participantCount ?? participants.length;
  const displayedParticipants =
    participants.length > 0
      ? participants.map((participant, index) => ({
          id: participant.friendId || `${participant.username || "member"}-${index}`,
          friendId: participant.friendId || null,
          username: participant.username?.trim() || "Enjoint member",
          name: participant.username?.trim() || "Enjoint member",
          photo: participant.photo || null,
        }))
      : displayedCount > 0
        ? [
            {
              id: "host",
              friendId: null,
              username: host || "Event host",
              name: host || "Event host",
              photo: null,
              isPlaceholder: !host || host === "Event host",
            },
          ]
        : [];

  return (
    <section className="mt-4">
      <h3 className="text-sm font-bold">Participants ({displayedCount})</h3>
      {isLoading ? (
        <p aria-live="polite" className="mt-2 text-xs text-current/60" role="status">
          Loading participants...
        </p>
      ) : error ? (
        <div className="mt-2 flex items-center gap-3 text-xs" role="alert">
          <span className="text-red-500">{error}</span>
          <button
            className="shrink-0 font-semibold text-[#ff65ac] underline"
            onClick={retry}
            type="button"
          >
            Retry
          </button>
        </div>
      ) : displayedParticipants.length > 0 ? (
        <ul className="mt-2 grid gap-2">
          {displayedParticipants.map((participant) => (
            <li
              className="flex min-w-0 items-center gap-2"
              key={participant.id}
            >
              {onOpenProfile && !participant.isPlaceholder ? (
                <button
                  aria-label={`Open ${participant.name}'s profile`}
                  className="group -mx-1.5 flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-xl px-1.5 py-1 text-left transition hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff7fc0] dark:hover:bg-white/10"
                  onClick={() => onOpenProfile(participant)}
                  type="button"
                >
                  <ParticipantAvatar
                    isDark={isDark}
                    name={participant.name}
                    photo={participant.photo}
                  />
                  <span className="truncate text-xs font-medium transition-colors group-hover:text-[#ad316b] dark:group-hover:text-[#ff9acb]">
                    {participant.name}
                  </span>
                </button>
              ) : (
                <>
                  <ParticipantAvatar
                    isDark={isDark}
                    name={participant.name}
                    photo={participant.photo}
                  />
                  <span className="truncate text-xs font-medium">
                    {participant.name}
                  </span>
                </>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-xs text-current/60">No participants yet.</p>
      )}
      <p className={`mt-2 text-[10px] ${isDark ? "text-white/55" : "text-gray-500"}`}>
        {audience} · Ages 18+
      </p>
    </section>
  );
}
