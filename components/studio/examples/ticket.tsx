"use client";

// Adapted from the tilt interaction in Flourish UI’s Admit One ticket.
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useId } from "react";

export function LakeTicket({
  sunrise = false,
  tilt = 12,
  stiffness = 230,
  damping = 21,
  replay = 0,
} = {}) {
  const x = useMotionValue(0),
    y = useMotionValue(0);
  const rotateX = useSpring(x, { stiffness, damping });
  const rotateY = useSpring(y, { stiffness, damping });
  const reduce = useReducedMotion();
  const mask = useId().replace(/:/g, "");
  const art = sunrise ? "/dal-lake-morning-compact.webp" : "/dal-lake-compact.webp";
  return (
    <motion.div
      style={{ width: "100%", maxWidth: 434, margin: "auto", perspective: 1200 }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType === "touch") return;
        const box = e.currentTarget.getBoundingClientRect();
        y.set(((e.clientX - box.left) / box.width - 0.5) * 2 * tilt);
        x.set(-((e.clientY - box.top) / box.height - 0.5) * 2 * tilt);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      <motion.div
        key={replay}
        initial={!reduce && replay ? { rotateY: -tilt, rotateX: tilt / 2, scale: 0.94 } : false}
        animate={{ rotateX: 0, rotateY: 0, scale: 1 }}
        transition={{ type: "spring", stiffness, damping }}
        style={{ perspective: 1200 }}
      >
        <motion.svg
          viewBox="0 0 452 176"
          role="img"
          aria-label={
            "Dal Lake, one passenger, " + (sunrise ? "sunrise, 6:15 am" : "sunset, 6:30 pm")
          }
          style={{
            display: "block",
            width: "100%",
            rotateX: reduce ? 0 : rotateX,
            rotateY: reduce ? 0 : rotateY,
            filter: "drop-shadow(0 10px 12px #0003)",
          }}
        >
          <defs>
            <mask id={mask}>
              <rect width="452" height="176" rx="12" fill="white" />
              {[0, 176].map((cy) => (
                <circle key={cy} cx="364" cy={cy} r="10" fill="black" />
              ))}
            </mask>
          </defs>
          <g mask={"url(#" + mask + ")"}>
            <rect width="452" height="176" fill={sunrise ? "#f6e6ce" : "#d6deff"} />
            <image href={art} width="355" height="119" preserveAspectRatio="xMidYMid slice" />
            <rect width="355" height="119" fill="#061234" opacity={sunrise ? 0.4 : 0.14} />
            <text
              x="17"
              y="38"
              fontFamily="Georgia,serif"
              fontStyle="italic"
              fontSize="33"
              fill="white"
            >
              Dal Lake
            </text>
            <g fontFamily="system-ui,sans-serif" fontSize="13" fill="#162444">
              <text x="16" y="142" fontWeight="650">
                Srinagar
              </text>
              <text x="16" y="160">
                Shikara ride
              </text>
              <text x="164" y="142" fontWeight="650">
                {sunrise ? "Sunrise" : "Sunset"}
              </text>
              <text x="164" y="160">
                {sunrise ? "6:15 am" : "6:30 pm"}
              </text>
              <text x="282" y="142" fontWeight="650">
                Guests
              </text>
              <text x="282" y="160">
                01
              </text>
              <path d="M364 13V163" stroke="currentColor" color="#637099" strokeDasharray="3 4" />
              <text x="408" y="25" textAnchor="middle" fontWeight="600">
                Admit 1
              </text>
              {Array.from({ length: 32 }, (_, i) => (
                <rect
                  key={i}
                  x="382"
                  y={38 + i * 3.1}
                  width="52"
                  height={[2, 1, 1.5, 0.8, 2.7, 1.1, 1, 2.5, 1][i % 9]}
                />
              ))}
              <text x="408" y="157" textAnchor="middle" fontFamily="monospace">
                {sunrise ? "DL-0615" : "DL-1830"}
              </text>
            </g>
          </g>
        </motion.svg>
      </motion.div>
    </motion.div>
  );
}
