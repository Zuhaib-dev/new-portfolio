export default function PixelTrail() {
  return (
    <svg className="pixels" viewBox="0 0 53 26" aria-hidden="true">
      {[0, 0, 0, 1, 0, 2, 0, 0, 2, 0, 3, 1, 1, 0, 3, 1, 4, 3].map((level, i) =>
        level > 0 ? (
          <rect
            key={i}
            x={(i % 6) * 9}
            y={Math.floor(i / 6) * 9}
            width="7"
            height="7"
            rx="1"
            fill="currentColor"
            fillOpacity={level / 4}
            style={{ transitionDelay: (17 - i) * 11 + "ms" }}
          />
        ) : null,
      )}
    </svg>
  );
}
