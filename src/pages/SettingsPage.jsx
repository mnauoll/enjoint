import { useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  LockKeyhole,
  MapPin,
  MapPinOff,
  Shield,
  SlidersHorizontal,
  UserRound,
  UserRoundX,
  X,
} from "lucide-react";
import AppHeader from "../components/AppHeader";
import InterestIcon from "../components/InterestIcon";
import ImageCropDialog from "../components/events/ImageCropDialog";
import BannerChooserModal from "../components/settings/BannerChooserModal";
import CanvasColorPickerModal from "../components/settings/CanvasColorPickerModal";
import ProfileAppearanceCard from "../components/settings/ProfileAppearanceCard";
import ProfilePreviewCard from "../components/settings/ProfilePreviewCard";
import { apiRequest } from "../api";
import {
  INTERESTS,
  MIN_INTERESTS,
  normalizeInterests,
} from "../data/interests";
import {
  getProfileCustomization,
  getProfileUserKey,
  hasAppearanceChanges,
  hasBackendProfileChanges,
  saveFacebookProfile,
  saveProfileCustomization,
  withFacebookProfile,
} from "../data/profileStore";
import { addNotification } from "../notifications";

function getProfileFromUser(user) {
  return {
    username: user?.username || "",
    age: user?.age == null ? "" : String(user.age),
    gender: user?.gender || "",
    description: user?.bio || "",
    interests: Array.isArray(user?.interests)
      ? normalizeInterests(user.interests)
      : [],
    instagram: user?.instagramHandle || "",
    instagramConnected: Boolean(user?.instagramConnected),
    facebook: user?.facebookHandle || "",
    facebookConnected: Boolean(user?.facebookConnected),
    photo: user?.photo || "",
  };
}

function getPreferencesFromUser(user, theme) {
  return {
    pushNotifications: user?.pushEnabled ?? true,
    eventUpdates: user?.eventUpdatesEnabled ?? true,
    city: user?.city || "",
    showLocation: user?.showLocation ?? false,
    locationEnabled: user?.locationEnabled ?? false,
    isManualLocation: user?.isManualLocation ?? false,
    coords: user?.coords || null,
    theme,
  };
}

