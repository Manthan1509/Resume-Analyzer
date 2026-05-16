import React, { useEffect, useRef } from 'react';

// Animated circular progress gauge for ATS score
export default function ScoreGauge({ score }) {
  const circleRef = useRef(null);
  const radius = 45;
  const circumference = 2 * Math.PI * radius; // ≈ 283

  const getScoreColor = (s) => {
    if (s >= 75) return { stroke: '#10b981', text: 'text-emerald-600', label: 'Strong Match', bg: 'bg-emerald-50' };
    if (s >= 50) return { stroke: '#f59e0b', text: 'text-amber-600', label: 'Moderate Match', bg: 'bg-amber-50' };
    return { stroke: '#ef4444', text: 'text-red-500', label: 'Weak Match', bg: 'bg-red-50' };
  };

  const config = getScoreColor(score);
  const offset = circumference - (score / 100) * circumference;

  useEffect(() => {
    if (circleRef.current) {
      circleRef.current.style.setProperty('--target-offset', offset);
      circleRef.current.style.strokeDashoffset = circumference; // start from 0
      requestAnimationFrame(() => {
        circleRef.current.style.transition = 'stroke-dashoffset 1.2s ease-out';
        circleRef.current.style.strokeDashoffset = offset;
      });
    }
  }, [score, offset, circumference]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        <svg width="120" height="120" viewBox="0 0 120 120">
          {/* Background track */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="10"
          />
          {/* Score arc */}
          <circle
            ref={circleRef}
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={config.stroke}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference}
            transform="rotate(-90 60 60)"
          />
        </svg>
        {/* Score text in center */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-2xl font-bold ${config.text}`}>{score}</span>
          <span className="text-xs text-slate-400">/ 100</span>
        </div>
      </div>

      <span className={`text-xs font-medium px-3 py-1 rounded-full ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    </div>
  );
}
