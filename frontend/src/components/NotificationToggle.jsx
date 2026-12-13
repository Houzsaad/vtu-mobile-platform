import { useEffect, useState } from 'react';
import { apiPost } from '../api';
import { disablePush, enablePush, getRegistration, pushSupported } from '../utils/push';

export default function NotificationToggle() {
  const supported = pushSupported();
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supported) return;
    getRegistration()
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => {
        const active = Boolean(sub) && Notification.permission === 'granted';
        setOn(active);
        // Repair: make sure the server knows about this phone. Safe to repeat.
        if (active) apiPost('/notifications/subscribe/', sub.toJSON(), { auth: true }).catch(() => {});
      })
      .catch(() => {});
  }, [supported]);

  if (!supported) return null;

  const toggle = async () => {
    setBusy(true);
    setError('');
    try {
      if (on) {
        await disablePush();
        setOn(false);
      } else {
        await enablePush();
        setOn(true);
      }
    } catch (err) {
      setError(err.message || 'Could not change notifications.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="profile-action-item notif-row">
      <span>🔔 Notifications</span>
      <button type="button" className="notif-btn" onClick={toggle} disabled={busy}>
        {busy ? '...' : on ? 'Turn off' : 'Turn on'}
      </button>
      {error && <p className="notif-error">{error}</p>}
    </div>
  );
}