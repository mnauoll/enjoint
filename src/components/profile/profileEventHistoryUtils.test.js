import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resolveMemberProfile } from "../../data/mockProfiles.js";
import {
  adaptHistoryEvent,
  filterEventsForViewer,
  formatEventHistory,
  getEventHistoryModalTitle,
  parseHistoryEventDate,
  resolveEventStatusLabel,
} from "./profileEventHistoryUtils.js";

describe("event status label and viewer filtering", () => {
  const now = new Date(2026, 11, 16);

  it("labels past events Completed and upcoming events Joined, honoring an explicit completed flag", () => {
    assert.equal(
      resolveEventStatusLabel({ date: "25.10.2026" }, parseHistoryEventDate("25.10.2026"), now),
      "Completed",
    );
    assert.equal(
      resolveEventStatusLabel({ date: "20.12.2026" }, parseHistoryEventDate("20.12.2026"), now),
      "Joined",
    );
    assert.equal(
      resolveEventStatusLabel({ date: "16.12.2026" }, parseHistoryEventDate("16.12.2026"), now),
      "Joined",
    );
    assert.equal(resolveEventStatusLabel({ completed: true, date: "20.12.2026" }, null, now), "Completed");
    assert.equal(resolveEventStatusLabel({ completed: false, date: "01.01.2020" }, null, now), "Joined");
    assert.equal(resolveEventStatusLabel({}, null, now), "Completed");
  });

  it("shows every event on the own profile but only completed ones to other viewers", () => {
    const adapted = formatEventHistory(
      [
        { id: 1, title: "Done", date: "25.10.2026" },
        { id: 2, title: "Soon", date: "20.12.2026" },
      ],
      { now },
    );
    assert.deepEqual(adapted.map((event) => event.statusLabel), ["Joined", "Completed"]);
    assert.equal(filterEventsForViewer(adapted, { isOwnProfile: true }).length, 2);
    assert.deepEqual(
      filterEventsForViewer(adapted, { isOwnProfile: false }).map((event) => event.title),
      ["Done"],
    );
    assert.deepEqual(filterEventsForViewer(null), []);
  });
});

describe("parseHistoryEventDate", () => {
  it("parses DD.MM.YYYY, ISO YYYY-MM-DD, and human-readable month dates accurately", () => {
    const dotted = parseHistoryEventDate("25.10.2026");
    assert.ok(dotted instanceof Date);
    assert.equal(dotted.getFullYear(), 2026);
    assert.equal(dotted.getMonth(), 9);
    assert.equal(dotted.getDate(), 25);

    const dottedWithTime = parseHistoryEventDate("9.6.2026 · 18:30");
    assert.ok(dottedWithTime instanceof Date);
    assert.equal(dottedWithTime.getFullYear(), 2026);
    assert.equal(dottedWithTime.getMonth(), 5);
    assert.equal(dottedWithTime.getDate(), 9);

    const iso = parseHistoryEventDate("2026-09-16");
    assert.ok(iso instanceof Date);
    assert.equal(iso.getFullYear(), 2026);
    assert.equal(iso.getMonth(), 8);
    assert.equal(iso.getDate(), 16);

    const isoTimestamp = parseHistoryEventDate("2026-10-10T17:00:00Z");
    assert.ok(isoTimestamp instanceof Date);
    assert.equal(isoTimestamp.getFullYear(), 2026);
    assert.equal(isoTimestamp.getMonth(), 9);
    assert.equal(isoTimestamp.getDate(), 10);

    const shortHuman = parseHistoryEventDate("Oct 25, 2026");
    assert.ok(shortHuman instanceof Date);
    assert.equal(shortHuman.getFullYear(), 2026);
    assert.equal(shortHuman.getMonth(), 9);
    assert.equal(shortHuman.getDate(), 25);

    const longHuman = parseHistoryEventDate("October 5, 2026");
    assert.ok(longHuman instanceof Date);
    assert.equal(longHuman.getFullYear(), 2026);
    assert.equal(longHuman.getMonth(), 9);
    assert.equal(longHuman.getDate(), 5);
  });

  it("returns null for invalid calendar dates or empty inputs", () => {
    assert.equal(parseHistoryEventDate("31.02.2026"), null);
    assert.equal(parseHistoryEventDate("2026-02-30"), null);
    assert.equal(parseHistoryEventDate("not a date"), null);
    assert.equal(parseHistoryEventDate(""), null);
    assert.equal(parseHistoryEventDate(null), null);
  });
});

