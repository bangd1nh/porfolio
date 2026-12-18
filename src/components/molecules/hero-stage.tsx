/** Dotted projection of the particle atom for first paint and low-motion visits. */
export function HeroStage() {
  return (
    <svg
      aria-hidden
      className="orbital-sketch pointer-events-none block"
      viewBox="-160 -160 320 320"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeDasharray="0.25 3"
    >
      <g transform="rotate(26)">
        {Array.from({ length: 33 }, (_, i) => {
          const latitude = (i - 16) / 17
          const radius = 64 * Math.sqrt(1 - latitude ** 2)
          return (
            <ellipse
              key={i}
              cy={latitude * 60}
              rx={radius}
              ry={radius * 0.35}
              strokeDashoffset={i * 0.7}
              opacity={0.45 + 0.45 * Math.abs(latitude)}
            />
          )
        })}
      </g>
      {[-28, 32, 92].map((angle, i) => (
        <g
          key={angle}
          transform={`rotate(${angle})`}
          className={i === 1 ? "text-blue-800 dark:text-sky-300" : undefined}
        >
          <ellipse rx="138" ry="52" strokeWidth="1.4" />
          <ellipse rx="141" ry="55" opacity="0.5" strokeDashoffset="1.5" />
          <circle cx={i === 2 ? -138 : 138} r="3" fill="currentColor" stroke="none" />
        </g>
      ))}
    </svg>
  )
}
