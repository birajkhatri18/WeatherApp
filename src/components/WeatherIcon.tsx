import { useId, type CSSProperties } from "react";
import type { WeatherIconName } from "../lib/weather";

interface WeatherIconProps {
  name: WeatherIconName;
  className?: string;
  /** When set, the icon is exposed as an image with this accessible name. */
  title?: string;
}

type IdFn = (name: string) => string;

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */

function Sun({
  x,
  y,
  r = 22,
  id,
}: {
  x: number;
  y: number;
  r?: number;
  id: IdFn;
}) {
  const rays = 8;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r * 2.35} fill={`url(#${id("sunGlow")})`} className="wx-pulse" />
      <g className="wx-spin">
        {Array.from({ length: rays }, (_, i) => (
          <line
            key={i}
            x1="0"
            y1={-(r + 6)}
            x2="0"
            y2={-(r + 13)}
            stroke="#ffe08a"
            strokeWidth="4.5"
            strokeLinecap="round"
            transform={`rotate(${(360 / rays) * i})`}
          />
        ))}
      </g>
      <circle r={r} fill={`url(#${id("sunCore")})`} />
    </g>
  );
}

function Moon({
  x,
  y,
  r = 24,
  id,
}: {
  x: number;
  y: number;
  r?: number;
  id: IdFn;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 22})`}>
      <circle r={40} fill={`url(#${id("moonGlow")})`} className="wx-pulse" />
      <g mask={`url(#${id("moonMask")})`}>
        <circle r={22} fill={`url(#${id("moonCore")})`} />
      </g>
    </g>
  );
}

function Sparkle({
  x,
  y,
  s = 1,
  delay = 0,
}: {
  x: number;
  y: number;
  s?: number;
  delay?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M0 -6 Q0.8 -0.8 6 0 Q0.8 0.8 0 6 Q-0.8 0.8 -6 0 Q-0.8 -0.8 0 -6 Z"
        fill="#ffffff"
        className="wx-twinkle"
        style={{ animationDelay: `${delay}s` }}
      />
    </g>
  );
}

function Cloud({
  x,
  y,
  s = 1,
  fill,
  className,
  style,
}: {
  x: number;
  y: number;
  s?: number;
  fill: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className={className} style={style}>
        <circle cx="-23" cy="-5" r="20" fill={fill} />
        <circle cx="1" cy="-18" r="25" fill={fill} />
        <circle cx="27" cy="-5" r="18" fill={fill} />
        <rect x="-43" y="-8" width="88" height="23" rx="11.5" fill={fill} />
        <ellipse cx="-2" cy="-24" rx="22" ry="9" fill="#ffffff" opacity="0.3" />
      </g>
    </g>
  );
}

function Drop({
  x,
  y,
  delay = 0,
  len = 9,
  stroke = "#7dd3fc",
  width = 4.5,
}: {
  x: number;
  y: number;
  delay?: number;
  len?: number;
  stroke?: string;
  width?: number;
}) {
  return (
    <line
      x1={x}
      y1={y}
      x2={x - len * 0.28}
      y2={y + len}
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      className="wx-drop"
      style={{ animationDelay: `${delay}s` }}
    />
  );
}

