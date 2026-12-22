"use client";

import { useEffect } from "react";
import { logout, touchAdminActivity } from "@/app/admin/actions";

const IDLE_LIMIT = 10 * 60 * 1000;
const ACTIVITY_THROTTLE = 30 * 1000;

export function IdleTimeout() {
  useEffect(() => {
    let lastActivityAt = Date.now();
    let lastServerSyncAt = 0;
    let expired = false;

    const expireSession = () => {
      if (expired) return;
      expired = true;
      void logout();
    };

    const recordActivity = () => {
      if (expired) return;
      const now = Date.now();
      if (now - lastActivityAt >= IDLE_LIMIT) {
        expireSession();
        return;
      }
      lastActivityAt = now;
      if (now - lastServerSyncAt >= ACTIVITY_THROTTLE) {
        lastServerSyncAt = now;
        void touchAdminActivity();
      }
    };

    const activityEvents: (keyof WindowEventMap)[] = [
      "pointerdown",
      "keydown",
      "scroll",
      "touchstart",
    ];
    activityEvents.forEach((eventName) =>
      window.addEventListener(eventName, recordActivity, { passive: true }),
    );

    const interval = window.setInterval(() => {
      if (Date.now() - lastActivityAt >= IDLE_LIMIT) expireSession();
    }, 1000);

    return () => {
      activityEvents.forEach((eventName) =>
        window.removeEventListener(eventName, recordActivity),
      );
      window.clearInterval(interval);
    };
  }, []);

  return null;
}
