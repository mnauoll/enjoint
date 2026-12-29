import { useRef, useState } from "react";
import {
  CalendarDays,
  Check,
  Clock3,
  ImagePlus,
  MapPin,
  MessageCircle,
  Pencil,
  Plus,
  Star,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import AppHeader from "../components/AppHeader";
import ExploreMap from "../components/ExploreMap";
import EventDateTimeFields from "../components/events/EventDateTimeFields";
import {
  EventAudienceBadge,
  EventCategoryBadge,
  LgbtFriendlyHelpIcon,
} from "../components/events/EventAudienceBadge";
import EventTypeSelect from "../components/events/EventTypeSelect";
import ImageCropDialog from "../components/events/ImageCropDialog";
import { StylishTextarea } from "../components/ui/StylishScroll";
import { POZNAN_CENTER } from "../data/demoEvents";
import { EVENT_TYPES } from "../data/eventTypes";
import {
  EVENT_COMMENTS_MAX_LENGTH,
  EVENT_DESCRIPTION_MAX_LENGTH,
  getEventAudienceLabel,
  getEventCapacity,
  getEventCategoryLabel,
  getEventLocation,
  getEventParticipantCount,
  getEventSchedule,
  getEventTextLengthError,
  getNextExclusiveAudience,
} from "../components/events/eventUtils";
import EventParticipantsList from "../components/events/EventParticipantsList";

const TABS = [
  { id: "joined", label: "Joined" },
  { id: "created", label: "Created" },
  { id: "history", label: "History" },
];

function EventSummary({ event, isDark, history = false }) {
  const mutedText = isDark ? "text-[#aeb5c0]" : "text-gray-500";
  const participants = getEventParticipantCount(event);

  return (
    <div className={`min-w-0 flex-1 rounded-xl p-3 sm:p-4 ${isDark ? "bg-[#1b222c]" : "bg-gray-100"}`}>
      <div className="flex flex-wrap items-center gap-1.5">
        <EventCategoryBadge event={event} isDark={isDark} />
        <EventAudienceBadge event={event} isDark={isDark} />
      </div>
      <h3 className="mt-2 text-sm font-bold break-words [overflow-wrap:anywhere] sm:text-base">
        {event.title}
      </h3>
      <div className={`mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] sm:text-xs ${mutedText}`}>
        <span className="flex items-center gap-1">
          <CalendarDays size={12} />
          {getEventSchedule(event)}
        </span>
        {event.duration && (
          <span className="flex items-center gap-1">
            <Clock3 size={12} />
            {event.duration}
          </span>
        )}
      </div>
      <p className={`mt-2 flex items-center gap-1 text-[10px] sm:text-xs ${mutedText}`}>
        <MapPin size={12} />
        {getEventLocation(event)}
      </p>
      <p className={`mt-2 text-[10px] sm:text-xs ${mutedText}`}>
        {participants} {history ? "attendees" : ` / ${getEventCapacity(event)} people`}
        {` · ${getEventAudienceLabel(event)}`}
        {" · Hosted by "}
        {event.host || (event.createdByUser ? "You" : "Event host")}
      </p>
    </div>
  );
}

function Dialog({ title, children, isDark, onClose, labelledBy, variant = "default" }) {
  const isEdit = variant === "edit";
  return (
    <div
      aria-labelledby={labelledBy}
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="dialog"
    >
      <section
        className={`max-h-[90vh] w-full ${isEdit ? "max-w-2xl" : "max-w-lg"} overflow-y-auto rounded-2xl border p-5 shadow-2xl ${isEdit
          ? isDark
            ? "border-[#68465a] bg-[#2b2029] text-white"
            : "border-[#f0c6d8] bg-[#fff4f8] text-[#262626]"
          : isDark
            ? "border-[#29313b] bg-[#11161d] text-white"
            : "border-gray-200 bg-white text-[#262626]"
          }`}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold" id={labelledBy}>{title}</h2>
          <button
            aria-label="Close dialog"
            className="rounded-full p-1.5 opacity-70 transition hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
            onClick={onClose}
            type="button"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

function EventEditDialog({ event, error, isDark, isSaving, onClose, onSave }) {
  const [values, setValues] = useState({
    title: event.title || "",
    description: event.description || "",
    date: event.date || "",
    time: event.time || "",
    address: event.address || "",
    category: getEventCategoryLabel(event),
    people: event.people || String(event.maxParticipants || ""),
    womenOnly: Boolean(event.womenOnly),
    lgbtFriendly: !event.womenOnly && Boolean(event.lgbtFriendly),
    comments: event.comments || "",
    lat: event.lat ?? POZNAN_CENTER[0],
    lng: event.lng ?? POZNAN_CENTER[1],
  });
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [photo, setPhoto] = useState(event.image || null);
  const [photoChanged, setPhotoChanged] = useState(false);
  const [cropSource, setCropSource] = useState(null);
  const [photoError, setPhotoError] = useState("");
  const fileInputRef = useRef(null);
  const [isResolvingAddress, setIsResolvingAddress] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [validationError, setValidationError] = useState("");
  const inputClass = `w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-[#ff7fc0] ${isDark ? "border-[#69495c] bg-[#382a35] text-white" : "border-[#efd3df] bg-white/80 text-[#262626]"
    }`;

  const update = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setValidationError("");
  };
  const descriptionLength = values.description.length;
  const isDescriptionOverLimit = descriptionLength > EVENT_DESCRIPTION_MAX_LENGTH;
  const isDescriptionNearLimit =
    !isDescriptionOverLimit && descriptionLength >= EVENT_DESCRIPTION_MAX_LENGTH * 0.9;
  const commentsLength = values.comments.length;
  const isCommentsOverLimit = commentsLength > EVENT_COMMENTS_MAX_LENGTH;
  const isCommentsNearLimit =
    !isCommentsOverLimit && commentsLength >= EVENT_COMMENTS_MAX_LENGTH * 0.9;
  const liveLengthError = getEventTextLengthError(values);
  const displayedError = validationError || liveLengthError || (error ? `Could not save event: ${error}` : "");
  const toggleAudience = (field) =>
    setValues((current) => ({
      ...current,
      ...getNextExclusiveAudience(current, field),
    }));
  const handlePhotoFile = (file) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      setPhotoError("Choose a JPEG, PNG, WebP, or GIF image.");
      return;
    }
    setPhotoError("");
    const reader = new FileReader();
    reader.onload = () => setCropSource(reader.result);
    reader.onerror = () => setPhotoError("The selected image could not be read.");
    reader.readAsDataURL(file);
  };
  const handleLocationSelect = async ({ lat, lng }) => {
    setValues((current) => ({
      ...current,
      lat,
      lng,
      address: `Selected location (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
    }));
    setShowMapPicker(false);
    setIsResolvingAddress(true);
    setLocationError("");

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1&accept-language=en`,
      );
      if (!response.ok) throw new Error(`Address lookup failed with status ${response.status}`);
      const result = await response.json();
      const address = result.address || {};
      const street = [
        address.road || address.pedestrian || address.footway,
        address.house_number,
      ].filter(Boolean).join(" ");
      const city = address.city || address.town || address.village || address.municipality || address.suburb;
      const formattedAddress = [street, city].filter(Boolean).join(", ") || result.display_name;
      if (!formattedAddress) throw new Error("No address found for selected map point");
      update("address", formattedAddress);
    } catch (error) {
      console.error("Unable to resolve selected event location:", error);
      setLocationError("Location was selected, but its address could not be found. You can enter it below.");
    } finally {
      setIsResolvingAddress(false);
    }
  };

  return (
    <>
      <Dialog isDark={isDark} labelledBy="edit-event-title" onClose={onClose} title="Edit your event" variant="edit">
        <form
          className="grid gap-3 sm:grid-cols-2"
          onSubmit={(submitEvent) => {
            submitEvent.preventDefault();
            const lengthError = getEventTextLengthError(values);
            if (lengthError) {
              setValidationError(lengthError);
              return;
            }
            onSave({
              ...event,
              ...values,
              category: values.category,
              maxParticipants: Number.parseInt(values.people, 10) || event.maxParticipants,
              ...(photoChanged ? { photo, image: photo, photoChanged: true } : {}),
            });
          }}
        >
          {displayedError && (
            <p className="text-xs text-red-500 sm:col-span-2" role="alert">
              {displayedError}
            </p>
          )}
          <div className="grid gap-2 sm:col-span-2">
            <span className="text-xs font-medium">Event photo</span>
            <div className="flex flex-wrap items-center gap-3">
              {photo ? (
                <img alt="Event" className="h-20 w-36 rounded-xl object-cover" src={photo} />
              ) : (
                <div className="flex h-20 w-36 items-center justify-center rounded-xl border border-dashed border-current/25 text-[10px] opacity-60">
                  No photo
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <button
                  className="flex h-9 items-center gap-1.5 rounded-full border border-[#ec8ab5]/60 px-3 text-[11px] font-semibold text-[#ad316b] transition hover:bg-[#ff7fc0]/15 dark:text-[#ffabd0]"
                  onClick={() => fileInputRef.current?.click()}
                  type="button"
                >
                  <ImagePlus size={14} /> {photo ? "Change photo" : "Add photo"}
                </button>
                {photo && (
                  <>
                    <button
                      className="h-9 rounded-full border border-current/15 px-3 text-[11px] font-semibold"
                      onClick={() => setCropSource(photo)}
                      type="button"
                    >
                      Adjust crop
                    </button>
                    <button
                      className="h-9 rounded-full border border-current/15 px-3 text-[11px] font-semibold"
                      onClick={() => { setPhoto(null); setPhotoChanged(true); }}
                      type="button"
                    >
                      Remove
                    </button>
                  </>
                )}
              </div>
              <input
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(changeEvent) => {
                  handlePhotoFile(changeEvent.target.files?.[0]);
                  changeEvent.target.value = "";
                }}
                ref={fileInputRef}
                type="file"
              />
            </div>
            {photoError && <span className="text-[10px] text-red-500">{photoError}</span>}
          </div>
          <label className="grid gap-1 text-xs font-medium">
            Event name
            <input
              className={inputClass}
              onChange={(changeEvent) => update("title", changeEvent.target.value)}
              required
              value={values.title}
            />
          </label>
          <div className="sm:col-span-2">
            <EventDateTimeFields
              date={values.date}
              isDark={isDark}
              onChange={update}
              time={values.time}
            />
          </div>
          <div className="grid gap-2 sm:col-span-2 sm:grid-cols-2">
            <div className="grid content-start gap-1 text-xs font-medium">
              <span>Meeting location</span>
              <div className={`flex min-h-11 items-center gap-2 rounded-xl border p-2 ${isDark ? "border-[#69495c] bg-[#382a35]" : "border-[#efd3df] bg-white/80"
                }`}>
                <span className="min-w-0 flex-1 truncate px-1 text-xs font-normal">
                  {isResolvingAddress ? "Finding address…" : values.address || "Choose a location on the map"}
                </span>
                <button
                  className="h-9 shrink-0 rounded-full border border-[#ec8ab5]/60 px-3 text-[10px] font-semibold text-[#ad316b] transition hover:bg-[#ff7fc0]/15 dark:text-[#ffabd0]"
                  onClick={() => setShowMapPicker(true)}
                  type="button"
                >
                  Pick on map
                </button>
              </div>
              {locationError && <span className="text-[10px] text-red-500">{locationError}</span>}
            </div>
            <label className="grid gap-1 text-xs font-medium">
              Event category
              <EventTypeSelect
                id={`edit-event-type-${event.id}`}
                isDark={isDark}
                onChange={(value) => update("category", value)}
                options={EVENT_TYPES}
                value={values.category}
              />
            </label>
          </div>
          {[
            ["people", "Maximum people"],
          ].map(([field, label]) => (
            <label className="grid gap-1 text-xs font-medium" key={field}>
              {label}
              <input
                className={inputClass}
                onChange={(changeEvent) => update(field, changeEvent.target.value)}
                min={field === "people" ? "1" : undefined}
                type={field === "people" ? "number" : "text"}
                value={values[field]}
              />
            </label>
          ))}
          <div className="grid gap-2 sm:col-span-2 sm:grid-cols-2">
            <div className={`flex h-11 items-center justify-between rounded-xl border px-3 text-xs font-medium ${isDark ? "border-[#69495c] bg-[#382a35]" : "border-[#efd3df] bg-white/80"
              }`}>
              <span>Women only</span>
              <button
                aria-checked={values.womenOnly}
                aria-label="Women only"
                className={`relative h-5 w-10 shrink-0 cursor-pointer rounded-full transition ${values.womenOnly ? "bg-[#ff65ac]" : "bg-gray-300 dark:bg-[#343c47]"
                  }`}
                onClick={() => toggleAudience("womenOnly")}
                role="switch"
                type="button"
              >
                <span className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-all ${values.womenOnly ? "left-[22px]" : "left-0.5"
                  }`} />
              </button>
            </div>
            <div className={`flex h-11 items-center justify-between rounded-xl border px-3 text-xs font-medium ${isDark ? "border-[#69495c] bg-[#382a35]" : "border-[#efd3df] bg-white/80"
              }`}>
              <span className="inline-flex items-center gap-1.5">
                <span>LGBT-friendly</span>
                <LgbtFriendlyHelpIcon isDark={isDark} size={14} />
              </span>
              <button
                aria-checked={values.lgbtFriendly}
                aria-label="LGBT-friendly"
                className={`relative h-5 w-10 shrink-0 cursor-pointer rounded-full transition ${values.lgbtFriendly ? "bg-[#a855f7]" : "bg-gray-300 dark:bg-[#343c47]"
                  }`}
                onClick={() => toggleAudience("lgbtFriendly")}
                role="switch"
                type="button"
              >
                <span className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-all ${values.lgbtFriendly ? "left-[22px]" : "left-0.5"
                  }`} />
              </button>
            </div>
          </div>
          <label className="grid gap-1 text-xs font-medium sm:col-span-2">
            <span className="flex items-center justify-between gap-2">
              <span>Description</span>
              <span
                className={`tabular-nums text-[11px] ${isDescriptionOverLimit
                    ? "font-semibold text-red-600 dark:text-red-300"
                    : isDescriptionNearLimit
                      ? "text-amber-600 dark:text-amber-300"
                      : "font-normal opacity-65"
                  }`}
              >
                {descriptionLength} / {EVENT_DESCRIPTION_MAX_LENGTH}
              </span>
            </span>
            <StylishTextarea
              aria-invalid={isDescriptionOverLimit}
              autoGrow
              className={`${inputClass} block min-h-20 resize-none ${isDescriptionOverLimit ? "!border-red-500 dark:!border-red-400" : ""
                }`}
              onChange={(changeEvent) => update("description", changeEvent.target.value)}
              style={{ maxHeight: "clamp(160px, 34dvh, 360px)" }}
              value={values.description}
            />
          </label>
          <label className="grid gap-1 text-xs font-medium sm:col-span-2">
            <span className="flex items-center justify-between gap-2">
              <span>Additional comments</span>
              <span
                className={`tabular-nums text-[11px] ${isCommentsOverLimit
                    ? "font-semibold text-red-600 dark:text-red-300"
                    : isCommentsNearLimit
                      ? "text-amber-600 dark:text-amber-300"
                      : "font-normal opacity-65"
                  }`}
              >
                {commentsLength} / {EVENT_COMMENTS_MAX_LENGTH}
              </span>
            </span>
            <StylishTextarea
              aria-invalid={isCommentsOverLimit}
              autoGrow
              className={`${inputClass} block min-h-16 resize-none ${isCommentsOverLimit ? "!border-red-500 dark:!border-red-400" : ""
                }`}
              onChange={(changeEvent) => update("comments", changeEvent.target.value)}
              style={{ maxHeight: "clamp(140px, 28dvh, 300px)" }}
              value={values.comments}
            />
          </label>
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <button className="h-10 rounded-full border border-current/15 px-5 text-xs font-semibold" disabled={isSaving} onClick={onClose} type="button">
              Cancel
            </button>
            <button className="h-10 rounded-full bg-gradient-to-r from-[#ff7fc0] to-[#ff813e] px-5 text-xs font-bold text-[#171219] disabled:cursor-not-allowed disabled:opacity-60" disabled={isSaving} type="submit">
              {isSaving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </Dialog>
      {cropSource && (
        <ImageCropDialog
          isDark={isDark}
          onCancel={() => setCropSource(null)}
          onConfirm={(dataUrl) => {
            setPhoto(dataUrl);
            setPhotoChanged(true);
            setCropSource(null);
          }}
          src={cropSource}
        />
      )}
      {showMapPicker && (
        <Dialog
          isDark={isDark}
          labelledBy="edit-event-location-title"
          onClose={() => setShowMapPicker(false)}
          title="Pick event location"
        >
          <div className="h-[min(55vh,420px)] min-h-64 overflow-hidden rounded-xl border border-[#ec8ab5]/30">
            <ExploreMap
              center={[values.lat, values.lng]}
              events={[]}
              isDark={isDark}
              onLocationSelect={handleLocationSelect}
              selectedLocation={[values.lat, values.lng]}
              selectionMode
            />
          </div>
          <p className="mt-3 text-xs text-gray-500 dark:text-white/60">Click the map to set the event location.</p>
        </Dialog>
      )}
    </>
  );
}

function ConfirmDialog({ event, isDark, action, error, isActing, onClose, onConfirm }) {
  const isDelete = action === "delete";
  const title = isDelete ? "Delete event?" : "Leave this event?";

  return (
    <Dialog isDark={isDark} labelledBy="confirm-event-title" onClose={onClose} title={title}>
      <p className={`text-sm ${isDark ? "text-white/65" : "text-gray-600"}`}>
        {isDelete
          ? `${event.title} will be removed from the map and My Events. This action cannot be undone.`
          : `You will no longer be on the participant list for ${event.title}.`}
      </p>
      {error && <p className="mt-3 text-xs text-red-500" role="alert">{error}</p>}
      <div className="mt-5 flex justify-end gap-2">
        <button className="h-10 rounded-full border border-current/15 px-5 text-xs font-semibold" disabled={isActing} onClick={onClose} type="button">
          Cancel
        </button>
        <button
          className={`h-10 rounded-full px-5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-60 ${isDelete ? "bg-[#c92d4b]" : "bg-[#303843]"}`}
          disabled={isActing}
          onClick={onConfirm}
          type="button"
        >
          {isActing ? "Working..." : isDelete ? "Delete event" : "Leave event"}
        </button>
      </div>
    </Dialog>
  );
}

function EventDetailsDialog({ accessToken, event, isDark, onClose, onOpenProfile }) {
  const mutedText = isDark ? "text-[#aeb5c0]" : "text-gray-500";
  return (
    <Dialog isDark={isDark} labelledBy="event-details-title" onClose={onClose} title="Event details">
      <EventSummary event={event} isDark={isDark} />
      {event.description && (
        <p className={`mt-4 text-sm leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere] ${mutedText}`}>
          {event.description}
        </p>
      )}
      {event.comments && (
        <p className={`mt-4 border-t border-current/10 pt-4 text-sm whitespace-pre-line break-words [overflow-wrap:anywhere] ${mutedText}`}>
          <span className="font-semibold text-current">Additional comments: </span>
          {event.comments}
        </p>
      )}
      <EventParticipantsList
        accessToken={accessToken}
        eventId={event.id}
        host={event.host}
        isDark={isDark}
        onOpenProfile={onOpenProfile}
        participantCount={getEventParticipantCount(event)}
      />
    </Dialog>
  );
}

function EventCard({ event, isDark, kind, onAction, onOpenProfile }) {
  const [showRatings, setShowRatings] = useState(false);
  const [ratings, setRatings] = useState({});
  const people = (event.participants || [event.host || "Event host"]).map(
    (person, index) =>
      typeof person === "string"
        ? {
          id: `${person}-${index}`,
          username: person,
          name: person,
          photo: null,
          isPlaceholder: person === "Event host",
        }
        : {
          id: person.friendId || person.id || `${person.username || "participant"}-${index}`,
          friendId: person.friendId || null,
          username: person.username || "Event participant",
          name: person.username || "Event participant",
          photo: person.photo || null,
          isPlaceholder: !person.username || person.username === "Event host",
        },
  );
  const mutedText = isDark ? "text-[#aeb5c0]" : "text-gray-500";
  const cardClass = `rounded-2xl border p-3.5 sm:p-4 ${isDark ? "border-[#29313b] bg-[#11161d]" : "border-gray-200 bg-white"}`;
  const buttonClass = "flex h-10 items-center justify-center gap-1.5 rounded-full border border-current/15 px-4 text-[11px] font-semibold transition hover:border-[#ff7fc0] sm:px-5";
  const primaryButtonClass = "flex h-10 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#ff7fc0] to-[#ff813e] px-4 text-[11px] font-bold text-[#171219] transition hover:brightness-105 sm:px-5";

  return (
    <article className={cardClass}>
      <div className="flex flex-col gap-3 sm:flex-row">
        {event.image && (
          <img alt="" className="h-36 w-full rounded-xl object-cover sm:h-auto sm:w-56" src={event.image} />
        )}
        <EventSummary event={event} isDark={isDark} history={kind === "history"} />
      </div>
      <p className={`mt-3 flex items-center gap-1.5 text-[11px] ${kind === "history" ? "text-emerald-500" : "text-emerald-500"}`}>
        <Check size={13} />
        {kind === "history" ? "Completed · You attended" : kind === "joined" ? "You're going · Your place is confirmed" : "Created by you · Upcoming event"}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {kind === "joined" && (
          <>
            <button className={buttonClass} onClick={() => onAction("details", event)} type="button">View details</button>
            <button className={primaryButtonClass} onClick={() => onAction("chat", event)} type="button">
              <MessageCircle size={14} /> Open chat
            </button>
            <button className={buttonClass} onClick={() => onAction("leave", event)} type="button">Leave event</button>
          </>
        )}
        {kind === "created" && (
          <>
            <button className={buttonClass} onClick={() => onAction("details", event)} type="button">View details</button>
            <button className={primaryButtonClass} onClick={() => onAction("edit", event)} type="button">
              <Pencil size={14} /> Edit event
            </button>
            <button className={buttonClass} onClick={() => onAction("chat", event)} type="button">
              <MessageCircle size={14} /> Open chat
            </button>
            <button className={buttonClass} onClick={() => onAction("invite", event)} type="button">
              <UserPlus size={14} /> Invite friends
            </button>
            <button className={buttonClass} onClick={() => onAction("delete", event)} type="button">
              <Trash2 size={14} /> Delete event
            </button>
          </>
        )}
        {kind === "history" && (
          <>
            <button className={buttonClass} onClick={() => onAction("details", event)} type="button">View event</button>
            <button className={primaryButtonClass} onClick={() => setShowRatings((current) => !current)} type="button">
              <Star size={14} /> {showRatings ? "Hide ratings" : "Rate participants"}
            </button>
          </>
        )}
      </div>
      {kind === "history" && showRatings && (
        <section className={`mt-4 border-t border-current/10 pt-4 ${mutedText}`}>
          <h3 className="text-sm font-bold text-current">People you met</h3>
          <p className="mt-1 text-xs">Rate participants from this completed event.</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {people.map((person) => (
              <div className={`rounded-xl p-3 ${isDark ? "bg-[#1b222c]" : "bg-gray-100"}`} key={person.id}>
                {onOpenProfile && !person.isPlaceholder ? (
                  <button
                    aria-label={`Open ${person.name}'s profile`}
                    className="group flex w-full cursor-pointer flex-col items-start text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff7fc0]"
                    onClick={() => onOpenProfile(person)}
                    type="button"
                  >
                    <div className="flex size-8 items-center justify-center overflow-hidden rounded-full bg-[#3a2938] text-[10px] font-bold text-[#ff9acb]">
                      {person.photo ? (
                        <img alt="" className="size-full object-cover" src={person.photo} />
                      ) : (
                        person.name.split(" ").map((part) => part[0]).join("").slice(0, 2)
                      )}
                    </div>
                    <p className="mt-2 text-xs font-semibold text-current transition-colors group-hover:text-[#ad316b] dark:group-hover:text-[#ff9acb]">
                      {person.name}
                    </p>
                  </button>
                ) : (
                  <>
                    <div className="flex size-8 items-center justify-center rounded-full bg-[#3a2938] text-[10px] font-bold text-[#ff9acb]">
                      {person.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}
                    </div>
                    <p className="mt-2 text-xs font-semibold text-current">{person.name}</p>
                  </>
                )}
                <p className="mt-1 text-[10px]">Shared completed event · {ratings[person.id] ? `Rated ${ratings[person.id]}/5` : "Not rated yet"}</p>
                <div aria-label={`Rate ${person.name}`} className="mt-2 flex gap-1" role="group">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      aria-label={`${rating} stars`}
                      aria-pressed={ratings[person.id] === rating}
                      className={ratings[person.id] >= rating ? "text-amber-400" : "text-current/35"}
                      key={rating}
                      onClick={() => setRatings((current) => ({ ...current, [person.id]: rating }))}
                      type="button"
                    >
                      <Star fill={ratings[person.id] >= rating ? "currentColor" : "none"} size={15} />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

export default function MyEventsPage({
  accessToken,
  eventGroups = { joined: [], created: [], history: [] },
  eventsError = "",
  eventsLoading = false,
  onRetryEvents,
  isDark,
  setIsDark,
  onTabChange,
  onCreateEvent,
  onUpdateEvent,
  onDeleteEvent,
  onLeaveEvent,
  onOpenChat,
  onOpenProfile,
  user,
}) {
  const [activeSection, setActiveSection] = useState("joined");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [isActing, setIsActing] = useState(false);

  const currentEvents = eventGroups[activeSection];
  const heading = activeSection === "created"
    ? `Created by you · ${currentEvents.length} ${currentEvents.length === 1 ? "upcoming event" : "upcoming events"}`
    : activeSection === "history"
      ? "Past events"
      : `Upcoming · ${currentEvents.length} ${currentEvents.length === 1 ? "event" : "events"}`;

  const handleAction = (action, event) => {
    setNotice("");
    setActionError("");
    if (action === "details") setSelectedEvent(event);
    else if (action === "edit" || action === "delete" || action === "leave") setDialog({ action, event });
    else if (action === "chat") onOpenChat(event);
    else if (action === "invite") onTabChange("Friends");
  };

  const handleConfirm = async () => {
    setIsActing(true);
    setActionError("");
    try {
      if (dialog.action === "delete") {
        await onDeleteEvent(dialog.event.id);
        setNotice(`“${dialog.event.title}” was deleted.`);
      } else {
        await onLeaveEvent(dialog.event.id);
        setNotice(`You left “${dialog.event.title}”.`);
      }
      setDialog(null);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "The event action failed.",
      );
    } finally {
      setIsActing(false);
    }
  };

  const handleSave = async (updatedEvent) => {
    setIsActing(true);
    setActionError("");
    try {
      await onUpdateEvent(updatedEvent);
      setNotice(`“${updatedEvent.title}” was updated.`);
      setDialog(null);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Could not update this event.",
      );
    } finally {
      setIsActing(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f7f8fa] font-rubik text-[#262626] transition-colors dark:bg-[#0b0f14] dark:text-white">
      <AppHeader
        activeTab="My Events"
        user={user}
        fixed
        isDark={isDark}
        onTabChange={onTabChange}
        onToggleTheme={() => setIsDark((current) => !current)}
      />
      <div className="mx-auto flex min-h-screen w-full max-w-[1180px] flex-col gap-4 px-5 pb-10 pt-[98px] max-[640px]:pt-[148px] max-[560px]:px-3">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">My Events</h1>
            <p className={`mt-1 text-xs ${isDark ? "text-[#aeb5c0]" : "text-gray-500"}`}>
              {activeSection === "created"
                ? "Manage the events you host and keep everyone in the loop."
                : activeSection === "history"
                  ? "Good company, remembered. Your completed events live here."
                  : "Your next plans and the people you meet along the way."}
            </p>
          </div>
          <button
            className="flex h-10 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#ff7fc0] to-[#ff813e] px-5 text-xs font-bold text-[#171219] transition hover:brightness-105"
            onClick={onCreateEvent}
            type="button"
          >
            <Plus size={14} /> Create event
          </button>
        </header>

        <div aria-label="My event categories" className="flex flex-wrap gap-2" role="tablist">
          {TABS.map((tab) => (
            <button
              aria-selected={activeSection === tab.id}
              className={`flex h-9 items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition ${activeSection === tab.id
                ? "border-[#e65a9c] bg-[#fce8f2] text-[#ad316b] dark:bg-[#2e2030] dark:text-[#ff87c2]"
                : "border-gray-300 hover:border-[#e65a9c] dark:border-[#343c47]"
                }`}
              key={tab.id}
              onClick={() => setActiveSection(tab.id)}
              role="tab"
              type="button"
            >
              {activeSection === tab.id && <Check size={13} />}
              {tab.label}
            </button>
          ))}
        </div>

        <section aria-label={`${TABS.find((tab) => tab.id === activeSection)?.label} events`} className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold">{heading}</h2>
          {notice && <p aria-live="polite" className="text-xs text-emerald-600 dark:text-emerald-400">{notice}</p>}
          {eventsLoading ? (
            <p aria-live="polite" className="py-8 text-center text-sm text-gray-500 dark:text-[#aeb5c0]" role="status">
              Loading your events...
            </p>
          ) : eventsError ? (
            <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-red-300/30 p-6 text-center text-sm" role="alert">
              <span>Could not load your events: {eventsError}</span>
              <button className="font-semibold text-[#ff65ac] underline" onClick={onRetryEvents} type="button">
                Try again
              </button>
            </div>
          ) : currentEvents.length ? (
            currentEvents.map((event) => (
              <EventCard
                event={event}
                isDark={isDark}
                key={event.id}
                kind={activeSection}
                onAction={handleAction}
                onOpenProfile={onOpenProfile}
              />
            ))
          ) : (
            <div className={`rounded-2xl border p-8 text-center ${isDark ? "border-[#29313b] bg-[#11161d]" : "border-gray-200 bg-white"}`}>
              <Users className="mx-auto text-[#ff65ac]" size={24} />
              <h3 className="mt-3 text-sm font-semibold">
                {activeSection === "created"
                  ? "You haven't created any events yet"
                  : activeSection === "history"
                    ? "No past events yet"
                    : "No joined events yet"}
              </h3>
              <p className={`mt-1 text-xs ${isDark ? "text-[#aeb5c0]" : "text-gray-500"}`}>
                Explore the map to find a plan that sounds good.
              </p>
              <button
                className="mt-4 h-9 rounded-full bg-gradient-to-r from-[#ff7fc0] to-[#ff813e] px-5 text-xs font-bold text-[#171219]"
                onClick={() => onTabChange("Explore Map")}
                type="button"
              >
                Explore events
              </button>
            </div>
          )}
        </section>

        {activeSection === "history" && (
          <p className={`text-[10px] ${isDark ? "text-[#aeb5c0]" : "text-gray-500"}`}>
            Upcoming plans are in Joined and Created. You can rate people after an event you both attended has ended.
          </p>
        )}
      </div>

      {selectedEvent && (
        <EventDetailsDialog
          accessToken={accessToken}
          event={selectedEvent}
          isDark={isDark}
          onClose={() => setSelectedEvent(null)}
          onOpenProfile={(member) => {
            setSelectedEvent(null);
            onOpenProfile?.(member);
          }}
        />
      )}
      {dialog?.action === "edit" && (
        <EventEditDialog
          event={dialog.event}
          error={actionError}
          isDark={isDark}
          isSaving={isActing}
          onClose={() => !isActing && setDialog(null)}
          onSave={handleSave}
        />
      )}
      {(dialog?.action === "delete" || dialog?.action === "leave") && (
        <ConfirmDialog
          action={dialog.action}
          event={dialog.event}
          error={actionError}
          isDark={isDark}
          isActing={isActing}
          onClose={() => !isActing && setDialog(null)}
          onConfirm={handleConfirm}
        />
      )}
    </main>
  );
}