describe("adaptHistoryEvent", () => {
  it("adapts a real API event created by the user with DD.MM.YYYY date and image", () => {
    const adapted = adaptHistoryEvent(
      {
        id: 42,
        title: "Evening Walk Center",
        date: "25.10.2026",
        image: "/events/evening-walk.png",
        createdByUser: true,
        host: "Jane",
      },
      { memberUsername: "Jane", now: new Date(2027, 0, 1) },
    );

    assert.deepEqual(adapted, {
      id: 42,
      title: "Evening Walk Center",
      photo: "/events/evening-walk.png",
      roleLabel: "Created",
      statusLabel: "Completed",
      hostLabel: "Created by Jane",
      formattedDate: "Oct 25, 2026",
      formattedLongDate: "October 25, 2026",
      dayNumber: "25",
      monthShort: "OCT",
    });
  });

  it("adapts a joined event with ISO date, photo field, and single-digit zero-padded day", () => {
    const adapted = adaptHistoryEvent(
      {
        id: "ev-9",
        title: "Let's play Minecraft",
        date: "2026-06-09",
        photo: "https://cdn.example.com/sunflowers.jpg",
        role: "Joined",
        host: "Michal",
      },
      { memberUsername: "Jane", now: new Date(2027, 0, 1) },
    );

    assert.deepEqual(adapted, {
      id: "ev-9",
      title: "Let's play Minecraft",
      photo: "https://cdn.example.com/sunflowers.jpg",
      roleLabel: "Joined",
      statusLabel: "Completed",
      hostLabel: "Joined",
      formattedDate: "Jun 9, 2026",
      formattedLongDate: "June 9, 2026",
      dayNumber: "09",
      monthShort: "JUN",
    });
  });

  it("infers Created when createdByUser is omitted but host matches memberUsername", () => {
    const adapted = adaptHistoryEvent(
      {
        id: 101,
        title: "Coffee & conversations",
        date: "2026-10-10",
        host: "alexmorgan",
      },
      { memberUsername: "AlexMorgan" },
    );

    assert.equal(adapted.roleLabel, "Created");
    assert.equal(adapted.hostLabel, "Created by alexmorgan");
    assert.equal(adapted.photo, null);
  });

  it("handles missing or unparseable dates and blank photos safely", () => {
    const adapted = adaptHistoryEvent(
      {
        id: "ev-empty",
        title: "  Pop-up Sketching  ",
        date: "",
        photo: "   ",
        role: "created",
      },
      { memberUsername: "Jane Cooper" },
    );

    assert.deepEqual(adapted, {
      id: "ev-empty",
      title: "Pop-up Sketching",
      photo: null,
      roleLabel: "Created",
      statusLabel: "Completed",
      hostLabel: "Created by Jane Cooper",
      formattedDate: "",
      formattedLongDate: "",
      dayNumber: "",
      monthShort: "",
    });
  });
});

describe("formatEventHistory", () => {
  it("sorts mixed API and mock events newest first, keeps undated items last, and skips invalid entries", () => {
    const events = [
      { id: "jun", title: "Let's play Minecraft", date: "09.06.2026" },
      null,
      { id: "undated", title: "Mystery Meetup", date: "" },
      { id: "oct-25-a", title: "Evening Walk Center", date: "2026-10-25", createdByUser: true },
      { id: "sep", title: "Visit art museum", date: "Sep 16, 2026" },
      { id: "oct-10", title: "Coffee & conversations", date: "10.10.2026" },
      { id: "oct-25-b", title: "Sunset Acoustic Jam", date: "25.10.2026" },
    ];

    const result = formatEventHistory(events, { memberUsername: "Jane" });

    assert.deepEqual(
      result.map((item) => item.id),
      ["oct-25-a", "oct-25-b", "oct-10", "sep", "jun", "undated"],
    );
    assert.equal(result[0].hostLabel, "Created by Jane");
    assert.equal(result[4].dayNumber, "09");
    assert.equal(result[4].monthShort, "JUN");
  });

  it("returns an empty array for nullish or non-array input", () => {
    assert.deepEqual(formatEventHistory(null), []);
    assert.deepEqual(formatEventHistory(undefined), []);
    assert.deepEqual(formatEventHistory([]), []);
  });

  it("resolves Created vs Joined roles cleanly for pre-seeded mock profiles", () => {
    const floyd = resolveMemberProfile("Floyd Miles", null);
    const formatted = formatEventHistory(floyd.eventHistory, {
      memberUsername: floyd.username,
    });
    assert.deepEqual(
      formatted.map((event) => ({ title: event.title, roleLabel: event.roleLabel })),
      [
        { title: "Evening Walk Center", roleLabel: "Joined" },
        { title: "Coffee & conversations", roleLabel: "Created" },
      ],
    );
  });
});

describe("getEventHistoryModalTitle", () => {
  it("uses Your event history on own Profile and <Username>'s event history on another member's Profile", () => {
    assert.equal(
      getEventHistoryModalTitle({ isOwnProfile: true, username: "Jane" }),
      "Your event history.",
    );
    assert.equal(
      getEventHistoryModalTitle({ isOwnProfile: false, username: "Jane" }),
      "Jane's event history.",
    );
    assert.equal(
      getEventHistoryModalTitle({ isOwnProfile: false, username: "  alexmorgan  " }),
      "alexmorgan's event history.",
    );
    assert.equal(
      getEventHistoryModalTitle({ isOwnProfile: false, username: "" }),
      "Event history.",
    );
  });
});
