const CHANGE_EVENT = "enjoint-notifications-changed";
const MAX_NOTIFICATIONS = 40;

export function notificationUserKey(user) {
  return String(user?.id || user?.friendId || user?.username || "account");
}

function storageKey(userKey) {
  return `enjoint-notifications:${userKey}`;
}

function participantKey(userKey, eventId) {
  return `enjoint-event-participants:${userKey}:${eventId}`;
}

function readNotifications(userKey) {
  try {
    const stored = window.localStorage.getItem(storageKey(userKey));
    const parsed = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeNotifications(userKey, items) {
  window.localStorage.setItem(
    storageKey(userKey),
    JSON.stringify(items.slice(0, MAX_NOTIFICATIONS)),
  );
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: userKey }));
}

export function listNotifications(user) {
  return readNotifications(notificationUserKey(user));
}

export function addNotification(user, notification) {
  const userKey = notificationUserKey(user);
  const items = readNotifications(userKey);
  if (notification.id && items.some((item) => item.id === notification.id)) {
    return items;
  }
  const nextItem = {
    id: notification.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    kind: notification.kind,
    title: notification.title,
    detail: notification.detail || "",
    createdAt: notification.createdAt || new Date().toISOString(),
    requestId: notification.requestId || "",
    requestStatus: notification.requestStatus || "",
    personName: notification.personName || "",
  };
  const nextItems = [nextItem, ...items];
  writeNotifications(userKey, nextItems);
  return nextItems;
}

export function updateNotification(user, id, patch) {
  const userKey = notificationUserKey(user);
  const items = readNotifications(userKey).map((item) =>
    item.id === id ? { ...item, ...patch } : item,
  );
  writeNotifications(userKey, items);
  return items;
}

function personId(person, index) {
  return String(person.friendId || person.username || person.name || index);
}

export function syncEventParticipants(user, event, participants) {
  const userKey = notificationUserKey(user);
  const key = participantKey(userKey, event.id);
  const people = participants
    .map((person, index) => ({
      id: personId(person, index),
      name: (person.username || person.name || "Someone").trim() || "Someone",
    }))
    .filter((person) => {
      if (user?.username && person.name === user.username) return false;
      if (user?.friendId && person.id === String(user.friendId)) return false;
      return true;
    });

  let previous = null;
  try {
    const stored = window.localStorage.getItem(key);
    previous = stored ? JSON.parse(stored) : null;
  } catch {
    previous = null;
  }

  const nextSnapshot = people.map((person) => ({ id: person.id, name: person.name }));
  window.localStorage.setItem(key, JSON.stringify(nextSnapshot));
  if (!Array.isArray(previous)) return;

  const previousIds = new Set(previous.map((person) => person.id));
  const nextIds = new Set(nextSnapshot.map((person) => person.id));
  const eventTitle = event.title || "your event";

  nextSnapshot
    .filter((person) => !previousIds.has(person.id))
    .forEach((person) => {
      addNotification(user, {
        id: `join-${event.id}-${person.id}-${Date.now()}`,
        kind: "event-join",
        title: `${person.name} joined ${eventTitle}`,
        detail: "Joined an event you created",
      });
    });

  previous
    .filter((person) => !nextIds.has(person.id))
    .forEach((person) => {
      addNotification(user, {
        id: `leave-${event.id}-${person.id}-${Date.now()}`,
        kind: "event-leave",
        title: `${person.name} left ${eventTitle}`,
        detail: "Left an event you created",
      });
    });
}

export function subscribeToNotifications(onChange) {
  const handleChange = () => onChange();
  window.addEventListener(CHANGE_EVENT, handleChange);
  window.addEventListener("storage", handleChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, handleChange);
    window.removeEventListener("storage", handleChange);
  };
}
