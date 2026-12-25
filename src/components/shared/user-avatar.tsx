"use client";

import { useState } from "react";

/**
 * Avatar with initials fallback. Google profile images (lh3.googleusercontent.com)
 * reject requests carrying a Referer header, so `referrerPolicy="no-referrer"`
 * is required for them to load; any load failure falls back to initials.
 */
export function UserAvatar({
  image,
  name,
  className = "h-8 w-8 text-xs",
}: {
  image?: string | null;
  name?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const initials =
    (name ?? "")
      .split(" ")
      .filter(Boolean)
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U";

  if (image && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt=""
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className={`${className} rounded-full object-cover`}
      />
    );
  }
  return (
    <span
      className={`flex items-center justify-center rounded-full bg-primary font-bold text-primary-foreground ${className}`}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}
