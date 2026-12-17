import { useEffect, useRef, useState } from "react";
import { ActivityContext } from "./activityContext";
import Chat from "./pages/Chat";
import ExplorePage from "./pages/ExplorePage";
import FriendsPage from "./pages/FriendsPage";
import MyEventsPage from "./pages/MyEventsPage";
import ProfilePage from "./pages/ProfilePage";
import SettingsPage from "./pages/SettingsPage";
import {
  adaptMapEvent,
  getEventCapacity,
  getEventParticipantCount,
  getEventSchedule,
  isEventVisibleToGender,
  saveStoredEventAudience,
} from "./components/events/eventUtils";
import { apiRequest } from "./api";
import { addNotification } from "./notifications";

function upsertEvent(events, event) {
  return [...events.filter((currentEvent) => currentEvent.id !== event.id), event];
}

function getSavedProfileGender() {
  try {
    const savedProfile = window.localStorage.getItem("enjoint-profile");
    return savedProfile ? JSON.parse(savedProfile).gender || "Man" : "Man";
  } catch (error) {
    console.error("Unable to load saved profile gender:", error);
    return "Man";
  }
}

function App({ accessToken, onSessionEnded, onUserUpdated, user }) {
  const [activeTab, setActiveTab] = useState("Explore Map");
  const [profileTarget, setProfileTarget] = useState(null);
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState("");
  const [eventsRetryCount, setEventsRetryCount] = useState(0);
  const [myEventGroups, setMyEventGroups] = useState({
    joined: [],
    created: [],
    history: [],
  });
  const [userGender, setUserGender] = useState(
    () => user?.gender || getSavedProfileGender(),
  );
  const [shouldOpenCreateEvent, setShouldOpenCreateEvent] = useState(false);
  const [chatRequest, setChatRequest] = useState(null);
  const [isDark, setIsDark] = useState(() => {
    try {
      return window.localStorage.getItem("theme") !== "light";
    } catch (error) {
      console.error("Unable to load saved theme:", error);
      return true;
    }
  });
  const themeReady = useRef(false);
  const userRef = useRef(user);
  userRef.current = user;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    try {
      window.localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch (error) {
      console.error("Unable to save selected theme:", error);
    }
    if (!themeReady.current) {
      themeReady.current = true;
      return;
    }
    addNotification(userRef.current, {
      kind: "settings",
      title: "You updated your settings",
      detail: `Theme set to ${isDark ? "dark" : "light"}`,
    });
  }, [isDark]);

  useEffect(() => {
    let isActive = true;

    Promise.all([
      apiRequest("/events/map", { token: accessToken }),
      apiRequest("/events/mine?scope=joined", { token: accessToken }),
      apiRequest("/events/mine?scope=created", { token: accessToken }),
      apiRequest("/events/mine?scope=history", { token: accessToken }),
    ])
      .then(([mapResult, joinedResult, createdResult, historyResult]) => {
        if (
          !Array.isArray(mapResult) ||
          !Array.isArray(joinedResult) ||
          !Array.isArray(createdResult) ||
          !Array.isArray(historyResult)
        ) {
          throw new Error("The events API returned an invalid response.");
        }

        const mapEvents = mapResult.map((event) => adaptMapEvent(event));
        const joinedEvents = joinedResult.map((event) => adaptMapEvent(event));
        const createdEvents = createdResult.map((event) => ({
          ...adaptMapEvent(event),
          createdByUser: true,
        }));
        const historyEvents = historyResult.map((event) => adaptMapEvent(event));

        if (isActive) {
          setEvents((currentEvents) => {
            const mapEventIds = new Set(mapEvents.map((event) => event.id));
            const createdEventIds = new Set([
              ...createdEvents.map((event) => event.id),
              ...currentEvents
                .filter((event) => event.createdByUser)
                .map((event) => event.id),
            ]);
            const locallyCreatedMapEvents = currentEvents.filter(
              (event) =>
                event.createdByUser && !mapEventIds.has(event.id),
            );

            return [
              ...mapEvents.map((event) => ({
                ...event,
                createdByUser: createdEventIds.has(event.id),
              })),
              ...locallyCreatedMapEvents,
            ];
          });
          setMyEventGroups((currentGroups) => {
            const fetchedCreatedIds = new Set(
              createdEvents.map((event) => event.id),
            );
            const locallyCreatedEvents = currentGroups.created.filter(
              (event) =>
                event.createdByUser && !fetchedCreatedIds.has(event.id),
            );
            const mergedCreatedEvents = [
              ...createdEvents,
              ...locallyCreatedEvents,
            ];

            return {
              joined: joinedEvents,
              created: mergedCreatedEvents,
              history: historyEvents,
            };
          });
        }
      })
      .catch((error) => {
        if (isActive) {
          setEvents((currentEvents) =>
            currentEvents.filter((event) => event.createdByUser),
          );
          setEventsError(error.message);
        }
      })
      .finally(() => {
        if (isActive) setEventsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [accessToken, eventsRetryCount]);

  const handleCreatedEvent = async (eventPayload) => {
    const { lgbtFriendly = false, ...apiPayload } = eventPayload;
    const womenOnly = Boolean(apiPayload.womenOnly);
    const result = await apiRequest("/events/", {
      method: "POST",
      token: accessToken,
      body: JSON.stringify({ ...apiPayload, womenOnly }),
    });
    saveStoredEventAudience(result?.id, {
      womenOnly,
      lgbtFriendly: !womenOnly && Boolean(lgbtFriendly),
    });
    const createdEvent = { ...adaptMapEvent(result), createdByUser: true };
    setEvents((currentEvents) => [
      ...currentEvents.filter((event) => event.id !== createdEvent.id),
      createdEvent,
    ]);
    setMyEventGroups((currentGroups) => ({
      ...currentGroups,
      created: upsertEvent(currentGroups.created, createdEvent),
    }));
    addNotification(user, {
      id: `event-created-${createdEvent.id}`,
      kind: "event-created",
      title: `You created ${createdEvent.title || "an event"}`,
      detail: getEventSchedule(createdEvent),
    });
    return createdEvent;
  };

  const handleJoinEvent = async (event) => {
    if (event.createdByUser) {
      throw new Error("You are hosting this event and already have a place.");
    }
    if (joinedEventIds.has(event.id)) {
      throw new Error("You have already joined this event.");
    }

    const result = await apiRequest(
      `/events/${event.id}/participants/me`,
      { method: "POST", token: accessToken },
    );
    const updatedEvent = adaptMapEvent(result);
    setEvents((currentEvents) =>
      currentEvents.map((currentEvent) =>
        currentEvent.id === updatedEvent.id
          ? { ...currentEvent, ...updatedEvent }
          : currentEvent,
      ),
    );
    setMyEventGroups((currentGroups) => ({
      ...currentGroups,
      joined: upsertEvent(currentGroups.joined, updatedEvent),
    }));
    return updatedEvent;
  };

  const handleLeaveEvent = async (eventId) => {
    if (myEventGroups.created.some((event) => event.id === eventId)) {
      throw new Error("The event owner cannot leave their own event.");
    }

    const result = await apiRequest(
      `/events/${eventId}/participants/me`,
      { method: "DELETE", token: accessToken },
    );
    const updatedEvent = adaptMapEvent(result);
    setEvents((currentEvents) =>
      currentEvents.map((event) =>
        event.id === updatedEvent.id ? { ...event, ...updatedEvent } : event,
      ),
    );
    setMyEventGroups((currentGroups) => ({
      ...currentGroups,
      joined: currentGroups.joined.filter((event) => event.id !== eventId),
    }));
    return updatedEvent;
  };

  const handleUpdateEvent = async (event) => {
    const womenOnly = Boolean(event.womenOnly);
    const lgbtFriendly = !womenOnly && Boolean(event.lgbtFriendly);
    const result = await apiRequest(`/events/${event.id}`, {
      method: "PATCH",
      token: accessToken,
      body: JSON.stringify({
        title: event.title.trim(),
        description: event.description?.trim() || null,
        comments: event.comments?.trim() || null,
        category: event.category || event.type,
        date: event.date,
        time: event.time,
        city: event.city || "Poznań",
        address: event.address,
        lat: event.lat,
        lng: event.lng,
        people: getEventCapacity(event),
        womenOnly,
        ...(event.photoChanged ? { photo: event.photo ?? null } : {}),
      }),
    });
    saveStoredEventAudience(result?.id ?? event.id, { womenOnly, lgbtFriendly });
    const updatedEvent = adaptMapEvent(result);
    const isUpcoming = updatedEvent.status === "published";

    setEvents((currentEvents) =>
      isUpcoming
        ? currentEvents.map((currentEvent) =>
            currentEvent.id === updatedEvent.id
              ? { ...currentEvent, ...updatedEvent, createdByUser: true }
              : currentEvent,
          )
        : currentEvents.filter((currentEvent) => currentEvent.id !== updatedEvent.id),
    );
    setMyEventGroups((currentGroups) => ({
      ...currentGroups,
      created: isUpcoming
        ? upsertEvent(currentGroups.created, {
            ...updatedEvent,
            createdByUser: true,
          })
        : currentGroups.created.filter(
            (currentEvent) => currentEvent.id !== updatedEvent.id,
          ),
      history: isUpcoming
        ? currentGroups.history
        : upsertEvent(currentGroups.history, updatedEvent),
    }));
    addNotification(user, {
      kind: "event-updated",
      title: `You updated ${updatedEvent.title || "an event"}`,
      detail: getEventSchedule(updatedEvent),
    });
    return updatedEvent;
  };

  const handleDeleteEvent = async (eventId) => {
    await apiRequest(`/events/${eventId}`, {
      method: "DELETE",
      token: accessToken,
    });
    setEvents((currentEvents) =>
      currentEvents.filter((event) => event.id !== eventId),
    );
    setMyEventGroups((currentGroups) => ({
      joined: currentGroups.joined.filter((event) => event.id !== eventId),
      created: currentGroups.created.filter((event) => event.id !== eventId),
      history: currentGroups.history.filter((event) => event.id !== eventId),
    }));
  };

  const handleRetryEvents = () => {
    setEventsLoading(true);
    setEventsError("");
    setEventsRetryCount((count) => count + 1);
  };

  const handleCreateFromMyEvents = () => {
    setShouldOpenCreateEvent(true);
    setActiveTab("Explore Map");
  };

  const handleCreateEventRequestHandled = () => setShouldOpenCreateEvent(false);

  const handleOpenEventChat = (event) => {
    const host = event.host || "Event host";
    const initials = event.title
      .split(/\s+/)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    setChatRequest({
      id: `event-${event.id}`,
      kind: "group",
      title: event.title,
      initials,
      subtitle: `${getEventParticipantCount(event, event.joinedCount)} participants · Hosted by ${host}`,
      eventDate: [event.date, event.time].filter(Boolean).join(" · ") || "Date to be announced",
      eventPlace: event.address || event.city || "Location to be announced",
      notice: `Group chat for ${event.title}`,
      preview: "Start a conversation",
      previewTime: "Now",
      messages: [],
    });
    setActiveTab("Chat");
  };

  const handleOpenFriendChat = (friend) => {
    const friendName = friend?.name || friend?.username || "Enjoint member";
    const friendId = friend?.friendId || friend?.id || friendName;
    setChatRequest({
      id: `friend-${friendId}`,
      kind: "private",
      title: friendName,
      initials:
        friend?.initials ||
        friendName
          .split(/\s+/)
          .filter(Boolean)
          .map((word) => word[0])
          .join("")
          .slice(0, 2)
          .toUpperCase() ||
        "?",
      subtitle: "Friend",
      preview: "Start a conversation",
      previewTime: "Now",
      messages: [],
    });
    setActiveTab("Chat");
  };

  const handleTabChange = (tab) => {
    if (tab === "Profile") {
      setProfileTarget(null);
    }
    setActiveTab(tab);
  };

  const handleOpenOwnProfile = () => {
    setProfileTarget(null);
    setActiveTab("Profile");
  };

  const handleOpenProfile = (member) => {
    setProfileTarget(member || null);
    setActiveTab("Profile");
  };

  const effectiveUserGender = user?.gender || userGender;
  const visibleEvents = events.filter((event) =>
    isEventVisibleToGender(event, effectiveUserGender),
  );
  const joinedEventIds = new Set(
    myEventGroups.joined.map((event) => event.id),
  );
  const inviteableEvents = visibleEvents.filter(
    (event) => event.createdByUser || joinedEventIds.has(event.id),
  );

  return (
    <ActivityContext.Provider
      value={{
        accessToken,
        joinedEvents: myEventGroups.joined,
        createdEvents: myEventGroups.created,
      }}
    >
      {activeTab === "Profile" ? (
        <ProfilePage
          eventHistory={myEventGroups.history}
          upcomingEvents={[
            ...new Map(
              [...myEventGroups.joined, ...myEventGroups.created].map((event) => [
                event.id,
                event,
              ]),
            ).values(),
          ]}
          isDark={isDark}
          onOpenFriendChat={handleOpenFriendChat}
          onOpenOwnProfile={handleOpenOwnProfile}
          onOpenProfile={handleOpenProfile}
          onTabChange={handleTabChange}
          profileTarget={profileTarget}
          setIsDark={setIsDark}
          user={user}
        />
      ) : activeTab === "Friends" ? (
        <FriendsPage
          accessToken={accessToken}
          isDark={isDark}
          setIsDark={setIsDark}
          onTabChange={handleTabChange}
          events={inviteableEvents}
          onOpenChat={handleOpenFriendChat}
          onOpenProfile={handleOpenProfile}
          user={user}
        />
      ) : activeTab === "My Events" ? (
        <MyEventsPage
          accessToken={accessToken}
          eventGroups={myEventGroups}
          eventsError={eventsError}
          eventsLoading={eventsLoading}
          isDark={isDark}
          onRetryEvents={handleRetryEvents}
          setIsDark={setIsDark}
          onTabChange={handleTabChange}
          onCreateEvent={handleCreateFromMyEvents}
          onUpdateEvent={handleUpdateEvent}
          onDeleteEvent={handleDeleteEvent}
          onLeaveEvent={handleLeaveEvent}
          onOpenChat={handleOpenEventChat}
          onOpenProfile={handleOpenProfile}
          user={user}
        />
      ) : activeTab === "Settings" ? (
        <SettingsPage
          accessToken={accessToken}
          isDark={isDark}
          onUserUpdated={onUserUpdated}
          onSessionEnded={onSessionEnded}
          setIsDark={setIsDark}
          onTabChange={handleTabChange}
          onProfileSaved={(profile) => setUserGender(profile.gender)}
          user={user}
        />
      ) : activeTab === "Chat" ? (
        <Chat
          isDark={isDark}
          setIsDark={setIsDark}
          onTabChange={handleTabChange}
          chatRequest={chatRequest}
          onChatRequestHandled={() => setChatRequest(null)}
          user={user}
        />
      ) : (
        <ExplorePage
          activeTab={activeTab}
          events={visibleEvents}
          joinedEventIds={joinedEventIds}
          onCreatedEvent={handleCreatedEvent}
          onJoinEvent={handleJoinEvent}
          onOpenChat={handleOpenEventChat}
          onOpenProfile={handleOpenProfile}
          shouldOpenCreateEvent={shouldOpenCreateEvent}
          onCreateEventRequestHandled={handleCreateEventRequestHandled}
          accessToken={accessToken}
          isDark={isDark}
          onTabChange={handleTabChange}
          setIsDark={setIsDark}
          user={user}
          onUserUpdated={onUserUpdated}
          eventsError={eventsError}
          eventsLoading={eventsLoading}
          onRetryEvents={handleRetryEvents}
        />
      )}
    </ActivityContext.Provider>
  );
}

export default App;