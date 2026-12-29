import {
  DEFAULT_BANNER_URL,
  DEFAULT_CANVAS_COLOR,
} from "./profilePresets.js";
import { getProfileHandle } from "./profileStore.js";

const COFFEE_IN_THE_PARK_BANNER = "/banners/coffee-in-the-park.png";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const SEED_BASE_TIME = Date.now();

function hoursAgoIso(hours) {
  return new Date(SEED_BASE_TIME - hours * HOUR_MS).toISOString();
}

function daysAgoIso(days) {
  return new Date(SEED_BASE_TIME - days * DAY_MS).toISOString();
}

export const MOCK_PROFILES = [
  {
    id: "JC82M24N7P9Q2",
    friendId: "JC82M24N7P9Q2",
    username: "Jane Cooper",
    photo: "/demo/jane-cooper-avatar.png",
    banner: DEFAULT_BANNER_URL,
    canvasColor: "#5E3824",
    bio: "Finding little adventures and lovely people around Poznan.",
    instagramHandle: "jane.cooper",
    facebookHandle: "jane.cooper",
    city: "Poznan, PL",
    showLocation: true,
    isOnline: true,
    interests: [
      "swimming",
      "karaoke",
      "music",
      "traveling",
      "shopping",
      "run",
    ],
    stampDesign: {
      iconSlug: "icon-park-outline-blossom",
      bgColor: "#FDEAE9",
      iconColor: "#A8245B",
      borderColor: "#A8245B",
    },
    eventHistory: [
      {
        id: "jane-event-evening-walk",
        title: "Evening Walk Center",
        host: "Jane Cooper",
        role: "Created",
        date: "2026-10-25",
        dateLabel: "October 25, 2026",
        shortDateLabel: "Oct 25, 2026",
        day: "25",
        month: "OCT",
        photo: "/demo/event-evening-walk.png",
        image: "/demo/event-evening-walk.png",
        status: "completed",
      },
      {
        id: "jane-event-coffee-conversations",
        title: "Coffee & conversations",
        host: "Jane Cooper",
        role: "Created",
        date: "2026-10-10",
        dateLabel: "October 10, 2026",
        shortDateLabel: "Oct 10, 2026",
        day: "10",
        month: "OCT",
        photo: "/demo/event-coffee-conversations.png",
        image: "/demo/event-coffee-conversations.png",
        status: "completed",
      },
      {
        id: "jane-event-art-museum",
        title: "Visit art museum",
        host: "Jane Cooper",
        role: "Created",
        date: "2026-09-16",
        dateLabel: "September 16, 2026",
        shortDateLabel: "Sep 16, 2026",
        day: "16",
        month: "SEP",
        photo: "/demo/event-art-museum.png",
        image: "/demo/event-art-museum.png",
        status: "completed",
      },
      {
        id: "jane-event-minecraft",
        title: "Let's play Minecraft",
        host: "Jane Cooper",
        role: "Created",
        date: "2026-06-09",
        dateLabel: "June 9, 2026",
        shortDateLabel: "Jun 9, 2026",
        day: "09",
        month: "JUN",
        photo: "/demo/event-minecraft.png",
        image: "/demo/event-minecraft.png",
        status: "completed",
      },
    ],
    wallPosts: [
      {
        id: "jane-wall-1",
        authorId: "FM64R8T2V5W9",
        authorFriendId: "FM64R8T2V5W9",
        authorUsername: "Floyd Miles",
        authorPhoto: null,
        text: "The photo walk was such a good idea. Count me in for the next one!",
        photo: "/demo/wall-squirrel.png",
        createdAt: hoursAgoIso(2),
        reactions: {
          "🔥": [
            "JC82M24N7P9Q2",
            "MB89C12D4E6F7",
            "EG41K92M3N7P1",
            "RR93X7KL2MBN4",
          ],
          "🎉": ["JC82M24N7P9Q2", "FM72P84Q6R1S5"],
        },
        replies: [],
      },
      {
        id: "jane-wall-2",
        authorId: "MB89C12D4E6F7",
        authorFriendId: "MB89C12D4E6F7",
        authorUsername: "Michael Busch",
        authorPhoto: null,
        text: "Such a welcoming crew at the evening walk! Still thinking about that little coffee spot we found afterward.",
        photo: null,
        createdAt: daysAgoIso(6),
        reactions: {
          "🤘": ["JC82M24N7P9Q2"],
        },
        replies: [],
      },
      {
        id: "jane-wall-3",
        authorId: "JC82M24N7P9Q2",
        authorFriendId: "JC82M24N7P9Q2",
        authorUsername: "Jane Cooper",
        authorPhoto: "/demo/jane-cooper-avatar.png",
        text: "A little corner for good conversations. Welcome!",
        photo: null,
        createdAt: daysAgoIso(2),
        reactions: {},
        replies: [],
      },
    ],
    receivedStamps: [
      {
        id: "jane-stamp-1",
        giverKey: "EG41K92M3N7P1",
        giverId: "EG41K92M3N7P1",
        giverFriendId: "EG41K92M3N7P1",
        giverUsername: "ennagraffles",
        giverHandle: "ennagraffles",
        iconSlug: "coffee",
        bgColor: "#FDEAE9",
        iconColor: "#B93842",
        borderColor: "#B93842",
        createdAt: "2026-10-25T19:00:00.000Z",
      },
      {
        id: "jane-stamp-2",
        giverKey: "FM72P84Q6R1S5",
        giverId: "FM72P84Q6R1S5",
        giverFriendId: "FM72P84Q6R1S5",
        giverUsername: "fillipmocap",
        giverHandle: "fillipmocap",
        iconSlug: "iconoven-flower",
        bgColor: "#6CE0A5",
        iconColor: "#FFFFFF",
        borderColor: "#FFFFFF",
        createdAt: "2026-10-18T16:20:00.000Z",
      },
      {
        id: "jane-stamp-3",
        giverKey: "MB58T31V9W4X2",
        giverId: "MB58T31V9W4X2",
        giverFriendId: "MB58T31V9W4X2",
        giverUsername: "michalbojchkin",
        giverHandle: "michalbojchkin",
        iconSlug: "music",
        bgColor: "#B2B4B8",
        iconColor: "#A8245B",
        borderColor: "#A8245B",
        createdAt: "2026-10-11T12:45:00.000Z",
      },
      {
        id: "jane-stamp-4",
        giverKey: "FM64R8T2V5W9",
        giverId: "FM64R8T2V5W9",
        giverFriendId: "FM64R8T2V5W9",
        giverUsername: "Floyd Miles",
        giverHandle: "floydmiles",
        iconSlug: "icon-park-outline-coconut-tree",
        bgColor: "#FFF0D9",
        iconColor: "#FF813E",
        borderColor: "#FF813E",
        createdAt: "2026-10-05T15:10:00.000Z",
      },
      {
        id: "jane-stamp-5",
        giverKey: "RR93X7KL2MBN4",
        giverId: "RR93X7KL2MBN4",
        giverFriendId: "RR93X7KL2MBN4",
        giverUsername: "Ronald Richards",
        giverHandle: "ronaldrichards",
        iconSlug: "icon-park-outline-sunset",
        bgColor: "#E5B8F4",
        iconColor: "#A8245B",
        borderColor: "#A8245B",
        createdAt: "2026-09-21T20:00:00.000Z",
      },
      {
        id: "jane-stamp-6",
        giverKey: "MB89C12D4E6F7",
        giverId: "MB89C12D4E6F7",
        giverFriendId: "MB89C12D4E6F7",
        giverUsername: "Michael Busch",
        giverHandle: "michaelbusch",
        iconSlug: "iconaut-camera",
        bgColor: "#76D3DA",
        iconColor: "#1F2937",
        borderColor: "#1F2937",
        createdAt: "2026-09-17T11:30:00.000Z",
      },
    ],
  },
  {
    id: "FM64R8T2V5W9",
    friendId: "FM64R8T2V5W9",
    username: "Floyd Miles",
    photo: null,
    banner: COFFEE_IN_THE_PARK_BANNER,
    canvasColor: "#243B4A",
    bio: "Weekend trail runner, specialty coffee hunter, and always down for a spontaneous photo walk.",
    instagramHandle: "floydmiles.run",
    city: "Poznan, PL",
    showLocation: true,
    isOnline: true,
    interests: ["run", "photography", "traveling", "cooking"],
    stampDesign: {
      iconSlug: "icon-park-outline-coconut-tree",
      bgColor: "#FFF0D9",
      iconColor: "#FF813E",
      borderColor: "#FF813E",
    },
    eventHistory: [
      {
        id: "floyd-event-1",
        title: "Evening Walk Center",
        host: "Jane Cooper",
        role: "Joined",
        date: "2026-10-25",
        dateLabel: "October 25, 2026",
        shortDateLabel: "Oct 25, 2026",
        day: "25",
        month: "OCT",
        photo: "/demo/event-evening-walk.png",
        image: "/demo/event-evening-walk.png",
        status: "completed",
      },
      {
        id: "floyd-event-2",
        title: "Coffee & conversations",
        host: "Floyd Miles",
        role: "Created",
        date: "2026-10-10",
        dateLabel: "October 10, 2026",
        shortDateLabel: "Oct 10, 2026",
        day: "10",
        month: "OCT",
        photo: "/demo/event-coffee-conversations.png",
        image: "/demo/event-coffee-conversations.png",
        status: "completed",
      },
    ],
    wallPosts: [
      {
        id: "floyd-wall-1",
        authorId: "JC82M24N7P9Q2",
        authorFriendId: "JC82M24N7P9Q2",
        authorUsername: "Jane Cooper",
        authorPhoto: "/demo/jane-cooper-avatar.png",
        text: "Thanks for leading the lakeside loop! My legs still remember those stairs.",
        photo: null,
        createdAt: daysAgoIso(4),
        reactions: {
          "🔥": ["FM64R8T2V5W9", "RR93X7KL2MBN4"],
        },
        replies: [],
      },
    ],
    receivedStamps: [
      {
        id: "floyd-stamp-1",
        giverKey: "JC82M24N7P9Q2",
        giverId: "JC82M24N7P9Q2",
        giverFriendId: "JC82M24N7P9Q2",
        giverUsername: "Jane Cooper",
        giverHandle: "janecooper",
        iconSlug: "icon-park-outline-blossom",
        bgColor: "#FDEAE9",
        iconColor: "#A8245B",
        borderColor: "#A8245B",
        createdAt: "2026-10-21T10:00:00.000Z",
      },
      {
        id: "floyd-stamp-2",
        giverKey: "RR93X7KL2MBN4",
        giverId: "RR93X7KL2MBN4",
        giverFriendId: "RR93X7KL2MBN4",
        giverUsername: "Ronald Richards",
        giverHandle: "ronaldrichards",
        iconSlug: "icon-park-outline-sunset",
        bgColor: "#E5B8F4",
        iconColor: "#A8245B",
        borderColor: "#A8245B",
        createdAt: "2026-10-12T18:30:00.000Z",
      },
    ],
  },
  {
    id: "RR93X7KL2MBN4",
    friendId: "RR93X7KL2MBN4",
    username: "Ronald Richards",
    photo: null,
    banner: COFFEE_IN_THE_PARK_BANNER,
    canvasColor: "#3D2B3D",
    bio: "Vinyl collector, board game strategist, and museum regular. Say hi if you want to jam or grab a drink.",
    instagramHandle: "ronaldrichards",
    city: "Warsaw, PL",
    showLocation: true,
    isOnline: false,
    interests: ["music", "art", "videogames", "drink"],
    stampDesign: {
      iconSlug: "icon-park-outline-sunset",
      bgColor: "#E5B8F4",
      iconColor: "#A8245B",
      borderColor: "#A8245B",
    },
    eventHistory: [
      {
        id: "ronald-event-1",
        title: "Visit art museum",
        host: "Jane Cooper",
        role: "Joined",
        date: "2026-09-16",
        dateLabel: "September 16, 2026",
        shortDateLabel: "Sep 16, 2026",
        day: "16",
        month: "SEP",
        photo: "/demo/event-art-museum.png",
        image: "/demo/event-art-museum.png",
        status: "completed",
      },
      {
        id: "ronald-event-2",
        title: "Let's play Minecraft",
        host: "Ronald Richards",
        role: "Created",
        date: "2026-06-09",
        dateLabel: "June 9, 2026",
        shortDateLabel: "Jun 9, 2026",
        day: "09",
        month: "JUN",
        photo: "/demo/event-minecraft.png",
        image: "/demo/event-minecraft.png",
        status: "completed",
      },
    ],
    wallPosts: [
      {
        id: "ronald-wall-1",
        authorId: "FM64R8T2V5W9",
        authorFriendId: "FM64R8T2V5W9",
        authorUsername: "Floyd Miles",
        authorPhoto: null,
        text: "Still owe you a rematch on Catan next weekend!",
        photo: null,
        createdAt: daysAgoIso(7),
        reactions: {
          "🎉": ["RR93X7KL2MBN4"],
        },
        replies: [],
      },
    ],
    receivedStamps: [
      {
        id: "ronald-stamp-1",
        giverKey: "JC82M24N7P9Q2",
        giverId: "JC82M24N7P9Q2",
        giverFriendId: "JC82M24N7P9Q2",
        giverUsername: "Jane Cooper",
        giverHandle: "janecooper",
        iconSlug: "icon-park-outline-blossom",
        bgColor: "#FDEAE9",
        iconColor: "#A8245B",
        borderColor: "#A8245B",
        createdAt: "2026-09-18T14:00:00.000Z",
      },
    ],
  },
  {
    id: "EG41K92M3N7P1",
    friendId: "EG41K92M3N7P1",
    username: "ennagraffles",
    photo: null,
    banner: DEFAULT_BANNER_URL,
    canvasColor: "#4A2C3A",
    bio: "Espresso enthusiast, ceramics beginner, and Sunday flea-market explorer.",
    instagramHandle: "ennagraffles",
    city: "Poznan, PL",
    showLocation: true,
    isOnline: true,
    interests: ["cooking", "art", "photography", "traveling"],
    stampDesign: {
      iconSlug: "coffee",
      bgColor: "#FDEAE9",
      iconColor: "#B93842",
      borderColor: "#B93842",
    },
    eventHistory: [
      {
        id: "enna-event-1",
        title: "Coffee & conversations",
        host: "Jane Cooper",
        role: "Joined",
        date: "2026-10-10",
        dateLabel: "October 10, 2026",
        shortDateLabel: "Oct 10, 2026",
        day: "10",
        month: "OCT",
        photo: "/demo/event-coffee-conversations.png",
        image: "/demo/event-coffee-conversations.png",
        status: "completed",
      },
    ],
    wallPosts: [],
    receivedStamps: [
      {
        id: "enna-stamp-1",
        giverKey: "JC82M24N7P9Q2",
        giverId: "JC82M24N7P9Q2",
        giverFriendId: "JC82M24N7P9Q2",
        giverUsername: "Jane Cooper",
        giverHandle: "janecooper",
        iconSlug: "icon-park-outline-blossom",
        bgColor: "#FDEAE9",
        iconColor: "#A8245B",
        borderColor: "#A8245B",
        createdAt: "2026-10-12T11:00:00.000Z",
      },
    ],
  },
  {
    id: "FM72P84Q6R1S5",
    friendId: "FM72P84Q6R1S5",
    username: "fillipmocap",
    photo: null,
    banner: COFFEE_IN_THE_PARK_BANNER,
    canvasColor: "#1F3B33",
    bio: "Motion-capture tinkerer, bouldering regular, and sunny park picnic organizer.",
    instagramHandle: "fillipmocap",
    city: "Krakow, PL",
    showLocation: true,
    isOnline: false,
    interests: ["extreme", "videogames", "music", "run"],
    stampDesign: {
      iconSlug: "iconoven-flower",
      bgColor: "#6CE0A5",
      iconColor: "#FFFFFF",
      borderColor: "#FFFFFF",
    },
    eventHistory: [
      {
        id: "fillip-event-1",
        title: "Evening Walk Center",
        host: "Jane Cooper",
        role: "Joined",
        date: "2026-10-25",
        dateLabel: "October 25, 2026",
        shortDateLabel: "Oct 25, 2026",
        day: "25",
        month: "OCT",
        photo: "/demo/event-evening-walk.png",
        image: "/demo/event-evening-walk.png",
        status: "completed",
      },
    ],
    wallPosts: [],
    receivedStamps: [],
  },
  {
    id: "MB58T31V9W4X2",
    friendId: "MB58T31V9W4X2",
    username: "michalbojchkin",
    photo: null,
    banner: DEFAULT_BANNER_URL,
    canvasColor: "#312A42",
    bio: "Indie playlists, late-night concerts, and spontaneous city walks.",
    instagramHandle: "michalbojchkin",
    city: "Poznan, PL",
    showLocation: true,
    isOnline: true,
    interests: ["music", "karaoke", "photography", "drink"],
    stampDesign: {
      iconSlug: "music",
      bgColor: "#B2B4B8",
      iconColor: "#A8245B",
      borderColor: "#A8245B",
    },
    eventHistory: [
      {
        id: "michal-event-1",
        title: "Visit art museum",
        host: "Jane Cooper",
        role: "Joined",
        date: "2026-09-16",
        dateLabel: "September 16, 2026",
        shortDateLabel: "Sep 16, 2026",
        day: "16",
        month: "SEP",
        photo: "/demo/event-art-museum.png",
        image: "/demo/event-art-museum.png",
        status: "completed",
      },
    ],
    wallPosts: [],
    receivedStamps: [],
  },
  {
    id: "MB89C12D4E6F7",
    friendId: "MB89C12D4E6F7",
    username: "Michael Busch",
    photo: null,
    banner: COFFEE_IN_THE_PARK_BANNER,
    canvasColor: "#3A3128",
    bio: "Wildlife photographer and park walker. Always carrying an extra roll of film.",
    instagramHandle: "michaelbusch.photo",
    city: "Poznan, PL",
    showLocation: true,
    isOnline: true,
    interests: ["photography", "traveling", "run", "yoga"],
    stampDesign: {
      iconSlug: "iconaut-camera",
      bgColor: "#76D3DA",
      iconColor: "#1F2937",
      borderColor: "#1F2937",
    },
    eventHistory: [
      {
        id: "michael-event-1",
        title: "Evening Walk Center",
        host: "Jane Cooper",
        role: "Joined",
        date: "2026-10-25",
        dateLabel: "October 25, 2026",
        shortDateLabel: "Oct 25, 2026",
        day: "25",
        month: "OCT",
        photo: "/demo/event-evening-walk.png",
        image: "/demo/event-evening-walk.png",
        status: "completed",
      },
    ],
    wallPosts: [],
    receivedStamps: [],
  },
];

