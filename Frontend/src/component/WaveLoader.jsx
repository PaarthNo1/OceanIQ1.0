import React from "react";
import OceanLogo from "../Assets/Oceanlogo2.svg";

const NUM_CIRCLES = 10;

function generateWavyCirclePath({
  radius = 70,
  amplitude = 8,
  frequency = 6,
  phase = 0,
  points = 360
} = {}) {
  let d = "";

  for (let i = 0; i <= points; i++) {
    const t = (i / points) * Math.PI * 2;
    const r = radius + amplitude * Math.sin(frequency * t + phase);

    const x = 100 + r * Math.cos(t);
    const y = 100 + r * Math.sin(t);

    d += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
  }

  return d + " Z";
}

const CIRCLE_PATHS = Array.from({ length: NUM_CIRCLES }, (_, i) =>
  generateWavyCirclePath({
    radius: 55 + i * 1.7,
    amplitude: 6 + i * 0.35,
    frequency: 5 + (i % 3),
    phase: i * 0.6
  })
);

const ScribbleLoader = ({ size = 240 }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
        <img
          src={OceanLogo}
          alt="OceanIQ Logo"
          className="absolute w-1/3 h-1/3 object-contain animate-pulse"
          style={{ zIndex: 10 }}
        />
        <svg viewBox="0 0 200 200" className="w-full h-full">

          <defs>
            
            <linearGradient id="waterFlowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#40D5E6">
                <animate attributeName="offset" values="0;1;0" dur="4.5s" repeatCount="indefinite" />
              </stop>

              <stop offset="50%" stopColor="#13B2C9">
                <animate attributeName="offset" values="0.2;0.8;0.2" dur="4.5s" repeatCount="indefinite" />
              </stop>

              <stop offset="100%" stopColor="#007E98">
                <animate attributeName="offset" values="1;0;1" dur="4.5s" repeatCount="indefinite" />
              </stop>
            </linearGradient>
          </defs>

          {CIRCLE_PATHS.map((d, i) => {
            const rotateSpeed = 4 + i * 0.6;
            const clockwise = i % 2 === 0;

            return (
              <path
                key={i}
                d={d}
                fill="none"
                stroke="url(#waterFlowGradient)"
                strokeWidth={2 + i * 0.25}
                opacity={0.55 + i * 0.05}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  from={clockwise ? "0 100 100" : "360 100 100"}
                  to={clockwise ? "360 100 100" : "0 100 100"}
                  dur={`${rotateSpeed}s`}
                  repeatCount="indefinite"
                />
              </path>
            );
          })}

        </svg>
      </div>

      <div className="flex items-end gap-1">
        <span className="text-[#007E98] text-xl font-semibold tracking-wider">Loading</span>
        <span className="flex pb-1.5 gap-1">
          <span className="w-1.5 h-1.5 bg-[#007E98] rounded-full animate-bounce [animation-delay:-0.3s]"></span>
          <span className="w-1.5 h-1.5 bg-[#007E98] rounded-full animate-bounce [animation-delay:-0.15s]"></span>
          <span className="w-1.5 h-1.5 bg-[#007E98] rounded-full animate-bounce"></span>
        </span>
      </div>
    </div>
  );
};

export default ScribbleLoader;
