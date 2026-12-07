/**
 * Pure-CSS confetti burst for the registration success screen.
 * Deterministic piece layout (no runtime randomness), transform/opacity
 * only, clipped to the success card. Disabled automatically under
 * prefers-reduced-motion via the global override.
 */
const COLORS = ["#FF8A1F", "#2B2D5C", "#27734D", "#A34800", "#9C9EC4"];

const PIECES = Array.from({ length: 18 }, (_, i) => ({
  x: `${4 + i * 5.4}%`,
  c: COLORS[i % COLORS.length],
  s: `${6 + (i % 3) * 2}px`,
  d: `${1.5 + (i % 4) * 0.25}s`,
  delay: `${(i % 6) * 0.07}s`,
  sway: `${((i * 37) % 80) - 40}px`,
  r: i % 4 === 0 ? "50%" : "2px",
}));

export function ConfettiBurst() {
  return (
    <div className="confetti-field" aria-hidden="true">
      {PIECES.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={
            {
              "--x": p.x,
              "--c": p.c,
              "--s": p.s,
              "--d": p.d,
              "--delay": p.delay,
              "--sway": p.sway,
              "--r": p.r,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
