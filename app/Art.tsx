import { Braces, Database, ChartColumnIncreasing } from "lucide-react";

export function Mark({ brand }: { brand: string }) {
  return (
    <span className="mark">
      {brand}
      <i>.</i>
    </span>
  );
}
export function Github({ size = 24 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12 .6a11.7 11.7 0 0 0-3.7 22.8c.58.11.8-.25.8-.56v-2.2c-3.26.7-3.95-1.38-3.95-1.38-.53-1.34-1.3-1.7-1.3-1.7-1.06-.73.08-.71.08-.71 1.18.08 1.79 1.2 1.79 1.2 1.04 1.8 2.75 1.28 3.42.98.1-.76.41-1.28.75-1.57-2.59-.3-5.32-1.3-5.32-5.8 0-1.28.46-2.33 1.2-3.14-.12-.3-.52-1.49.11-3.1 0 0 .98-.32 3.22 1.2a11 11 0 0 1 5.86 0c2.24-1.52 3.22-1.2 3.22-1.2.63 1.61.23 2.8.11 3.1.75.81 1.2 1.86 1.2 3.15 0 4.5-2.73 5.49-5.34 5.78.42.37.8 1.08.8 2.18v3.21c0 .31.21.68.8.56A11.7 11.7 0 0 0 12 .6Z" />
    </svg>
  );
}
export function Linkedin() {
  return (
    <svg
      aria-hidden="true"
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M3 1h18a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2Zm1.35 8.35H7.6V20H4.35zM5.99 4a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8Zm3.8 5.35V20h3.26v-5.25c0-1.4.26-2.77 2.02-2.77 1.73 0 1.76 1.6 1.76 2.87V20h3.27v-5.84c0-2.86-.61-5.06-3.96-5.06-1.6 0-2.66.88-3.1 1.7H13V9.35Z"
      />
    </svg>
  );
}

export function ToolLogo({ name }: { name: string }) {
  const id = name.toLowerCase().trim();
  if (id === "github") return <Github size={31} />;
  if (id === "sql" || id === "mysql")
    return (
      <Database size="32" strokeWidth="2" color="#2d8cce" fill="#2d8cce22" />
    );
  if (id === "python")
    return (
      <svg viewBox="0 0 36 36" width="35" height="35">
        <path
          fill="#3876a9"
          fillRule="evenodd"
          d="M17.5 1C10 1 9 3 9 6.7V10h9v1.3H5.7C2 11.3 1 16 1 19s.6 7.1 5 7.1h2v-3.4c0-3.4 2.2-5.5 5.8-5.5h8.6c3.3 0 4.7-2 4.7-5V6c0-3.4-2.6-5-9.6-5Zm-5 3.3a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Z"
        />
        <path
          transform="rotate(180 18 18)"
          fill="#ffcb3b"
          fillRule="evenodd"
          d="M17.5 1C10 1 9 3 9 6.7V10h9v1.3H5.7C2 11.3 1 16 1 19s.6 7.1 5 7.1h2v-3.4c0-3.4 2.2-5.5 5.8-5.5h8.6c3.3 0 4.7-2 4.7-5V6c0-3.4-2.6-5-9.6-5Zm-5 3.3a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Z"
        />
      </svg>
    );
  if (id === "excel" || id === "microsoft excel")
    return (
      <svg viewBox="0 0 36 36" width="35" height="35">
        <rect x="10" y="3" width="24" height="30" rx="2" fill="#1a7648" />
        <path fill="#39b37b" d="M10 5a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v6H10Z" />
        <path d="M10 11h24v7H10z" fill="#20a56a" />
        <path fill="#0002" d="M10 3h12v30H10z" />
        <rect x="1" y="9" width="19" height="19" rx="2" fill="#10683b" />
        <path d="m7.2 13 6.4 11m0-11L7.2 24" stroke="white" strokeWidth="2.4" />
      </svg>
    );
  if (id.replaceAll(" ", "") === "powerbi")
    return (
      <svg viewBox="0 0 36 36" width="35" height="35">
        {["#e19c00", "#efbb13", "#ffd647"].map((color, i) => (
          <rect
            key={i}
            x={4 + 9 * i}
            y={16 - 7 * i}
            height={17 + 7 * i}
            width="11.5"
            fill={color}
            rx="2"
          />
        ))}
      </svg>
    );
  if (id === "pandas")
    return (
      <svg viewBox="0 0 34 36" width="32" height="34">
        <path
          stroke="var(--panda)"
          strokeWidth="4.5"
          d="M4 9v19M12 2v9m0 8v9m9-20v9m0 8v9m8-26v19"
        />
        <path stroke="#f8bf0f" strokeWidth="4.5" d="M12 12v6" />
        <path stroke="#e30056" strokeWidth="4.5" d="M21 18v6" />
      </svg>
    );
  return id.includes("data") ? <ChartColumnIncreasing /> : <Braces />;
}

export function Portrait({ photo, name }: { photo: string; name: string }) {
  const cut = photo === "/files/portrait.webp";
  return (
    <div className="hero-art">
      <div className="halftone" aria-hidden="true" />
      <svg
        className="art-layer back"
        viewBox="0 0 560 550"
        fill="none"
        aria-hidden="true"
      >
        <ellipse
          cx="280"
          cy="283"
          rx="295"
          ry="92"
          transform="rotate(-21 280 283)"
          stroke="currentColor"
          strokeWidth="1.55"
        />
        <path
          d="M85 106q0 25-24 25 24 0 24 26 1-26 24-26-24 0-24-25Z"
          fill="currentColor"
        />
        <path
          d="M115 93q0 12-11 12 11 0 11 13 1-13 12-13-12 0-12-12Z"
          fill="var(--accent)"
        />
        <path
          d="M422 76q12-19 13-29m6 47q13-12 32-20m-20 38 28-2"
          stroke="var(--accent)"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>
      <div className="disc" />
      {photo ? (
        <div className={cut ? "cutout" : "normal-photo"}>
          <img src={photo} alt={name} fetchPriority="high" />
        </div>
      ) : (
        <span className="blank-photo">
          {name
            .split(" ")
            .map((n) => n[0])
            .join("")}
        </span>
      )}
      <svg
        className="art-layer front"
        viewBox="0 0 560 550"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <clipPath id="circle">
            <circle cx="280" cy="301.5" r="215.5" />
          </clipPath>
        </defs>
        <g transform="rotate(-21 280 283)">
          <path
            d="M-15 283a295 92 0 0 0 590 0"
            stroke="currentColor"
            strokeWidth="1.7"
          />
        </g>
        <g clipPath="url(#circle)">
          <path
            transform="rotate(-21 280 283)"
            d="M-15 283a295 92 0 0 0 590 0"
            stroke="white"
            strokeWidth="1.8"
          />
        </g>
        <g className="stars">
          <path
            d="M466 358c0 32-11 45-41 45 30 0 41 13 41 45 0-32 12-45 42-45-30 0-42-13-42-45Z"
            fill="var(--ink)"
            stroke="var(--paper)"
            strokeWidth="3"
          />
          <path
            d="M508 349q0 18-17 18 17 0 17 18 0-18 17-18-17 0-17-18Z"
            fill="var(--accent)"
          />
        </g>
        <circle
          cx="36.5"
          cy="417"
          r="9.5"
          fill="var(--accent)"
          stroke="var(--paper)"
          strokeWidth="2.5"
        />
        <circle
          cx="526"
          cy="155"
          r="7"
          fill="var(--ink)"
          stroke="var(--paper)"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}
