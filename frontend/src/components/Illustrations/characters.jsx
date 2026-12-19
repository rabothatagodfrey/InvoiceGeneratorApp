// The drawings used before sign-in. Each is an SVG group placed at x, y, so a
// scene can combine several. They are decoration: scenes hide them from
// screen readers.
import React from "react";
import "./Illustrations.css";

const INK = "#1b2333";

const Placed = ({
  x = 0,
  y = 0,
  scale = 1,
  tilt = 0,
  motion = "",
  children,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale})`}>
    <g className={`character ${motion}`}>{children}</g>
  </g>
);

const Eyes = ({ x, y, gap = 34, size = 9 }) => (
  <g className="character-eyes">
    {[x - gap / 2, x + gap / 2].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={y} r={size} fill="white" />
        <circle cx={cx + size * 0.25} cy={y} r={size * 0.55} fill={INK} />
      </g>
    ))}
  </g>
);

const Smile = ({ x, y, width = 22, color = INK }) => (
  <path
    d={`M${x - width / 2} ${y} q${width / 2} ${width * 0.6} ${width} 0`}
    fill="none"
    stroke={color}
    strokeWidth="5"
    strokeLinecap="round"
  />
);

// A sheet of paper with a folded corner. 180 x 220.
export const InvoiceSheet = (props) => (
  <Placed {...props}>
    <path
      d="M24 0 H132 L180 48 V196 a24 24 0 0 1 -24 24 H24 a24 24 0 0 1 -24 -24 V24 a24 24 0 0 1 24 -24 Z"
      fill="#3f74ff"
    />
    <path d="M132 0 L180 48 H150 a18 18 0 0 1 -18 -18 Z" fill="#a9c3ff" />
    <Eyes x={82} y={74} gap={46} size={13} />
    <Smile x={82} y={100} width={28} />
    <rect x="28" y="140" width="84" height="10" rx="5" fill="#a9c3ff" />
    <rect x="28" y="160" width="60" height="10" rx="5" fill="#a9c3ff" />
    <rect x="104" y="182" width="52" height="18" rx="9" fill="#ffc043" />
  </Placed>
);

// 100 x 100.
export const RandCoin = (props) => (
  <Placed {...props}>
    <circle cx="50" cy="50" r="50" fill="#ffc043" />
    <circle cx="50" cy="50" r="38" fill="#ffd67d" />
    <path
      d="M39 70 V32 h13 a11 11 0 0 1 0 22 H39 M52 54 L64 70"
      fill="none"
      stroke="#a86500"
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Placed>
);

// 120 x 150.
export const Calculator = (props) => (
  <Placed {...props}>
    <rect width="120" height="150" rx="22" fill="#17b59a" />
    <rect x="16" y="16" width="88" height="46" rx="12" fill="#0c6f60" />
    <Eyes x={60} y={39} gap={34} size={9} />
    {[0, 1, 2].map((column) =>
      [0, 1].map((row) => (
        <rect
          key={`${column}-${row}`}
          x={16 + column * 32}
          y={78 + row * 30}
          width="24"
          height="22"
          rx="8"
          fill={column === 2 ? "#ffc043" : "#b5efe3"}
        />
      )),
    )}
  </Placed>
);

// A loaded pickup truck. 290 x 165.
export const Bakkie = (props) => (
  <Placed {...props}>
    <rect x="24" y="22" width="62" height="56" rx="8" fill="#ffc043" />
    <rect x="50" y="22" width="10" height="56" fill="#a86500" opacity="0.35" />
    <rect x="80" y="42" width="46" height="36" rx="8" fill="#b7a3ff" />
    <path
      d="M132 78 V24 a14 14 0 0 1 14 -14 h44 a20 20 0 0 1 17 9 l31 49 34 9 a16 16 0 0 1 12 15 v30 a12 12 0 0 1 -12 12 H18 a12 12 0 0 1 -12 -12 V84 a8 8 0 0 1 8 -8 Z"
      fill="#ff7597"
    />
    <path d="M150 28 h34 a10 10 0 0 1 9 5 l20 34 h-63 Z" fill="#e2f0ff" />
    <Eyes x={178} y={50} gap={22} size={8} />
    <rect x="146" y="84" width="22" height="7" rx="3.5" fill="#c23d62" />
    <circle cx="270" cy="92" r="9" fill="#ffe29a" />
    {[66, 222].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy="134" r="29" fill={INK} />
        <circle cx={cx} cy="134" r="12" fill="#dde2ec" />
      </g>
    ))}
  </Placed>
);

// A three-legged cooking pot. 150 x 150.
export const Potjie = (props) => (
  <Placed {...props}>
    <path
      d="M54 22 q-12 -12 0 -24 M82 22 q-12 -12 0 -24"
      fill="none"
      stroke="#c9d0de"
      strokeWidth="8"
      strokeLinecap="round"
    />
    <path
      d="M38 118 L28 146 M75 124 V150 M112 118 L122 146"
      stroke={INK}
      strokeWidth="13"
      strokeLinecap="round"
    />
    <path
      d="M14 52 H136 C150 100 118 134 75 134 C32 134 0 100 14 52 Z"
      fill="#3b4660"
    />
    <rect x="6" y="36" width="138" height="20" rx="10" fill={INK} />
    <Eyes x={75} y={84} gap={40} size={10} />
    <Smile x={75} y={102} width={20} color="white" />
  </Placed>
);

// 40 x 150.
export const Pencil = (props) => (
  <Placed {...props}>
    <path d="M0 110 L20 150 L40 110 Z" fill="#ffe3bd" />
    <path d="M13 136 L20 150 L27 136 Z" fill={INK} />
    <rect y="24" width="40" height="88" fill="#9d85ff" />
    <rect x="14" y="24" width="12" height="88" fill="#b7a3ff" />
    <path
      d="M0 26 V14 a14 14 0 0 1 14 -14 h12 a14 14 0 0 1 14 14 V26 Z"
      fill="#ff7597"
    />
  </Placed>
);

// A wide-toothed comb. 90 x 110.
export const Comb = (props) => (
  <Placed {...props}>
    <rect width="90" height="42" rx="18" fill="#ffc043" />
    {[4, 22, 40, 58, 76].map((x) => (
      <rect key={x} x={x} y="24" width="10" height="86" rx="5" fill="#ffc043" />
    ))}
    <circle cx="45" cy="20" r="7" fill="#a86500" opacity="0.4" />
  </Placed>
);

export const Confetti = ({ pieces }) =>
  pieces.map(([x, y, color, shape]) =>
    shape === "dot" ? (
      <circle key={`${x}-${y}`} cx={x} cy={y} r="8" fill={color} />
    ) : (
      <path
        key={`${x}-${y}`}
        d={`M${x} ${y} q9 -16 18 0 t18 0`}
        fill="none"
        stroke={color}
        strokeWidth="6"
        strokeLinecap="round"
      />
    ),
  );
