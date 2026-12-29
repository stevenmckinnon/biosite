"use client";

import { useRef } from "react";
import { allLinks } from "@/lib/stops";
import { SocialLinks } from "./social-links";

/** Every link in one list. A native dialog handles focus and the Escape key. */
export function AllLinks() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        className="corner"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        All links
      </button>
      <dialog ref={dialog} className="all-links" aria-label="All links">
        <button
          type="button"
          className="corner"
          onClick={() => dialog.current?.close()}
        >
          Close
        </button>
        <nav aria-label="All links">
          <ul className="names">
            {allLinks.map(({ label, href }) => (
              <li key={href}>
                <a href={href}>{label}</a>
              </li>
            ))}
          </ul>
          <SocialLinks />
        </nav>
      </dialog>
    </>
  );
}
