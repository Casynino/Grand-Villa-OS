"use client";

import { useEffect } from "react";

/**
 * Marks the page root while a staff screen is open: pop-ups and menus are drawn outside the shell, and the staff
 * rules in globals.css (touch behaviour, tighter corners, paper colours) hang on this mark.
 */
export function StaffRoot() {
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.staff = "1";
    return () => { delete root.dataset.staff; };
  }, []);
  return null;
}
