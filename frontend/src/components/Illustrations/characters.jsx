// The drawing used on the sign-in and sign-up pages. It is decoration, so the
// page hides it from screen readers.
import React from "react";
import "./Illustrations.css";

const INK = "#1b2333";

const Placed = ({ x = 0, y = 0, scale = 1, tilt = 0, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale})`}>
    {children}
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