function cleanId(value) {
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeLookup(value) {
  return cleanId(value).toLowerCase();
}

function normalizeHandleLookup(value) {
  const text = cleanText(value);
  if (!text) return "";
  return getProfileHandle(text);
}

function extractRefIdentifiers(memberRef) {
  if (typeof memberRef === "string") {
    const trimmed = memberRef.trim();
    return {
      raw: trimmed,
      friendId: trimmed,
      id: trimmed,
      username: trimmed.replace(/^@+/, ""),
      handle: normalizeHandleLookup(trimmed),
    };
  }
  if (!memberRef || typeof memberRef !== "object") {
    return { raw: "", friendId: "", id: "", username: "", handle: "" };
  }
  const username = cleanText(memberRef.username || memberRef.name);
  const handleSource = cleanText(memberRef.handle) || username;
  return {
    raw: "",
    friendId: cleanId(memberRef.friendId),
    id: cleanId(memberRef.id),
    username,
    handle: handleSource ? normalizeHandleLookup(handleSource) : "",
  };
}

function matchesCandidate(memberRef, candidate) {
  if (!candidate || typeof candidate !== "object") return false;
  const ref = extractRefIdentifiers(memberRef);

  const candidateFriendId = normalizeLookup(candidate.friendId);
  const candidateId = normalizeLookup(candidate.id);
  const candidateUsername = normalizeLookup(candidate.username || candidate.name);
  const candidateHandle = candidateUsername
    ? normalizeHandleLookup(candidate.username || candidate.name)
    : "";

  const refFriendId = normalizeLookup(ref.friendId);
  const refId = normalizeLookup(ref.id);
  const refUsername = normalizeLookup(ref.username);
  const refHandle = ref.handle;

  if (
    candidateFriendId &&
    ((refFriendId && refFriendId === candidateFriendId) ||
      (refId && refId === candidateFriendId))
  ) {
    return true;
  }

  if (
    candidateId &&
    ((refId && refId === candidateId) ||
      (refFriendId && refFriendId === candidateId))
  ) {
    return true;
  }

  if (candidateUsername && refUsername && refUsername === candidateUsername) {
    return true;
  }

  if (
    candidateHandle &&
    refHandle &&
    refHandle === candidateHandle &&
    (typeof memberRef === "string" || Boolean(ref.username || memberRef?.handle))
  ) {
    return true;
  }

  return false;
}

function cloneReactions(reactions) {
  if (Array.isArray(reactions)) {
    return reactions.map((reaction) => ({ ...reaction }));
  }
  if (!reactions || typeof reactions !== "object") {
    return {};
  }
  return Object.fromEntries(
    Object.entries(reactions).map(([emoji, actors]) => [
      emoji,
      Array.isArray(actors) ? [...actors] : actors,
    ]),
  );
}

function cloneMockProfile(profile, memberRef) {
  const refPhoto =
    memberRef && typeof memberRef === "object" ? memberRef.photo : null;
  return {
    ...profile,
    photo: profile.photo || refPhoto || null,
    interests: [...(profile.interests || [])],
    eventHistory: (profile.eventHistory || []).map((event) => ({ ...event })),
    wallPosts: (profile.wallPosts || []).map((post) => ({
      ...post,
      reactions: cloneReactions(post.reactions),
      replies: (post.replies || []).map((reply) => ({
        ...reply,
        reactions: cloneReactions(reply.reactions),
      })),
    })),
    receivedStamps: (profile.receivedStamps || []).map((stamp) => ({ ...stamp })),
    stampDesign: profile.stampDesign ? { ...profile.stampDesign } : null,
    isOwnProfile: false,
    isMockProfile: true,
  };
}

function buildOwnProfile(currentUser) {
  const user = currentUser && typeof currentUser === "object" ? currentUser : {};
  const username = cleanText(user.username || user.name) || "Enjoint member";
  return {
    ...user,
    id: user.id ?? undefined,
    friendId: cleanId(user.friendId) || undefined,
    username,
    photo: user.photo || null,
    banner: cleanText(user.banner) || DEFAULT_BANNER_URL,
    canvasColor: cleanText(user.canvasColor) || DEFAULT_CANVAS_COLOR,
    bio: cleanText(user.bio),
    instagramHandle: cleanText(user.instagramHandle),
    facebookHandle: cleanText(user.facebookHandle),
    city: cleanText(user.city),
    showLocation: Boolean(user.showLocation),
    isOnline: user.isOnline !== false,
    interests: Array.isArray(user.interests) ? [...user.interests] : [],
    eventHistory: Array.isArray(user.eventHistory) ? [...user.eventHistory] : [],
    wallPosts: Array.isArray(user.wallPosts) ? [...user.wallPosts] : [],
    receivedStamps: Array.isArray(user.receivedStamps)
      ? [...user.receivedStamps]
      : [],
    isOwnProfile: true,
    isMockProfile: false,
  };
}

export function findMockProfile(memberRef) {
  if (!memberRef) return null;
  const match = MOCK_PROFILES.find((profile) =>
    matchesCandidate(memberRef, profile),
  );
  return match ? cloneMockProfile(match, memberRef) : null;
}

export function resolveMemberProfile(memberRef, currentUser) {
  if (!memberRef) {
    return buildOwnProfile(currentUser);
  }

  if (currentUser && matchesCandidate(memberRef, currentUser)) {
    return buildOwnProfile(currentUser);
  }

  const mockMatch = findMockProfile(memberRef);
  if (mockMatch) {
    return mockMatch;
  }

  const refObj =
    typeof memberRef === "string"
      ? { username: memberRef.trim().replace(/^@+/, "") }
      : memberRef && typeof memberRef === "object"
        ? memberRef
        : {};

  const username =
    cleanText(refObj.username || refObj.name) || "Enjoint member";
  const friendId = cleanId(refObj.friendId);
  const id = cleanId(refObj.id) || friendId || getProfileHandle(username);

  return {
    id,
    friendId,
    username,
    photo: refObj.photo || null,
    banner: cleanText(refObj.banner) || DEFAULT_BANNER_URL,
    canvasColor: cleanText(refObj.canvasColor) || DEFAULT_CANVAS_COLOR,
    bio: cleanText(refObj.bio),
    instagramHandle: cleanText(refObj.instagramHandle),
    facebookHandle: cleanText(refObj.facebookHandle),
    city: cleanText(refObj.city),
    showLocation: Boolean(refObj.showLocation),
    isOnline: Boolean(refObj.isOnline),
    interests: Array.isArray(refObj.interests) ? [...refObj.interests] : [],
    eventHistory: Array.isArray(refObj.eventHistory)
      ? [...refObj.eventHistory]
      : [],
    wallPosts: Array.isArray(refObj.wallPosts) ? [...refObj.wallPosts] : [],
    receivedStamps: Array.isArray(refObj.receivedStamps)
      ? [...refObj.receivedStamps]
      : [],
    isOwnProfile: false,
    isMockProfile: false,
  };
}
