interface IconProps {
  className?: string;
}

/** Compact multiplayer-cursor swarm icon for navbar & HUD triggers. */
export function SwarmTriggerIcon({ className = 'h-4 w-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M3.5 2.5L13.5 7.2L8.9 9.1L7 13.7L3.5 2.5Z"
        fill="currentColor"
      />
      <path
        d="M11.5 11.2L17.5 14L14.8 15.1L13.7 17.8L11.5 11.2Z"
        fill="currentColor"
        opacity="0.6"
      />
      <circle cx="15.5" cy="4.5" r="1.5" fill="currentColor" opacity="0.75" />
    </svg>
  );
}

/** Figma-style multiplayer cursor arrow SVG. */
export function CursorArrowSvg({
  color,
  crosshair = false,
}: {
  color: string;
  crosshair?: boolean;
}) {
  if (crosshair) {
    return (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <circle cx="10" cy="10" r="8" fill="white" fillOpacity="0.92" />
        <path
          d="M10 3.5V16.5M3.5 10H16.5"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="10" cy="10" r="2.2" fill={color} />
      </svg>
    );
  }

  return (
    <svg
      width="20"
      height="22"
      viewBox="0 0 20 22"
      fill="none"
      aria-hidden="true"
      className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.28)]"
    >
      <path
        d="M2.2 1.8L17.2 9.4L10.3 11.7L7.6 18.6L2.2 1.8Z"
        fill={color}
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
