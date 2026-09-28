import { useSyncExternalStore } from "react";
import { jwtDecode } from "jwt-decode";

export const AUTH_STATE_CHANGED_EVENT = "authStateChanged";
const USER_PROFILE_STORAGE_KEY = "userProfile";

export type StoredUserProfile = {
  name: string;
  email: string;
  photo: string;
};

let cachedProfileJson: string | null | undefined;
let cachedProfile: StoredUserProfile | null = null;

type AuthTokenClaims = {
  id?: unknown;
  _id?: unknown;
  userId?: unknown;
  sub?: unknown;
};

export function isValidUserId(userId: string | undefined): userId is string {
  return /^[a-f\d]{24}$/i.test(userId ?? "");
}

export function getUserIdFromToken(token: string) {
  const claims = jwtDecode<AuthTokenClaims>(token);
  const userId = [claims.id, claims._id, claims.userId, claims.sub].find(
    (value): value is string =>
      typeof value === "string" && isValidUserId(value),
  );

  return userId;
}

export function getAuthCookie(name: string) {
  const cookieName = `${encodeURIComponent(name)}=`;
  const cookie = document.cookie
    .split(/;\s*/)
    .find((entry) => entry.startsWith(cookieName));

  return cookie?.slice(cookieName.length);
}

function getStoredUserProfileSnapshot() {
  const profileJson = localStorage.getItem(USER_PROFILE_STORAGE_KEY);

  if (profileJson === cachedProfileJson) {
    return cachedProfile;
  }

  cachedProfileJson = profileJson;

  if (!profileJson) {
    cachedProfile = null;
    return cachedProfile;
  }

  try {
    const profile: unknown = JSON.parse(profileJson);

    if (
      typeof profile === "object" &&
      profile !== null &&
      "name" in profile &&
      "email" in profile &&
      "photo" in profile &&
      typeof profile.name === "string" &&
      typeof profile.email === "string" &&
      typeof profile.photo === "string"
    ) {
      cachedProfile = {
        name: profile.name,
        email: profile.email,
        photo: profile.photo,
      };
    } else {
      cachedProfile = null;
    }
  } catch {
    cachedProfile = null;
  }

  return cachedProfile;
}

export function useStoredUserProfile() {
  return useSyncExternalStore(
    subscribeToAuthChanges,
    getStoredUserProfileSnapshot,
    () => null,
  );
}

export function saveUserProfile(profile: StoredUserProfile) {
  localStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify(profile));
  cachedProfileJson = null;
  notifyAuthStateChanged();
}

function subscribeToAuthChanges(onChange: () => void) {
  window.addEventListener(AUTH_STATE_CHANGED_EVENT, onChange);

  return () => {
    window.removeEventListener(AUTH_STATE_CHANGED_EVENT, onChange);
  };
}

function getAuthToken() {
  return getAuthCookie("token") ?? null;
}

export function useAuthToken() {
  return useSyncExternalStore(
    subscribeToAuthChanges,
    getAuthToken,
    () => null,
  );
}

export function notifyAuthStateChanged() {
  window.dispatchEvent(new Event(AUTH_STATE_CHANGED_EVENT));
}

export function clearAuthCookies() {
  document.cookie = "token=; Max-Age=0; path=/; SameSite=Lax";
  document.cookie = "userId=; Max-Age=0; path=/; SameSite=Lax";
  localStorage.removeItem(USER_PROFILE_STORAGE_KEY);
  cachedProfileJson = undefined;
  cachedProfile = null;
}