function SettingsDialog({ title, children, isDark, onClose, labelledBy }) {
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
        className={`w-full max-w-md rounded-2xl border p-5 shadow-2xl ${
          isDark ? "border-[#29313b] bg-[#11161d] text-white" : "border-gray-200 bg-white text-[#262626]"
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold" id={labelledBy}>{title}</h2>
          <button aria-label="Close dialog" className="rounded-full p-1.5 opacity-65 hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10" onClick={onClose} type="button">
            <X size={18} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

function getAppearanceFromUser(user) {
  const customization = getProfileCustomization(user);
  return {
    banner: customization.banner,
    canvasColor: customization.canvasColor,
  };
}

function SettingsPanel({ title, children, isDark, className = "" }) {
  return (
    <section
      className={`rounded-3xl border p-5 sm:p-6 ${
        isDark
          ? "border-[#242333] bg-[#111118]"
          : "border-[#ECEEF2] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]"
      } ${className}`}
    >
      <h2 className="font-rubik text-[18px] font-bold sm:text-[20px]">{title}</h2>
      {children}
    </section>
  );
}

function TextField({ label, value, onChange, isDark, type = "text", hint, ...inputProps }) {
  return (
    <label className="grid min-w-0 gap-1.5 text-[10px] font-medium">
      {label}
      <input
        className={`h-10 w-full rounded-full border px-3 text-xs outline-none transition focus:border-[#ff7fc0] ${
          isDark ? "border-[#303843] bg-[#1b222c] text-white" : "border-gray-200 bg-gray-100 text-[#262626]"
        }`}
        onChange={(event) => onChange(event.target.value)}
        type={type}
        value={value}
        {...inputProps}
      />
      {hint && <span className="text-[9px] font-normal text-gray-500 dark:text-[#9ba3b0]">{hint}</span>}
    </label>
  );
}

function ActionButton({ children, primary = false, danger = false, className = "", type = "button", ...props }) {
  const styles = primary
    ? "border-transparent bg-gradient-to-r from-[#ff7fc0] to-[#ff813e] text-[#171219] hover:brightness-105"
    : danger
      ? "border-[#d04760]/40 text-[#d04760] hover:bg-[#d04760]/10"
      : "border-current/15 hover:border-[#ff7fc0]";
  return (
    <button
      className={`flex h-9 items-center justify-center gap-1.5 rounded-full border px-4 text-[11px] font-semibold transition ${styles} ${className}`}
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <button
      aria-checked={checked}
      aria-label={label}
      className={`relative h-5 w-10 shrink-0 rounded-full transition ${checked ? "bg-[#ff65ac]" : "bg-gray-300 dark:bg-[#343c47]"}`}
      onClick={() => onChange(!checked)}
      role="switch"
      type="button"
    >
      <span className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

export default function SettingsPage({
  accessToken,
  isDark,
  onProfileSaved,
  onSessionEnded,
  onTabChange,
  onUserUpdated,
  setIsDark,
  user,
}) {
  const [activeSection, setActiveSection] = useState("profile");
  const [savedProfile, setSavedProfile] = useState(() =>
    getProfileFromUser(withFacebookProfile(user)),
  );
  const [profile, setProfile] = useState(savedProfile);
  const [savedPreferences, setSavedPreferences] = useState(() =>
    getPreferencesFromUser(user, isDark ? "dark" : "light"),
  );
  const [preferences, setPreferences] = useState(savedPreferences);
  const [profilePhoto, setProfilePhoto] = useState(() =>
    user?.photo || "",
  );
  const [savedAppearance, setSavedAppearance] = useState(() =>
    getAppearanceFromUser(user),
  );
  const [appearance, setAppearance] = useState(savedAppearance);
  const [isBannerChooserOpen, setIsBannerChooserOpen] = useState(false);
  const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);
  const userKey = getProfileUserKey(user);
  const previousUserKeyRef = useRef(userKey);

  useEffect(() => {
    if (previousUserKeyRef.current === userKey) return;
    previousUserKeyRef.current = userKey;
    const nextAppearance = getAppearanceFromUser(userKey);
    setSavedAppearance(nextAppearance);
    setAppearance(nextAppearance);
  }, [userKey]);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingPreferences, setIsSavingPreferences] = useState(false);
  const [isUpdatingLocation, setIsUpdatingLocation] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState("");
  const [email, setEmail] = useState(user?.email || "");
  const [emailDraft, setEmailDraft] = useState(email);
  const [emailCodeRequested, setEmailCodeRequested] = useState(false);
  const [emailVerificationCode, setEmailVerificationCode] = useState("");
  const [isSavingEmail, setIsSavingEmail] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [isSavingAccountAction, setIsSavingAccountAction] = useState(false);
  const [instagramDraft, setInstagramDraft] = useState(profile.instagram);
  const [editingInstagram, setEditingInstagram] = useState(false);
  const [facebookDraft, setFacebookDraft] = useState(profile.facebook);
  const [editingFacebook, setEditingFacebook] = useState(false);

  const friendId = user?.friendId || "";
  const isProfile = activeSection === "profile";
  const isAccount = activeSection === "account";
  const mutedText = isDark ? "text-[#aeb5c0]" : "text-gray-500";
  const inputClass = `h-10 w-full rounded-full border px-3 text-xs outline-none focus:border-[#ff7fc0] ${
    isDark ? "border-[#303843] bg-[#1b222c] text-white" : "border-gray-200 bg-gray-100 text-[#262626]"
  }`;

  const updateProfile = (field, value) => {
    setProfile((current) => ({ ...current, [field]: value }));
    setStatus("");
    setError("");
  };
  const handleStageBanner = (bannerUrl) => {
    setAppearance((current) => ({ ...current, banner: bannerUrl }));
    setError("");
    setStatus("Banner selected. Save changes to apply it to your profile.");
  };
  const handleStageCanvasColor = (canvasColor) => {
    setAppearance((current) => ({ ...current, canvasColor }));
    setError("");
    setStatus(
      "Profile canvas color selected. Save changes to apply it to your profile.",
    );
  };
  const updatePreference = (field, value) => {
    setPreferences((current) => ({ ...current, [field]: value }));
    setStatus("");
    setError("");
  };
  const updateManualCity = (city) => {
    setPreferences((current) => ({
      ...current,
      city,
      locationEnabled: true,
      isManualLocation: true,
      coords: null,
    }));
    setStatus("");
    setError("");
  };

  const handleThemeChange = (theme) => {
    const updatedPreferences = { ...preferences, theme };
    try {
      window.localStorage.setItem("theme", theme);
      setPreferences(updatedPreferences);
      setSavedPreferences((current) => ({ ...current, theme }));
      setIsDark(theme === "dark");
      setStatus(`Switched to ${theme} theme.`);
      setError("");
    } catch (saveError) {
      console.error("Unable to save selected theme:", saveError);
      setError("The theme could not be saved in this browser.");
    }
  };

  const saveProfile = async () => {
    const appearanceChanged = hasAppearanceChanges(appearance, savedAppearance);
    const backendProfileChanged = hasBackendProfileChanges(
      profile,
      savedProfile,
      profilePhoto,
    );

    if (appearanceChanged && !backendProfileChanged) {
      const saveResult = saveProfileCustomization(user, {
        banner: appearance.banner,
        canvasColor: appearance.canvasColor,
      });
      if (!saveResult.ok) {
        setStatus("");
        setError(saveResult.error);
        return;
      }
      const nextAppearance = {
        banner: saveResult.customization.banner,
        canvasColor: saveResult.customization.canvasColor,
      };
      setSavedAppearance(nextAppearance);
      setAppearance(nextAppearance);
      setError("");
      setStatus("Profile appearance saved.");
      addNotification(user, {
        kind: "settings",
        title: "You updated your profile appearance",
        detail: "Profile banner and canvas color",
      });
      return;
    }

    const username = profile.username.trim();
    const age = Number(profile.age);
    const bio = profile.description.trim();
    const interestsChanged =
      profile.interests.length !== savedProfile.interests.length ||
      profile.interests.some(
        (interest, index) => interest !== savedProfile.interests[index],
      );

    if (!username || username.length > 80) {
      setError("Enter a username between 1 and 80 characters.");
      return;
    }
    if (!Number.isInteger(age) || age < 18 || age > 120) {
      setError("You must be at least 18 years old.");
      return;
    }
    if (!bio || bio.length > 1000) {
      setError("Enter a bio between 1 and 1000 characters.");
      return;
    }
    if (interestsChanged && profile.interests.length < MIN_INTERESTS) {
      setError("Select at least four interests before saving.");
      return;
    }

    setIsSavingProfile(true);
    setStatus("");
    setError("");

    try {
      const updatedUser = await apiRequest("/users/me", {
        method: "PATCH",
        token: accessToken,
        body: JSON.stringify({
          username,
          age,
          gender: profile.gender,
          bio,
          interests: profile.interests,
          photo: profilePhoto || null,
          instagramHandle: profile.instagram.trim(),
          instagramConnected: Boolean(
            profile.instagramConnected && profile.instagram.trim(),
          ),
          facebookHandle: profile.facebook.trim(),
          facebookConnected: Boolean(
            profile.facebookConnected && profile.facebook.trim(),
          ),
        }),
      });
      const mergedUser = withFacebookProfile({
        ...updatedUser,
        facebookHandle: profile.facebook.trim(),
        facebookConnected: Boolean(profile.facebook.trim()),
      });
      saveFacebookProfile(mergedUser, mergedUser);
      const profileToSave = getProfileFromUser(mergedUser);
      setSavedProfile(profileToSave);
      setProfile(profileToSave);
      setProfilePhoto(profileToSave.photo);
      onUserUpdated?.(mergedUser);
      onProfileSaved?.(profileToSave);

      const saveResult = saveProfileCustomization(updatedUser, {
        banner: appearance.banner,
        canvasColor: appearance.canvasColor,
      });
      if (!saveResult.ok) {
        setStatus("");
        setError(
          `Profile details were saved, but appearance could not be stored: ${saveResult.error}`,
        );
        return;
      }

      const nextAppearance = {
        banner: saveResult.customization.banner,
        canvasColor: saveResult.customization.canvasColor,
      };
      setSavedAppearance(nextAppearance);
      setAppearance(nextAppearance);
      setStatus("Profile changes saved to your account.");
      addNotification(updatedUser, {
        kind: "settings",
        title: "You updated your profile",
        detail: "Profile and interests",
      });
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const savePreferences = async () => {
    setIsSavingPreferences(true);
    setStatus("");
    setError("");
    try {
      const updatedUser = await apiRequest("/users/me", {
        method: "PATCH",
        token: accessToken,
        body: JSON.stringify({
          pushEnabled: preferences.pushNotifications,
          eventUpdatesEnabled: preferences.eventUpdates,
          city: preferences.city.trim(),
          showLocation: preferences.showLocation,
          locationEnabled: preferences.locationEnabled,
          isManualLocation: preferences.isManualLocation,
          coords: preferences.coords,
        }),
      });
      const saved = getPreferencesFromUser(
        updatedUser,
        preferences.theme || (isDark ? "dark" : "light"),
      );
      setSavedPreferences(saved);
      setPreferences(saved);
      onUserUpdated?.(updatedUser);
      setStatus("Preferences saved to your account.");
      addNotification(updatedUser, {
        kind: "settings",
        title: "You updated your settings",
        detail: "Preferences and privacy",
      });
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSavingPreferences(false);
    }
  };

  const cancelChanges = () => {
    if (isProfile) {
      setProfile(savedProfile);
      setProfilePhoto(savedProfile.photo || "");
      setAppearance(savedAppearance);
    }
    if (!isProfile && !isAccount) {
      setPreferences(savedPreferences);
      setIsDark(savedPreferences.theme === "dark");
    }
    setError("");
    setStatus("Changes discarded.");
  };

  const [photoToCrop, setPhotoToCrop] = useState(null);

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoToCrop(reader.result);
        setError("");
      }
    };
    reader.onerror = () => setError("The selected photo could not be read.");
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(friendId);
      setStatus("Your account ID was copied.");
      setError("");
    } catch (copyError) {
      console.error("Unable to copy account ID:", copyError);
      setError("Could not copy the ID. Please select and copy it manually.");
      setStatus("");
    }
  };

  const handleEmailSave = async (event) => {
    event.preventDefault();
    const normalizedEmail = emailDraft.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }

    if (!emailCodeRequested && normalizedEmail === email.toLowerCase()) {
      setError("Enter a different email address.");
      return;
    }
    if (emailCodeRequested && !/^\d{6}$/.test(emailVerificationCode)) {
      setError("Enter the 6-digit verification code.");
      return;
    }

    setIsSavingEmail(true);
    setStatus("");
    setError("");
    try {
      if (!emailCodeRequested) {
        const result = await apiRequest("/users/me/email-change-requests", {
          method: "POST",
          token: accessToken,
          body: JSON.stringify({ newEmail: normalizedEmail }),
        });
        setEmailCodeRequested(true);
        setStatus(result.message || "If the address can be used, a verification code has been sent.");
        return;
      }

      const updatedUser = await apiRequest(
        "/users/me/email-change-requests/verify",
        {
          method: "POST",
          token: accessToken,
          body: JSON.stringify({ code: emailVerificationCode }),
        },
      );
      setEmail(updatedUser.email);
      onUserUpdated?.(updatedUser);
      addNotification(updatedUser, {
        kind: "settings",
        title: "You updated your email",
        detail: updatedUser.email || "",
      });
      onSessionEnded?.(
        `Email updated to ${updatedUser.email}. Sign in again to continue.`,
      );
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSavingEmail(false);
    }
  };

  const handlePasswordUpdate = async (event) => {
    event.preventDefault();
    if (!currentPassword || newPassword.length < 6 || newPassword !== confirmPassword) {
      setError("Enter your current password, choose at least 6 characters, and make both new passwords match.");
      return;
    }

    setIsSavingPassword(true);
    setStatus("");
    setError("");
    try {
      await apiRequest("/users/me/password", {
        method: "PATCH",
        token: accessToken,
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });
      addNotification(user, {
        kind: "settings",
        title: "You changed your password",
        detail: "Account security",
      });
      onSessionEnded?.("Password changed. Sign in with your new password.");
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSavingPassword(false);
    }
  };

  const hasPreciseLocation = Boolean(
    preferences.locationEnabled &&
      !preferences.isManualLocation &&
      preferences.coords?.lat != null &&
      preferences.coords?.lng != null,
  );

  const persistLocation = async (nextLocation) => {
    setIsUpdatingLocation(true);
    setStatus("");
    setError("");
    try {
      const updatedUser = await apiRequest("/users/me", {
        method: "PATCH",
        token: accessToken,
        body: JSON.stringify(nextLocation),
      });
      const saved = getPreferencesFromUser(
        updatedUser,
        preferences.theme || (isDark ? "dark" : "light"),
      );
      setSavedPreferences(saved);
      setPreferences(saved);
      onUserUpdated?.(updatedUser);
      setStatus(
        saved.locationEnabled && !saved.isManualLocation
          ? "Location allowed and saved to your account."
          : "Location turned off. The map will ask again.",
      );
      addNotification(updatedUser, {
        kind: "settings",
        title: "You updated your location settings",
        detail: saved.locationEnabled && !saved.isManualLocation
          ? "Precise location allowed"
          : "Precise location turned off",
      });
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsUpdatingLocation(false);
    }
  };

  const handleToggleLocation = () => {
    if (isUpdatingLocation) return;

    if (hasPreciseLocation) {
      const city = preferences.city.trim();
      persistLocation({
        locationEnabled: Boolean(city),
        isManualLocation: Boolean(city),
        coords: null,
      });
      return;
    }

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.");
      return;
    }

    setIsUpdatingLocation(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        persistLocation({
          locationEnabled: true,
          isManualLocation: false,
          coords: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          },
        });
      },
      () => {
        setIsUpdatingLocation(false);
        setError("Location access was blocked. Allow it in the browser to turn this on.");
      },
      { timeout: 10000 },
    );
  };

  const handleConfirmAccountAction = async () => {
    if (dialog === "signout") {
      onSessionEnded?.("You have signed out.");
      return;
    }
    if (!deletePassword) {
      setError("Enter your password to delete your account.");
      return;
    }

    setIsSavingAccountAction(true);
    setError("");
    try {
      await apiRequest("/users/me", {
        method: "DELETE",
        token: accessToken,
        body: JSON.stringify({ currentPassword: deletePassword }),
      });
      onSessionEnded?.("Your account has been deleted. You can register again.");
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSavingAccountAction(false);
    }
  };

  const cancelEmailChange = () => {
    setEmailDraft(email);
    setEmailVerificationCode("");
    setEmailCodeRequested(false);
    setStatus("");
    setError("");
  };

  const tabs = [
    { id: "profile", label: "Profile and interests", icon: UserRound },
    { id: "account", label: "Account and security", icon: LockKeyhole },
    { id: "preferences", label: "Preferences and privacy", icon: SlidersHorizontal },
  ];

  return (
    <main className="min-h-screen bg-[#F7F7F9] font-rubik text-[#18181B] transition-colors dark:bg-[#0B0C12] dark:text-[#F5F5F7]">
      <AppHeader
        activeTab="Settings"
        user={user}
        fixed
        isDark={isDark}
        onTabChange={onTabChange}
        onToggleTheme={() => handleThemeChange(isDark ? "light" : "dark")}
      />
      <div className="mx-auto flex min-h-screen w-full max-w-[1304px] flex-col gap-5 px-5 pb-10 pt-[98px] max-[640px]:pt-[148px] max-[560px]:px-3">
        <header>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className={`mt-1 text-xs ${mutedText}`}>
            {isProfile
              ? "Keep your profile feeling like you."
              : isAccount
                ? "Manage your sign-in details and your account."
                : "Choose how ENJOINT fits into your day."}
          </p>
        </header>

        <div aria-label="Settings sections" className="flex flex-wrap gap-2" role="tablist">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              aria-selected={activeSection === id}
              className={`flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[10px] font-medium transition ${
                activeSection === id
                  ? "border-[#e65a9c] bg-[#fce8f2] text-[#ad316b] dark:bg-[#2e2030] dark:text-[#ff87c2]"
                  : "border-gray-300 hover:border-[#e65a9c] dark:border-[#343c47]"
              }`}
              key={id}
              onClick={() => {
                setActiveSection(id);
                setStatus("");
                setError("");
              }}
              role="tab"
              type="button"
            >
              {activeSection === id && <Check size={12} />}
              <Icon size={13} />
              {label}
            </button>
          ))}
        </div>

        {isProfile && (
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_350px]">
            <div className="grid gap-5">
              <ProfileAppearanceCard
                bannerUrl={appearance.banner}
                onBannerError={(message) => {
                  setStatus("");
                  setError(message);
                }}
                onOpenBannerChooser={() => {
                  setError("");
                  setIsBannerChooserOpen(true);
                }}
                onSelectBanner={handleStageBanner}
              />

              <SettingsPanel isDark={isDark} title="Personal information">
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-[#ffd4b5] to-[#e87665] text-[#59362e]">
                    {profilePhoto ? <img alt="Profile" className="size-full object-cover" src={profilePhoto} /> : <UserRound size={27} />}
                  </div>
                  <div className="mr-auto">
                    <p className="text-xs font-semibold">Profile photo</p>
                    <p className={`mt-1 text-[9px] ${mutedText}`}>
                      {profilePhoto ? "Photo uploaded" : "No photo uploaded"}
                    </p>
                  </div>
                  <label className="flex h-9 cursor-pointer items-center rounded-full border border-current/15 px-4 text-[10px] font-semibold transition hover:border-[#ff7fc0]">
                    Change photo
                    <input accept="image/*" className="sr-only" onChange={handlePhotoChange} type="file" />
                  </label>
                  <button className="px-1 text-[10px] text-[#e65a9c] hover:underline" onClick={() => setProfilePhoto("")} type="button">
                    Remove
                  </button>
                </div>
                {photoToCrop && (
                  <ImageCropDialog
                    aspect={1}
                    isDark={isDark}
                    onCancel={() => setPhotoToCrop(null)}
                    onConfirm={(dataUrl) => {
                      setProfilePhoto(dataUrl);
                      setPhotoToCrop(null);
                      setStatus("Photo selected. Save profile changes to keep it.");
                    }}
                    outputWidth={512}
                    round
                    src={photoToCrop}
                    title="Adjust profile photo"
                  />
                )}
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <TextField isDark={isDark} label="Username" onChange={(value) => updateProfile("username", value)} value={profile.username} />
                  <TextField isDark={isDark} label="Age" max={120} min={18} onChange={(value) => updateProfile("age", value)} type="number" value={profile.age} />
                </div>
                <div className="mt-4">
                  <p className="mb-2 text-[10px] font-medium">Gender</p>
                  <div className="flex flex-wrap gap-2">
                    {["Woman", "Man", "Other"].map((gender) => (
                      <button
                        aria-pressed={profile.gender === gender}
                        className={`flex h-8 items-center gap-1 rounded-full border px-3 text-[10px] transition ${
                          profile.gender === gender
                            ? "border-[#e65a9c] bg-[#fce8f2] text-[#ad316b] dark:bg-[#2e2030] dark:text-[#ff87c2]"
                            : "border-current/15 hover:border-[#ff7fc0]"
                        }`}
                        key={gender}
                        onClick={() => updateProfile("gender", gender)}
                        type="button"
                      >
                        {profile.gender === gender && <Check size={11} />}
                        {gender}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="mt-4 grid gap-1.5 text-[10px] font-medium">
                  Bio / description
                  <textarea
                    className={`min-h-[76px] resize-y rounded-xl border p-3 text-xs outline-none focus:border-[#ff7fc0] ${
                      isDark ? "border-[#303843] bg-[#1b222c] text-white" : "border-gray-200 bg-gray-100 text-[#262626]"
                    }`}
                    onChange={(event) => updateProfile("description", event.target.value)}
                    value={profile.description}
                  />
                </label>
              </SettingsPanel>

              <SettingsPanel isDark={isDark} title="Hobbies and interests">
                <p className={`mt-2 text-[10px] ${mutedText}`}>Select at least four interests to help people find common ground.</p>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {INTERESTS.map(({ id, label }) => {
                    const selected = profile.interests.includes(id);
                    return (
                      <button
                        aria-pressed={selected}
                        className={`flex h-10 cursor-pointer items-center gap-2.5 rounded-xl border px-3 text-left text-xs transition sm:h-11 ${
                          selected
                            ? "border-[#ff7fc0] bg-[#ff7fc0] font-semibold text-[#24141d] shadow-[0_2px_10px_rgba(255,127,192,0.28)]"
                            : isDark
                              ? "border-[#29313b] bg-[#1b222c] text-white hover:border-[#ff7fc0] hover:bg-[#222a36]"
                              : "border-[#e6e7ec] bg-[#f8f8fa] text-[#262626] hover:border-[#ff7fc0] hover:bg-[#fff6fb]"
                        }`}
                        key={id}
                        onClick={() => updateProfile(
                          "interests",
                          selected
                            ? profile.interests.filter((item) => item !== id)
                            : [...profile.interests, id],
                        )}
                        type="button"
                      >
                        <span
                          className={`flex size-[18px] shrink-0 items-center justify-center ${
                            selected
                              ? "text-[#24141d]"
                              : isDark
                                ? "text-[#ff7fc0]"
                                : "text-[#d94d93]"
                          }`}
                        >
                          <InterestIcon height={17} id={id} width={17} />
                        </span>
                        <span className="truncate">{label}</span>
                      </button>
                    );
                  })}
                </div>
                <p
                  className={`mt-3 flex items-center gap-1.5 text-[10px] font-medium ${
                    profile.interests.length >= MIN_INTERESTS
                      ? "text-[#328146] dark:text-emerald-400"
                      : "text-amber-600 dark:text-amber-400"
                  }`}
                >
                  {profile.interests.length >= MIN_INTERESTS && (
                    <Check className="shrink-0" size={12} />
                  )}
                  <span>
                    {profile.interests.length} options selected ·{" "}
                    {profile.interests.length >= MIN_INTERESTS
                      ? "Minimum of four met"
                      : "Minimum four required"}
                  </span>
                </p>
              </SettingsPanel>

              <SettingsPanel isDark={isDark} title="Facebook · Optional">
                <p className={`mt-3 text-[10px] ${mutedText}`}>Facebook nick saved on your public profile</p>
                {editingFacebook ? (
                  <input
                    aria-label="Facebook nick"
                    className={`${inputClass} mt-2`}
                    onChange={(event) => setFacebookDraft(event.target.value)}
                    maxLength={255}
                    value={facebookDraft}
                  />
                ) : (
                  <div className={`mt-2 h-10 rounded-full border px-3 py-2.5 text-xs ${isDark ? "border-[#303843] bg-[#1b222c]" : "border-gray-200 bg-gray-100"}`}>
                    {profile.facebook || "Not set"}
                  </div>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  <ActionButton
                    onClick={() => {
                      if (editingFacebook) {
                        updateProfile("facebook", facebookDraft.trim());
                        updateProfile("facebookConnected", Boolean(facebookDraft.trim()));
                        setEditingFacebook(false);
                      } else {
                        setFacebookDraft(profile.facebook);
                        setEditingFacebook(true);
                      }
                    }}
                  >
                    {editingFacebook ? "Save nick" : "Edit nick"}
                  </ActionButton>
                  <ActionButton onClick={() => {
                    updateProfile("facebook", "");
                    updateProfile("facebookConnected", false);
                    setFacebookDraft("");
                    setEditingFacebook(false);
                  }}>
                    Remove nick
                  </ActionButton>
                </div>
              </SettingsPanel>

              <SettingsPanel isDark={isDark} title="Instagram username · Optional">
                <p className={`mt-3 text-[10px] ${mutedText}`}>Instagram username saved on your profile</p>
                {editingInstagram ? (
                  <input
                    aria-label="Instagram username"
                    className={`${inputClass} mt-2`}
                    onChange={(event) => setInstagramDraft(event.target.value)}
                    maxLength={255}
                    value={instagramDraft}
                  />
                ) : (
                  <div className={`mt-2 h-10 rounded-full border px-3 py-2.5 text-xs ${isDark ? "border-[#303843] bg-[#1b222c]" : "border-gray-200 bg-gray-100"}`}>
                    {profile.instagram || "Not set"}
                  </div>
                )}
                <p className={`mt-2 text-[9px] ${mutedText}`}>
                  This stores the username only; it does not connect to Instagram.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <ActionButton
                    onClick={() => {
                      if (editingInstagram) {
                        updateProfile("instagram", instagramDraft.trim());
                        setEditingInstagram(false);
                      } else {
                        setInstagramDraft(profile.instagram);
                        setEditingInstagram(true);
                      }
                    }}
                  >
                    {editingInstagram ? "Save username" : "Edit username"}
                  </ActionButton>
                  <ActionButton onClick={() => {
                    updateProfile("instagram", "");
                    updateProfile("instagramConnected", false);
                    setInstagramDraft("");
                    setEditingInstagram(false);
                  }}>
                    Remove username
                  </ActionButton>
                </div>
              </SettingsPanel>
            </div>

            <ProfilePreviewCard
              avatarUrl={profilePhoto}
              bannerUrl={appearance.banner}
              bio={profile.description}
              canvasColor={appearance.canvasColor}
              onOpenColorPicker={() => {
                setError("");
                setIsColorPickerOpen(true);
              }}
              username={profile.username}
            />
          </div>
        )}

        {isAccount && (
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(230px,1fr)]">
            <div className="grid gap-4">
              <SettingsPanel isDark={isDark} title="Email address">
                <form onSubmit={handleEmailSave}>
                  <p className={`mb-2 text-[10px] ${mutedText}`}>Current email: {email}</p>
                  <TextField
                    disabled={emailCodeRequested || isSavingEmail}
                    isDark={isDark}
                    label="New email"
                    onChange={setEmailDraft}
                    type="email"
                    value={emailDraft}
                  />
                  {emailCodeRequested && (
                    <div className="mt-3">
                      <TextField
                        autoComplete="one-time-code"
                        inputMode="numeric"
                        isDark={isDark}
                        label="6-digit verification code"
                        maxLength={6}
                        onChange={setEmailVerificationCode}
                        required
                        value={emailVerificationCode}
                      />
                    </div>
                  )}
                  <p className={`mt-2 text-[9px] ${mutedText}`}>
                    {emailCodeRequested
                      ? "Enter the code sent to the new address. You will need to sign in again after verification."
                      : "Changing your email requires verification and will sign you out."}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <ActionButton disabled={isSavingEmail} onClick={cancelEmailChange}>
                      Cancel
                    </ActionButton>
                    <ActionButton disabled={isSavingEmail} primary type="submit">
                      {isSavingEmail
                        ? "Please wait..."
                        : emailCodeRequested
                          ? "Verify and update"
                          : "Send verification code"}
                    </ActionButton>
                  </div>
                </form>
              </SettingsPanel>

              <SettingsPanel isDark={isDark} title="Change password">
                <form className="mt-3 grid gap-3" onSubmit={handlePasswordUpdate}>
                  <TextField isDark={isDark} label="Current password" onChange={setCurrentPassword} type="password" value={currentPassword} />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <TextField isDark={isDark} label="New password" onChange={setNewPassword} placeholder="Enter a new password" type="password" value={newPassword} />
                    <TextField isDark={isDark} label="Confirm new password" onChange={setConfirmPassword} placeholder="Re-enter new password" type="password" value={confirmPassword} />
                  </div>
                  <p className={`text-[9px] ${mutedText}`}>
                    Use at least 6 characters. You will need to sign in again after changing your password.
                  </p>
                  <div className="flex gap-2">
                    <ActionButton disabled={isSavingPassword} onClick={() => {
                      setCurrentPassword("");
                      setNewPassword("");
                      setConfirmPassword("");
                    }}>Cancel</ActionButton>
                    <ActionButton disabled={isSavingPassword} primary type="submit">
                      {isSavingPassword ? "Updating..." : "Update password"}
                    </ActionButton>
                  </div>
                </form>
              </SettingsPanel>

              <SettingsPanel isDark={isDark} title="Account actions">
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold">Sign out</p>
                    <p className={`mt-1 text-[9px] ${mutedText}`}>Leave this session without deleting your account.</p>
                  </div>
                  <ActionButton onClick={() => {
                    setError("");
                    setDialog("signout");
                  }}>Sign out</ActionButton>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#d04760]">Delete account</p>
                    <p className={`mt-1 text-[9px] ${mutedText}`}>Permanently remove your account and profile.</p>
                  </div>
                  <ActionButton danger onClick={() => {
                    setError("");
                    setDeletePassword("");
                    setDialog("delete");
                  }}>Delete account</ActionButton>
                </div>
              </SettingsPanel>
            </div>

            <SettingsPanel isDark={isDark} title="Account identification">
              <p className="mt-4 text-xs font-semibold">{user?.username || profile.username}</p>
              <p className={`mt-3 text-[9px] ${mutedText}`}>Your ID</p>
              <p className="mt-2 select-all font-mono text-lg font-bold tracking-wide">{friendId || "Not available"}</p>
              <p className={`mt-2 text-[9px] leading-relaxed ${mutedText}`}>This ID is permanent and cannot be changed. Share it with friends so they can find your account.</p>
              <ActionButton className="mt-3" disabled={!friendId} onClick={handleCopyId}><Copy size={12} /> Copy ID</ActionButton>
            </SettingsPanel>
          </div>
        )}

        {!isProfile && !isAccount && (
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(230px,1fr)]">
            <div className="grid gap-4">
              <SettingsPanel isDark={isDark} title="Notifications">
                {[
                  ["pushNotifications", "Push notifications", "Get notified about messages and event invitations."],
                  ["eventUpdates", "Event updates", "Stay informed when a joined event's details change."],
                ].map(([field, label, description]) => (
                  <div className="mt-4 flex items-center justify-between gap-4 first:mt-3" key={field}>
                    <div>
                      <p className="text-xs font-semibold">{label}</p>
                      <p className={`mt-1 text-[9px] ${mutedText}`}>{description}</p>
                    </div>
                    <Toggle checked={preferences[field]} label={label} onChange={(value) => updatePreference(field, value)} />
                  </div>
                ))}
                <p className="mt-3 text-[9px] text-emerald-500">
                  {preferences.pushNotifications || preferences.eventUpdates ? "Notification preferences enabled" : "All notification preferences are off"}
                </p>
                <p className={`mt-1 text-[9px] ${mutedText}`}>Notification delivery will be available when push services are connected.</p>
              </SettingsPanel>

              <SettingsPanel isDark={isDark} title="Location and privacy">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold">
                      {hasPreciseLocation ? "Location access · Allowed" : "Location access · Off"}
                    </p>
                    <p className={`mt-1 text-[9px] ${mutedText}`}>
                      {hasPreciseLocation
                        ? "Your current location is saved. Disallow it to stop using precise location."
                        : "Allow location to use your current position. The map will ask again until you allow it."}
                    </p>
                  </div>
                  <ActionButton disabled={isUpdatingLocation} onClick={handleToggleLocation}>
                    {hasPreciseLocation ? <MapPinOff size={12} /> : <MapPin size={12} />}
                    {isUpdatingLocation
                      ? "Updating location..."
                      : hasPreciseLocation
                        ? "Disallow location"
                        : "Allow location"}
                  </ActionButton>
                </div>
                <label className="mt-4 grid gap-1.5 text-[10px] font-medium">
                  Manual city
                  <input className={inputClass} onChange={(event) => updateManualCity(event.target.value)} value={preferences.city} />
                </label>
                <p className={`mt-2 text-[9px] ${mutedText}`}>
                  {hasPreciseLocation
                    ? "Nearby events use your current location."
                    : "Using your manual city while precise location is off."}
                </p>
                <p className={`mt-3 text-[9px] leading-relaxed ${mutedText}`}>
                  {hasPreciseLocation
                    ? "Disallow location if you want the map to ask for access again."
                    : "Nearby recommendations are limited to your selected city until you allow location."}
                </p>
                <div className="mt-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold">Show my location</p>
                    <p className={`mt-1 text-[9px] ${mutedText}`}>Let other people see your city on your profile.</p>
                  </div>
                  <Toggle checked={preferences.showLocation} label="Show my location" onChange={(value) => updatePreference("showLocation", value)} />
                </div>
                <p className={`mt-2 text-[9px] ${mutedText}`}>{preferences.showLocation ? "Your city will be visible on your profile." : "Location hidden from your profile. Your manual city still helps find events."}</p>
              </SettingsPanel>

              <SettingsPanel isDark={isDark} title="Appearance">
                <p className={`mt-2 text-[10px] ${mutedText}`}>Choose your preferred theme.</p>
                <div className="mt-3 flex gap-2">
                  {["light", "dark"].map((theme) => (
                    <button
                      aria-pressed={(preferences.theme || (isDark ? "dark" : "light")) === theme}
                      className={`flex h-8 items-center gap-1 rounded-full border px-3 text-[10px] ${
                        (preferences.theme || (isDark ? "dark" : "light")) === theme
                          ? "border-[#e65a9c] bg-[#fce8f2] text-[#ad316b] dark:bg-[#2e2030] dark:text-[#ff87c2]"
                          : "border-current/15"
                      }`}
                      key={theme}
                      onClick={() => handleThemeChange(theme)}
                      type="button"
                    >
                      {(preferences.theme || (isDark ? "dark" : "light")) === theme && <Check size={11} />}
                      {theme === "light" ? "Light" : "Dark"}
                    </button>
                  ))}
                </div>
              </SettingsPanel>
            </div>

            <SettingsPanel isDark={isDark} title="You're in control">
              <div className={`mt-3 space-y-3 text-[10px] leading-relaxed ${mutedText}`}>
                <p>You can keep your location private and still search for events by city.</p>
                <p>Browser permissions and your profile's location visibility are separate settings.</p>
                <p>Save your changes to apply your preferences.</p>
              </div>
            </SettingsPanel>
          </div>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div aria-live="polite" className="min-h-5 text-[10px]">
            {error ? <span className="text-red-500">{error}</span> : status ? <span className="text-emerald-500">{status}</span> : (
              <span className={mutedText}>{isProfile || isAccount ? "Changes are ready to save." : "Unsaved preference changes"}</span>
            )}
          </div>
          {isAccount ? null : (
            <div className="flex gap-2">
              <ActionButton onClick={cancelChanges}>Cancel</ActionButton>
              <ActionButton
                disabled={
                  (isProfile && isSavingProfile) ||
                  (!isProfile && isSavingPreferences)
                }
                onClick={isProfile ? saveProfile : savePreferences}
                primary
              >
                {isProfile && isSavingProfile
                  ? "Saving..."
                  : !isProfile && isSavingPreferences
                    ? "Saving..."
                    : `Save ${isProfile ? "changes" : "preferences"}`}
              </ActionButton>
            </div>
          )}
        </footer>
      </div>

      {isBannerChooserOpen && (
        <BannerChooserModal
          currentBanner={appearance.banner}
          onClose={() => setIsBannerChooserOpen(false)}
          onSelectBanner={handleStageBanner}
        />
      )}

      {isColorPickerOpen && (
        <CanvasColorPickerModal
          bannerUrl={appearance.banner}
          initialColor={appearance.canvasColor}
          onClose={() => setIsColorPickerOpen(false)}
          onSelectColor={handleStageCanvasColor}
          username={profile.username}
        />
      )}

      {dialog && (
        <SettingsDialog
          isDark={isDark}
          labelledBy="account-action-title"
          onClose={() => {
            if (!isSavingAccountAction) setDialog("");
          }}
          title={dialog === "delete" ? "Delete your account?" : "Sign out of ENJOINT?"}
        >
          <div className="mt-3 flex items-center gap-2 text-[#e65a9c]">
            {dialog === "delete" ? <UserRoundX size={22} /> : <Shield size={22} />}
            <p className="text-[10px]">{user?.username || profile.username} · {friendId || "ID unavailable"}</p>
          </div>
          <p className={`mt-4 text-xs leading-relaxed ${mutedText}`}>
            {dialog === "delete"
              ? "This permanently deletes your account and events you host, and removes your participation in other events."
              : "This will sign you out of this browser session."}
          </p>
          {dialog === "delete" && (
            <>
              <p className="mt-3 text-[10px] text-[#d04760]">
                This action cannot be undone. Enter your current password to confirm.
              </p>
              <TextField
                autoComplete="current-password"
                isDark={isDark}
                label="Current password"
                onChange={(value) => {
                  setDeletePassword(value);
                  setError("");
                }}
                type="password"
                value={deletePassword}
              />
            </>
          )}
          {error && <p className="mt-3 text-xs text-red-500" role="alert">{error}</p>}
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <ActionButton disabled={isSavingAccountAction} onClick={() => setDialog("")}>
              {dialog === "delete" ? "Keep my account" : "Cancel"}
            </ActionButton>
            <ActionButton
              danger
              disabled={
                isSavingAccountAction ||
                (dialog === "delete" && !deletePassword)
              }
              onClick={handleConfirmAccountAction}
            >
              {isSavingAccountAction
                ? "Please wait..."
                : dialog === "delete"
                  ? "Delete account"
                  : "Sign out"}
            </ActionButton>
          </div>
        </SettingsDialog>
      )}
    </main>
  );
}