function Flake({
  x,
  y,
  delay = 0,
  s = 1,
}: {
  x: number;
  y: number;
  delay?: number;
  s?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="wx-snow" style={{ animationDelay: `${delay}s` }}>
        <path
          d="M-5 0 H5 M0 -5 V5 M-3.6 -3.6 L3.6 3.6 M3.6 -3.6 L-3.6 3.6"
          stroke="#e0f2fe"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Icon variants                                                       */
/* ------------------------------------------------------------------ */

function renderIcon(name: WeatherIconName, id: IdFn) {
  const light = `url(#${id("cloudLight")})`;
  const cool = `url(#${id("cloudCool")})`;
  const dark = `url(#${id("cloudDark")})`;

  switch (name) {
    case "clear-day":
      return (
        <>
          <Sun x={64} y={62} r={25} id={id} />
          <Sparkle x={104} y={104} s={0.7} delay={0.4} />
        </>
      );

    case "clear-night":
      return (
        <>
          <Moon x={62} y={64} r={28} id={id} />
          <Sparkle x={102} y={34} s={0.95} delay={0.2} />
          <Sparkle x={30} y={44} s={0.7} delay={1.1} />
          <Sparkle x={100} y={98} s={0.6} delay={1.8} />
          <Sparkle x={26} y={94} s={0.55} delay={0.6} />
        </>
      );

    case "partly-day":
      return (
        <>
          <Sun x={86} y={42} r={17} id={id} />
          <Cloud x={54} y={84} s={1} fill={light} className="wx-drift" />
        </>
      );

    case "partly-night":
      return (
        <>
          <Moon x={88} y={42} r={20} id={id} />
          <Sparkle x={106} y={22} s={0.6} delay={0.3} />
          <Sparkle x={28} y={30} s={0.6} delay={1.2} />
          <Cloud x={54} y={84} s={1} fill={cool} className="wx-drift" />
        </>
      );

    case "cloudy":
      return (
        <>
          <Cloud
            x={84}
            y={66}
            s={0.74}
            fill={cool}
            className="wx-drift-back"
          />
          <Cloud x={54} y={84} s={1.05} fill={light} className="wx-drift" />
        </>
      );

    case "fog":
      return (
        <>
          <Cloud x={64} y={54} s={1} fill={cool} className="wx-drift" />
          <g stroke="#dbeafe" strokeWidth="5" strokeLinecap="round" fill="none">
            <line x1="26" y1="86" x2="102" y2="86" className="wx-fog" />
            <line
              x1="36"
              y1="98"
              x2="92"
              y2="98"
              className="wx-fog"
              style={{ animationDelay: "0.6s" }}
            />
            <line
              x1="22"
              y1="110"
              x2="106"
              y2="110"
              className="wx-fog"
              style={{ animationDelay: "1.2s" }}
            />
          </g>
        </>
      );

    case "drizzle":
      return (
        <>
          <Cloud x={64} y={54} s={1.02} fill={cool} className="wx-drift" />
          <Drop x={46} y={86} delay={0} len={6} width={4} />
          <Drop x={64} y={90} delay={0.45} len={6} width={4} />
          <Drop x={82} y={86} delay={0.9} len={6} width={4} />
        </>
      );

    case "rain":
      return (
        <>
          <Cloud x={64} y={52} s={1.05} fill={cool} className="wx-drift" />
          <Drop x={44} y={84} delay={0} />
          <Drop x={60} y={86} delay={0.4} />
          <Drop x={76} y={84} delay={0.8} />
          <Drop x={92} y={86} delay={0.2} />
        </>
      );

    case "snow":
      return (
        <>
          <Cloud x={64} y={52} s={1.05} fill={light} className="wx-drift" />
          <Flake x={44} y={92} delay={0} />
          <Flake x={64} y={88} delay={0.7} s={1.15} />
          <Flake x={84} y={94} delay={1.4} s={0.95} />
          <Flake x={54} y={102} delay={2} s={0.8} />
        </>
      );

    case "thunder":
      return (
        <>
          <Cloud x={64} y={50} s={1.1} fill={dark} />
          <Drop x={38} y={80} delay={0.2} len={8} stroke="#93c5fd" />
          <Drop x={92} y={80} delay={0.7} len={8} stroke="#93c5fd" />
          <path
            d="M68 68 L52 94 L64 94 L56 116 L82 86 L69 86 L78 68 Z"
            fill={`url(#${id("bolt")})`}
            className="wx-bolt"
          />
        </>
      );
  }
}

/* ------------------------------------------------------------------ */
/* Public component                                                    */
/* ------------------------------------------------------------------ */

export function WeatherIcon({ name, className = "", title }: WeatherIconProps) {
  const raw = useId();
  const uid = raw.replace(/[^a-zA-Z0-9]/g, "");
  const id: IdFn = (n) => `${uid}-${n}`;

  return (
    <svg
      viewBox="0 0 128 128"
      className={`wx-anim ${className}`}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <radialGradient id={id("sunGlow")}>
          <stop offset="0%" stopColor="#ffd978" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#ffd978" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("sunCore")} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#fff8dc" />
          <stop offset="55%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#f59e0b" />
        </radialGradient>
        <radialGradient id={id("moonGlow")}>
          <stop offset="0%" stopColor="#dbeafe" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#dbeafe" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id("moonCore")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#c7d7f2" />
        </linearGradient>
        <linearGradient
          id={id("cloudLight")}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="-46"
          x2="0"
          y2="16"
        >
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#c9dcf3" />
        </linearGradient>
        <linearGradient
          id={id("cloudCool")}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="-46"
          x2="0"
          y2="16"
        >
          <stop offset="0%" stopColor="#f1f7ff" />
          <stop offset="100%" stopColor="#a9c3e3" />
        </linearGradient>
        <linearGradient
          id={id("cloudDark")}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="-46"
          x2="0"
          y2="16"
        >
          <stop offset="0%" stopColor="#8fa2c0" />
          <stop offset="100%" stopColor="#4e5f80" />
        </linearGradient>
        <linearGradient id={id("bolt")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <mask id={id("moonMask")}>
          <rect x="-30" y="-30" width="60" height="60" fill="white" />
          <circle cx="13" cy="-5" r="20" fill="black" />
        </mask>
      </defs>
      {renderIcon(name, id)}
    </svg>
  );
}
