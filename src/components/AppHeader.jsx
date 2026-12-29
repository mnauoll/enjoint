import { useEffect, useRef, useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  MapPin,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { apiRequest } from '../api';
import { useActivity } from '../activityContext';
import { EVENT_TYPES } from '../data/eventTypes';
import { getEventSchedule, isFemaleGender } from './events/eventUtils';
import {
  addNotification,
  listNotifications,
  subscribeToNotifications,
  syncEventParticipants,
  updateNotification,
} from '../notifications';
import { LgbtFriendlyHelpIcon } from './events/EventAudienceBadge';
import EventTypeSelect from './events/EventTypeSelect';
import NotificationDrawer from './NotificationDrawer';
import { StylishScrollbarTrack } from './ui/StylishScroll';
import { useStylishScroll } from './ui/useStylishScroll';

const navigationTabs = ['Explore Map', 'Chat', 'My Events', 'Friends', 'Settings'];

function personName(person) {
  return (
    person?.username ||
    person?.name ||
    person?.fromUsername ||
    person?.requester?.username ||
    person?.sender?.username ||
    ''
  ).trim();
}

async function loadFriendRequests(token) {
  const paths = ['/users/me/friend-requests', '/friends/requests'];
  for (const path of paths) {
    try {
      const result = await apiRequest(path, { token });
      if (Array.isArray(result)) return result;
    } catch (error) {
      if (error?.status !== 404) return [];
    }
  }
  return [];
}

function formatDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDateFilterLabel(value) {
  if (!value) return 'Choose date';
  return new Date(`${value}T00:00:00`).toLocaleDateString('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function FilterSwitch({ label, checked, onChange, helpIcon = null, accentClass = 'bg-[#e65a9c]' }) {
  return (
    <div
      className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
      onClick={() => onChange(!checked)}
    >
      <span className="inline-flex items-center gap-1.5 text-xs">
        <span>{label}</span>
        {helpIcon}
      </span>
      <button
        aria-checked={checked}
        aria-label={label}
        className={`flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors ${
          checked ? accentClass : 'bg-[#b8bbc2] dark:bg-[#4a515b]'
        }`}
        onClick={(event) => {
          event.stopPropagation();
          onChange(!checked);
        }}
        role="switch"
        type="button"
      >
        <span
          className={`size-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export function ThemeToggleButton({ isDark, onToggleTheme }) {
  return (
    <button
      type="button"
      onClick={onToggleTheme}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
      aria-pressed={isDark}
      className="flex h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 font-sans text-sm font-semibold text-[#262626] shadow-md transition-colors hover:bg-gray-50 max-[640px]:h-9 max-[640px]:w-9 max-[640px]:justify-center max-[640px]:px-0"
    >
      {isDark ? (
        <>
          <Sun className="h-4 w-4 text-amber-500" />
          <span className="max-[640px]:hidden">Light</span>
        </>
      ) : (
        <>
          <Moon className="h-4 w-4 text-indigo-500" />
          <span className="max-[640px]:hidden">Dark</span>
        </>
      )}
    </button>
  );
}

export default function AppHeader({
  activeTab,
  onTabChange,
  onOpenOwnProfile,
  isDark,
  onToggleTheme,
  action = 'theme',
  fixed = false,
  onCitySelect,
  filters = {},
  onFilterChange,
  onClearFilters,
  onNotificationsOpenChange,
  user,
}) {
  const [locationQuery, setLocationQuery] = useState('Poznań, Poland');
  const [citySuggestions, setCitySuggestions] = useState([]);
  const [isSearchingCities, setIsSearchingCities] = useState(false);
  const [citySearchError, setCitySearchError] = useState('');
  const [isCitySearchOpen, setIsCitySearchOpen] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState(() => listNotifications(user));
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const notificationsPanelRef = useRef(null);
  const { accessToken, createdEvents } = useActivity();
  const [activeDateField, setActiveDateField] = useState(null);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [draftDate, setDraftDate] = useState(() => new Date());
  const searchRequestId = useRef(0);
  const filtersPanelRef = useRef(null);
  const menuRef = useRef(null);
  const cityScroll = useStylishScroll({
    watch: `${isCitySearchOpen}-${citySuggestions.length}-${isSearchingCities}`,
  });
  const createdKey = createdEvents.map((event) => event.id).join(',');

  useEffect(() => {
    setNotifications(listNotifications(user));
    return subscribeToNotifications(() => {
      setNotifications(listNotifications(user));
    });
  }, [user]);

  useEffect(() => {
    if (!accessToken) return undefined;
    let active = true;
    setNotificationsLoading(true);

    createdEvents.forEach((event) => {
      addNotification(user, {
        id: `event-created-${event.id}`,
        kind: 'event-created',
        title: `You created ${event.title || 'an event'}`,
        detail: getEventSchedule(event),
      });
    });

    const refreshParticipants = Promise.all(
      createdEvents.slice(0, 8).map(async (event) => {
        try {
          const result = await apiRequest(`/events/${event.id}/participants`, {
            token: accessToken,
          });
          if (!Array.isArray(result) || !active) return;
          syncEventParticipants(user, event, result);
        } catch {
          // A missing participant list should not hide the other notifications.
        }
      }),
    );

    Promise.all([loadFriendRequests(accessToken), refreshParticipants])
      .then(([requests]) => {
        if (!active) return;
        requests.forEach((request, index) => {
          const name = personName(request) || personName(request.user) || personName(request.from) || 'Someone';
          const requestId = String(request.id || request.friendId || index);
          addNotification(user, {
            id: `friend-request-${requestId}`,
            kind: 'friend-request',
            title: `${name} sent you a friend request`,
            detail: 'Friend request',
            requestId,
            requestStatus: 'pending',
            personName: name,
          });
        });
      })
      .finally(() => {
        if (active) setNotificationsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [accessToken, createdEvents, createdKey, user]);

  useEffect(() => {
    if (!notificationsOpen) {
      onNotificationsOpenChange?.({ open: false, height: 0 });
      return undefined;
    }

    const node = notificationsPanelRef.current;
    const report = () => {
      onNotificationsOpenChange?.({
        open: true,
        height: node?.offsetHeight || 0,
      });
    };
    report();
    const observer = node ? new ResizeObserver(report) : null;
    if (node) observer.observe(node);
    return () => observer?.disconnect();
  }, [notifications.length, notificationsLoading, notificationsOpen, onNotificationsOpenChange]);

  useEffect(() => {
    const query = locationQuery.trim();
    if (!onCitySelect || query.length < 2 || !isCitySearchOpen) return undefined;

    const controller = new AbortController();
    const requestId = searchRequestId.current + 1;
    searchRequestId.current = requestId;
    const timeoutId = window.setTimeout(async () => {
      setIsSearchingCities(true);
      setCitySearchError('');

      try {
        const params = new URLSearchParams({
          q: query,
          limit: '6',
          lang: 'en',
          osm_tag: 'place:city',
        });
        params.append('osm_tag', 'place:town');
        const response = await fetch(
          `https://photon.komoot.io/api/?${params.toString()}`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error(`City search failed with status ${response.status}`);
        }

        const result = await response.json();
        if (searchRequestId.current !== requestId) return;
        const suggestions = (result.features || [])
          .map((feature) => {
            const properties = feature.properties || {};
            const [longitude, latitude] = feature.geometry?.coordinates || [];
            const cityName = properties.name || properties.city || properties.town;
            if (!cityName || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
              return null;
            }

            const label = [cityName, properties.state, properties.country]
              .filter((part, index, parts) => part && parts.indexOf(part) === index)
              .join(', ');
            return { label, coordinates: [latitude, longitude] };
          })
          .filter(Boolean)
          .filter(
            (suggestion, index, suggestionsList) =>
              suggestionsList.findIndex(
                (item) =>
                  item.label === suggestion.label &&
                  item.coordinates[0] === suggestion.coordinates[0] &&
                  item.coordinates[1] === suggestion.coordinates[1],
              ) === index,
          );
        setCitySuggestions(suggestions);
        setActiveSuggestionIndex(-1);
      } catch (error) {
        if (error.name === 'AbortError') return;
        console.error('Unable to search for cities:', error);
        if (searchRequestId.current === requestId) {
          setCitySuggestions([]);
          setCitySearchError('Could not search cities. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted && searchRequestId.current === requestId) {
          setIsSearchingCities(false);
        }
      }
    }, 350);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [locationQuery, isCitySearchOpen, onCitySelect]);

  useEffect(() => {
    if (!isFiltersOpen) return undefined;

    const handlePointerDown = (event) => {
      const categoryMenu = document.getElementById('header-event-category-options');
      if (
        !filtersPanelRef.current?.contains(event.target) &&
        !categoryMenu?.contains(event.target)
      ) {
        setIsFiltersOpen(false);
        setActiveDateField(null);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (activeDateField) setActiveDateField(null);
        else setIsFiltersOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeDateField, isFiltersOpen]);

  useEffect(() => {
    if (!isMenuOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!menuRef.current?.contains(event.target)) setIsMenuOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen]);

  const selectCity = (city) => {
    setLocationQuery(city.label);
    setIsCitySearchOpen(false);
    setCitySuggestions([]);
    onCitySelect?.(city.coordinates);
  };

  const handleLocationKeyDown = (event) => {
    if (event.key === 'ArrowDown' && citySuggestions.length) {
      event.preventDefault();
      setActiveSuggestionIndex((index) => (index + 1) % citySuggestions.length);
    } else if (event.key === 'ArrowUp' && citySuggestions.length) {
      event.preventDefault();
      setActiveSuggestionIndex((index) =>
        index <= 0 ? citySuggestions.length - 1 : index - 1,
      );
    } else if (event.key === 'Enter' && citySuggestions.length) {
      event.preventDefault();
      selectCity(citySuggestions[Math.max(activeSuggestionIndex, 0)]);
    } else if (event.key === 'Escape') {
      setIsCitySearchOpen(false);
      setCitySuggestions([]);
    }
  };
  const canFilterWomenOnly = isFemaleGender(user?.gender);
  const selectedCategories = Array.isArray(filters.categories)
    ? filters.categories.filter(Boolean)
    : filters.category
      ? [filters.category]
      : [];
  const activeFilterCount = [
    selectedCategories.length > 0,
    filters.friendsOnly,
    canFilterWomenOnly && filters.womenOnly,
    filters.lgbtFriendly,
    filters.startDate || filters.endDate,
  ].filter(Boolean).length;
  const monthFirstDay = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
  const monthOffset = (monthFirstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth() + 1,
    0,
  ).getDate();
  const calendarDays = [
    ...Array.from({ length: monthOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  const monthName = new Intl.DateTimeFormat('en', { month: 'long' }).format(calendarMonth);
  const avatarInitials =
    (user?.username || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || '?';
  const dateParts = {
    day: draftDate.getDate(),
    month: draftDate.getMonth(),
    year: draftDate.getFullYear(),
  };

  const respondToFriendRequest = async (item, accept) => {
    const name = item.personName || 'this person';
    if (item.requestId && accessToken) {
      const paths = [
        `/users/me/friend-requests/${item.requestId}`,
        `/friends/requests/${item.requestId}`,
      ];
      for (const path of paths) {
        try {
          await apiRequest(path, {
            method: 'POST',
            token: accessToken,
            body: JSON.stringify({ accept }),
          });
          break;
        } catch (error) {
          if (error?.status !== 404) break;
        }
      }
    }
    updateNotification(user, item.id, {
      requestStatus: accept ? 'accepted' : 'declined',
    });
    addNotification(user, {
      kind: accept ? 'friend-accepted' : 'friend-declined',
      title: accept
        ? `You accepted ${name}'s friend request`
        : `You declined ${name}'s friend request`,
      detail: 'Friend request',
    });
  };

  const openDateFilter = (field) => {
    const selectedDate = filters[field]
      ? new Date(`${filters[field]}T00:00:00`)
      : draftDate;
    setDraftDate(selectedDate);
    setCalendarMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
    setActiveDateField(field);
  };

  return (
    <header
      className={`${fixed ? 'fixed' : 'relative'} top-0 right-0 left-0 z-30 flex h-[82px] shrink-0 items-center justify-between bg-[linear-gradient(180deg,rgba(18,20,20,.94)_0%,rgba(32,34,33,.72)_48%,rgba(32,34,33,.24)_78%,rgba(32,34,33,0)_100%)] px-8 pointer-events-auto select-none backdrop-blur-[6px] max-[640px]:h-auto max-[640px]:flex-wrap max-[640px]:gap-2 max-[640px]:px-3 max-[640px]:py-2`}
    >
      <div className="z-10 flex min-w-0 flex-1 items-center gap-4 max-[640px]:contents">
        <button
          type="button"
          aria-label="Go to explore map"
          onClick={() => onTabChange?.('Explore Map')}
          className="shrink-0 cursor-pointer font-sans text-[27px] leading-[140%] font-bold tracking-wide text-white max-[640px]:order-1 max-[640px]:text-[20px]"
        >
          ENJOINT
        </button>
        <div className="relative flex h-[46px] w-full min-w-[140px] max-w-[330px] items-center gap-3 rounded-[24px] border border-gray-100 bg-[#F7F8FA] px-[18px] shadow-md transition-colors dark:border-white/5 dark:bg-[#1A212B] max-[640px]:order-3 max-[640px]:h-10 max-[640px]:w-full max-[640px]:max-w-none max-[640px]:basis-full max-[640px]:px-3">
          <Search className="h-4 w-4 shrink-0 text-[#AD316B] dark:text-[#FF7FC0]" />
          <input
            type="text"
            aria-label="Location"
            placeholder="Search for a city"
            value={locationQuery}
            autoComplete="off"
            aria-autocomplete={onCitySelect ? 'list' : undefined}
            aria-expanded={onCitySelect ? isCitySearchOpen : undefined}
            onFocus={() => setIsCitySearchOpen(true)}
            onChange={(event) => {
              setLocationQuery(event.target.value);
              setCitySuggestions([]);
              setIsSearchingCities(false);
              setCitySearchError('');
              setActiveSuggestionIndex(-1);
              setIsCitySearchOpen(true);
            }}
            onKeyDown={handleLocationKeyDown}
            className="w-full min-w-0 truncate bg-transparent font-sans text-sm text-[#262626] outline-none placeholder:text-[#262626]/60 dark:text-white dark:placeholder:text-white/60"
          />
          <button
            type="button"
            aria-label="Clear location"
            onClick={() => {
              setLocationQuery('');
              setCitySuggestions([]);
              setIsSearchingCities(false);
              setCitySearchError('');
              setActiveSuggestionIndex(-1);
              setIsCitySearchOpen(true);
            }}
            className="cursor-pointer text-gray-400 hover:text-[#262626] dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
          {onCitySelect && isCitySearchOpen && locationQuery.trim().length >= 2 && (
            <div className="absolute top-[calc(100%+8px)] left-0 z-50 w-full overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-white/10 dark:bg-[#1A212B]">
              <div
                ref={cityScroll.setScrollerRef}
                onScroll={cityScroll.updateScrollState}
                role="listbox"
                aria-label="City suggestions"
                className="no-scrollbar max-h-72 w-full overflow-y-auto py-1 pr-2"
              >
                {isSearchingCities ? (
                  <div className="flex items-center gap-2 px-4 py-3 text-sm text-gray-500 dark:text-white/60">
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Searching cities...
                  </div>
                ) : citySearchError ? (
                  <p role="status" className="px-4 py-3 text-sm text-red-600 dark:text-red-300">
                    {citySearchError}
                  </p>
                ) : citySuggestions.length ? (
                  citySuggestions.map((city, index) => (
                    <button
                      key={`${city.label}-${city.coordinates.join(',')}`}
                      type="button"
                      role="option"
                      aria-selected={index === activeSuggestionIndex}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => selectCity(city)}
                      className={`flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm text-[#262626] dark:text-white ${
                        index === activeSuggestionIndex
                          ? 'bg-[#FF7FC0]/20'
                          : 'hover:bg-[#FF7FC0]/10'
                      }`}
                    >
                      <MapPin className="h-4 w-4 shrink-0 text-[#AD316B] dark:text-[#FF7FC0]" />
                      <span className="truncate">{city.label}</span>
                    </button>
                  ))
                ) : (
                  <p className="px-4 py-3 text-sm text-gray-500 dark:text-white/60">
                    No cities found
                  </p>
                )}
              </div>
              <StylishScrollbarTrack
                scroll={cityScroll}
                className="absolute top-2 right-1.5 bottom-2"
              />
            </div>
          )}
        </div>
      </div>

      <nav
        className="z-10 hidden shrink-0 items-center gap-5 px-4 font-sans text-[15px] leading-none font-semibold min-[1180px]:flex"
        aria-label="Main navigation"
      >
        {navigationTabs.map((tab) => (
          onTabChange ? (
            <button
              key={tab}
              type="button"
              onClick={() => onTabChange(tab)}
              className={`cursor-pointer whitespace-nowrap transition-colors ${
                activeTab === tab ? 'text-[#FF7FC0]' : 'text-white hover:text-[#FF7FC0]'
              }`}
            >
              {tab}
            </button>
          ) : (
            <span
              key={tab}
              aria-current={activeTab === tab ? 'page' : undefined}
              className={`whitespace-nowrap transition-colors ${
                activeTab === tab ? 'text-[#FF7FC0]' : 'text-white'
              }`}
            >
              {tab}
            </span>
          )
        ))}
      </nav>

      <div className="relative z-50 flex shrink-0 items-center gap-3 max-[640px]:order-2 max-[640px]:ml-auto max-[640px]:gap-1.5">
        <div className="relative min-[1180px]:hidden" ref={menuRef}>
          <button
            type="button"
            aria-expanded={isMenuOpen}
            aria-haspopup="menu"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setIsMenuOpen((open) => !open)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-[#262626] shadow-md"
          >
            {isMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
          {isMenuOpen && (
            <div
              role="menu"
              aria-label="Main navigation"
              className="absolute top-[calc(100%+8px)] right-0 z-50 w-44 rounded-2xl border border-white/10 bg-[#11161D] p-2 shadow-2xl"
            >
              {navigationTabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onTabChange?.(tab);
                    setIsMenuOpen(false);
                  }}
                  className={`block w-full cursor-pointer rounded-xl px-3 py-2 text-left text-sm font-semibold ${
                    activeTab === tab ? 'text-[#FF7FC0]' : 'text-white hover:bg-white/5'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          )}
        </div>
        {action !== 'theme' && (
          <div className="relative" ref={filtersPanelRef}>
            <button
              type="button"
              aria-expanded={isFiltersOpen}
              aria-haspopup="dialog"
              aria-label={activeFilterCount ? `Filters, ${activeFilterCount} active` : 'Filters'}
              onClick={() => setIsFiltersOpen((open) => !open)}
              className="flex h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 font-sans text-sm font-semibold text-[#262626] shadow-md transition-colors hover:bg-gray-50 max-[640px]:h-9 max-[640px]:px-3 max-[640px]:text-xs"
            >
              <span>Filters{activeFilterCount ? ` (${activeFilterCount})` : ''}</span>
              <ChevronDown className={`h-4 w-4 text-[#262626] transition-transform ${isFiltersOpen ? 'rotate-180' : ''}`} />
            </button>
            {isFiltersOpen && onFilterChange && (
              <div
                aria-label="Event filters"
                className="absolute top-[calc(100%+10px)] right-0 z-50 w-[320px] max-w-[calc(100vw-24px)] rounded-2xl border border-gray-200 bg-white p-4 font-sans text-[#262626] shadow-2xl dark:border-white/10 dark:bg-[#1A212B] dark:text-white"
                role="dialog"
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h2 className="text-sm font-bold">Event filters</h2>
                  <button
                    className="cursor-pointer text-xs font-medium text-[#ad316b] hover:underline dark:text-[#ff7fc0]"
                    onClick={() => {
                      onClearFilters();
                      setActiveDateField(null);
                    }}
                    type="button"
                  >
                    Clear all
                  </button>
                </div>

                <EventTypeSelect
                    id="header-event-category"
                    label="Event category"
                    isDark={isDark}
                    multiple
                    onChange={(categories) => onFilterChange('categories', categories)}
                    options={EVENT_TYPES}
                    selectedValues={selectedCategories}
                    variant="header"
                  />

                <div className="mt-4 grid gap-3">
                  <FilterSwitch
                    checked={Boolean(filters.friendsOnly)}
                    label="Friend's events"
                    onChange={(value) => onFilterChange('friendsOnly', value)}
                  />
                  {canFilterWomenOnly && (
                    <FilterSwitch
                      checked={Boolean(filters.womenOnly)}
                      label="Women only"
                      onChange={(value) => onFilterChange('womenOnly', value)}
                    />
                  )}
                  <FilterSwitch
                    accentClass="bg-[#a855f7]"
                    checked={Boolean(filters.lgbtFriendly)}
                    helpIcon={<LgbtFriendlyHelpIcon isDark={isDark} size={13} />}
                    label="LGBT-friendly"
                    onChange={(value) => onFilterChange('lgbtFriendly', value)}
                  />
                </div>

                <fieldset className="mt-4 grid grid-cols-2 gap-3">
                  <legend className="mb-2 text-xs font-medium">Date range</legend>
                  {[
                    ['startDate', 'From'],
                    ['endDate', 'To'],
                  ].map(([field, label]) => (
                    <div className="relative min-w-0" key={field}>
                      <span className="mb-1.5 block text-[11px] text-gray-500 dark:text-white/60">
                        {label}
                      </span>
                      <button
                        aria-label={`${label} date`}
                        aria-expanded={activeDateField === field}
                        className="flex h-9 w-full min-w-0 cursor-pointer items-center justify-between gap-1 rounded-lg border border-gray-200 bg-gray-50 px-2 text-left text-[11px] text-[#262626] outline-none transition hover:border-[#ff7fc0] dark:border-white/10 dark:bg-[#202630] dark:text-white"
                        onClick={() => openDateFilter(field)}
                        type="button"
                      >
                        <span className="truncate">
                          {formatDateFilterLabel(filters[field])}
                        </span>
                        <CalendarDays className="h-4 w-4 shrink-0 text-[#ad316b] dark:text-[#ff7fc0]" />
                      </button>
                      {activeDateField === field && (
                        <div
                          aria-label={`${label} date calendar`}
                          className={`absolute top-[calc(100%+6px)] z-[70] w-[280px] rounded-2xl border p-4 shadow-2xl ${
                            field === 'endDate' ? 'right-0' : 'left-0'
                          } ${
                            isDark
                              ? 'border-white/10 bg-[#151a22] text-white'
                              : 'border-gray-200 bg-white text-[#262626]'
                          }`}
                          role="dialog"
                        >
                          <div className="flex min-h-[54px] items-center justify-between">
                            <button
                              aria-label="Previous month"
                              className="cursor-pointer rounded-full p-2 hover:bg-black/5 dark:hover:bg-white/10"
                              onClick={() =>
                                setCalendarMonth(
                                  (month) => new Date(month.getFullYear(), month.getMonth() - 1, 1),
                                )
                              }
                              type="button"
                            >
                              <ChevronLeft size={18} />
                            </button>
                            <div className="text-center">
                              <div className="text-2xl leading-none font-medium text-[#ff70b6]">
                                {calendarMonth.getFullYear()}
                              </div>
                              <div className="mt-1 text-xs text-[#ff70b6]">{monthName}</div>
                            </div>
                            <button
                              aria-label="Next month"
                              className="cursor-pointer rounded-full p-2 hover:bg-black/5 dark:hover:bg-white/10"
                              onClick={() =>
                                setCalendarMonth(
                                  (month) => new Date(month.getFullYear(), month.getMonth() + 1, 1),
                                )
                              }
                              type="button"
                            >
                              <ChevronRight size={18} />
                            </button>
                          </div>
                          <div
                            aria-label={`${monthName} ${calendarMonth.getFullYear()}`}
                            className="mt-2 grid grid-cols-7 justify-items-center gap-y-0.5"
                          >
                            {calendarDays.map((day, index) => {
                              if (day === null) {
                                return <span aria-hidden="true" key={`empty-${index}`} />;
                              }
                              const selected =
                                day === dateParts.day &&
                                calendarMonth.getMonth() === dateParts.month &&
                                calendarMonth.getFullYear() === dateParts.year;
                              return (
                                <button
                                  aria-label={new Date(
                                    calendarMonth.getFullYear(),
                                    calendarMonth.getMonth(),
                                    day,
                                  ).toLocaleDateString('en', {
                                    weekday: 'long',
                                    month: 'long',
                                    day: 'numeric',
                                    year: 'numeric',
                                  })}
                                  aria-pressed={selected}
                                  className="size-[32px] cursor-pointer rounded-full text-[11px] transition hover:bg-[#ff7fc0] hover:text-[#171717]"
                                  key={day}
                                  onClick={() =>
                                    setDraftDate(
                                      new Date(
                                        calendarMonth.getFullYear(),
                                        calendarMonth.getMonth(),
                                        day,
                                      ),
                                    )
                                  }
                                  style={{
                                    background: selected
                                      ? 'linear-gradient(135deg, #ff7fc0, #ff69b4)'
                                      : 'transparent',
                                    color: selected ? '#ffffff' : isDark ? '#ffffff' : '#171717',
                                    fontWeight: selected ? 600 : 400,
                                  }}
                                  type="button"
                                >
                                  {day}
                                </button>
                              );
                            })}
                          </div>
                          <button
                            className="mt-4 h-10 w-full cursor-pointer rounded-full bg-gradient-to-r from-[#ff7fc0] to-[#ff813e] text-xs font-semibold text-white transition hover:brightness-105"
                            onClick={() => {
                              onFilterChange(field, formatDateInputValue(draftDate));
                              setActiveDateField(null);
                            }}
                            type="button"
                          >
                            Save
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </fieldset>
              </div>
            )}
          </div>
        )}
        <ThemeToggleButton isDark={isDark} onToggleTheme={onToggleTheme} />

        <div className="relative h-10 w-[43px] shrink-0 max-[640px]:hidden">
          <button
            type="button"
            aria-controls="notifications-panel"
            aria-expanded={notificationsOpen}
            aria-label={notificationsOpen ? 'Hide notifications' : 'Show notifications'}
            onClick={() => setNotificationsOpen((open) => !open)}
            className={`absolute -top-[21px] left-0 z-50 w-[43px] cursor-pointer transition-[height] duration-500 ease-out ${
              notificationsOpen ? 'h-[158px]' : 'h-[82px]'
            }`}
          >
            <span className="pointer-events-none absolute inset-x-0 top-0 bottom-[14px] bg-[#AD316B]">
              <span className="absolute inset-y-0 left-0 w-[3px] bg-[#FF7FC0]" />
              <span className="absolute inset-y-0 right-0 w-[3px] bg-[#FF7FC0]" />
            </span>
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0"
              width="43"
              height="18"
              viewBox="0 64 43 18"
              fill="none"
            >
              <path d="M1.5 0H41.5V80L21.5 68L1.5 80V0Z" fill="#AD316B" stroke="#FF7FC0" strokeWidth="3" />
            </svg>
            <span className="pointer-events-none absolute top-0 bottom-[6px] left-[12px] w-[2px] bg-[repeating-linear-gradient(to_bottom,#FF7FC0_0_3px,transparent_3px_6px)]" />
            <span className="pointer-events-none absolute top-0 bottom-[6px] left-[29px] w-[2px] bg-[repeating-linear-gradient(to_bottom,#FF7FC0_0_3px,transparent_3px_6px)]" />
          </button>
        </div>

        <button
          type="button"
          aria-current={activeTab === 'Profile' ? 'page' : undefined}
          aria-label={user?.username ? `Open ${user.username} profile` : 'Open your profile'}
          onClick={() => (onOpenOwnProfile ? onOpenOwnProfile() : onTabChange?.('Profile'))}
          className={`flex h-[38px] w-[38px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-white font-sans text-xs font-bold text-[#262626] shadow-md transition hover:ring-2 hover:ring-[#FF7FC0]/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7FC0] dark:border-[#FF7FC0]/40 dark:bg-[#2A1E2A] dark:text-[#FF7FC0] max-[640px]:h-[30px] max-[640px]:w-[30px] ${
            activeTab === 'Profile'
              ? 'ring-2 ring-[#FF7FC0] ring-offset-2 ring-offset-white dark:ring-offset-[#121414]'
              : ''
          }`}
        >
          {user?.photo ? (
            <img alt="" className="h-full w-full object-cover" src={user.photo} />
          ) : (
            avatarInitials
          )}
        </button>
      </div>
      <NotificationDrawer
        isLoading={notificationsLoading}
        items={notifications}
        onAcceptRequest={(item) => respondToFriendRequest(item, true)}
        onDeclineRequest={(item) => respondToFriendRequest(item, false)}
        open={notificationsOpen}
        panelRef={notificationsPanelRef}
      />
    </header>
  );
}
