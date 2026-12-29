export const TOKEN_KEY = "ibtm_admin_token";
export const ACTIVITY_KEY = "ibtm_last_activity";
export const IDLE_LIMIT_MS = 10 * 60 * 1000;
export const EXPIRED_EVENT = "ibtm:session-expired";
export const ACTIVITY_EVENT = "ibtm:activity";

export const markActivity = () => localStorage.setItem(ACTIVITY_KEY, String(Date.now()));

export const isIdle = () => Date.now() - Number(localStorage.getItem(ACTIVITY_KEY) || 0) > IDLE_LIMIT_MS;

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ACTIVITY_KEY);
}
