"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

export function NavigationProgress() {
  const pathname = usePathname();
  const previousPath = useRef(pathname);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const safetyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  const finish = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    if (safetyTimer.current) clearTimeout(safetyTimer.current);
    timer.current = null;
    safetyTimer.current = null;
    setProgress(100);
    window.setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 250);
  }, []);

  const start = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    if (safetyTimer.current) clearTimeout(safetyTimer.current);
    setVisible(true);
    setProgress((value) => Math.max(value, 8));
    timer.current = setInterval(() => {
      setProgress((value) => Math.min(value + Math.max(1, (90 - value) * 0.08), 90));
    }, 160);
    safetyTimer.current = setTimeout(finish, 12000);
  }, [finish]);

  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname;
      finish();
    }
  }, [finish, pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.href === window.location.href) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      start();
    };
    const onSubmit = (event: SubmitEvent) => {
      const form = event.target;
      if (form instanceof HTMLFormElement && (!form.target || form.target === "_self")) start();
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
      if (timer.current) clearInterval(timer.current);
      if (safetyTimer.current) clearTimeout(safetyTimer.current);
    };
  }, [start]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 top-0 z-100 h-0.75 transition-opacity duration-200 ${visible ? "opacity-100" : "opacity-0"}`}
    >
      <div
        className="h-full bg-gold shadow-[0_0_12px_rgba(227,196,122,0.9)] transition-[width] duration-200 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
