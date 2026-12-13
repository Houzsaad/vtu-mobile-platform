import { apiPost } from '../api';

const PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY;

// The browser wants the key as bytes, not as text
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

export const pushSupported = () =>
  'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

// The dev server has no service worker, so give up after 5 seconds instead of waiting forever
export function getRegistration() {
  return Promise.race([
    navigator.serviceWorker.ready,
    new Promise((_, reject) =>
      setTimeout(
        () => reject(new Error('Notifications are not ready yet. Reload the page and try again.')),
        5000
      )
    ),
  ]);
}

export async function enablePush() {
  if (!PUBLIC_KEY) throw new Error('Notifications are not set up yet.');

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('Notifications were not allowed.');

  const reg = await getRegistration();
  const sub =
    (await reg.pushManager.getSubscription()) ||
    (await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(PUBLIC_KEY),
    }));

  try {
    await apiPost('/notifications/subscribe/', sub.toJSON(), { auth: true });
  } catch (err) {
    // The server did not save it, so do not leave the phone half-subscribed
    await sub.unsubscribe().catch(() => {});
    throw err;
  }
}

export async function disablePush() {
  const reg = await getRegistration();
  const sub = await reg.pushManager.getSubscription();
  if (!sub) return;
  try {
    await apiPost('/notifications/unsubscribe/', { endpoint: sub.endpoint }, { auth: true });
  } catch {
    /* the server removes dead subscriptions on its own */
  }
  await sub.unsubscribe();
}