import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const getRiskConfig = (score) => {
  if (score >= 71) return { color: '#16A34A', bg: 'bg-success-50', label: 'Low Risk', textColor: 'text-success-700' };
  if (score >= 51) return { color: '#F59E0B', bg: 'bg-warning-50', label: 'Medium Risk', textColor: 'text-warning-600' };
  if (score >= 31) return { color: '#F97316', bg: 'bg-orange-50', label: 'High Risk', textColor: 'text-orange-700' };
  return { color: '#DC2626', bg: 'bg-danger-50', label: 'Critical Risk', textColor: 'text-danger-700' };
};

export default function TrustScoreRing({ score = 0, size = 'md', showLabel = true, animate = true }) {
  const [displayScore, setDisplayScore] = useState(animate ? 0 : score);
  const config = getRiskConfig(score);

  const sizes = {
    sm: { ring: 80, stroke: 6, fontSize: 'text-lg', labelSize: 'text-xs' },
    md: { ring: 120, stroke: 8, fontSize: 'text-2xl', labelSize: 'text-xs' },
    lg: { ring: 160, stroke: 10, fontSize: 'text-4xl', labelSize: 'text-sm' },
  };

  const s = sizes[size];
  const radius = (s.ring - s.stroke * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayScore / 100) * circumference;

  useEffect(() => {
    if (!animate) return;
    let start = null;
    const duration = 1400;
    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(eased * score));
      if (progress < 1) requestAnimationFrame(step);
    };
    const raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [score, animate]);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: s.ring, height: s.ring }}>
        <svg width={s.ring} height={s.ring} className="-rotate-90" style={{ transform: 'rotate(-90deg)' }}>
          {/* Background circle */}
          <circle
            cx={s.ring / 2}
            cy={s.ring / 2}
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={s.stroke}
          />
          {/* Progress circle */}
          <circle
            cx={s.ring / 2}
            cy={s.ring / 2}
            r={radius}
            fill="none"
            stroke={config.color}
            strokeWidth={s.stroke}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: animate ? 'none' : 'stroke-dashoffset 0.3s ease' }}
          />
        </svg>
        {/* Score text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`font-bold ${s.fontSize} text-neutral-900 leading-none`}>{displayScore}</span>
          <span className="text-xs text-neutral-400 font-medium">/ 100</span>
        </div>
      </div>
      {showLabel && (
        <div className={`px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.textColor}`}>
          {config.label}
        </div>
      )}
    </div>
  );
}
