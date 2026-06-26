import React from 'react';
import { AlertTriangle, CheckCircle, AlertCircle, XCircle } from 'lucide-react';

const configs = {
  Low: {
    icon: CheckCircle,
    className: 'bg-success-50 text-success-700 border border-success-100',
  },
  Medium: {
    icon: AlertCircle,
    className: 'bg-warning-50 text-warning-600 border border-warning-100',
  },
  High: {
    icon: AlertTriangle,
    className: 'bg-orange-50 text-orange-700 border border-orange-100',
  },
  Critical: {
    icon: XCircle,
    className: 'bg-danger-50 text-danger-700 border border-danger-100',
  },
};

export default function RiskBadge({ level, size = 'md' }) {
  const config = configs[level] || configs.Medium;
  const Icon = config.icon;

  const sizes = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3 py-1.5 gap-2',
  };

  const iconSizes = { sm: 10, md: 12, lg: 14 };

  return (
    <span className={`inline-flex items-center rounded-full font-semibold ${config.className} ${sizes[size]}`}>
      <Icon style={{ width: iconSizes[size], height: iconSizes[size] }} />
      {level} Risk
    </span>
  );
}
