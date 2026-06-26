import React from 'react';

export const SkeletonLine = ({ width = 'w-full', height = 'h-4' }) => (
  <div className={`${width} ${height} shimmer rounded-lg`} />
);

export const SkeletonCard = ({ lines = 3 }) => (
  <div className="card p-6 space-y-4">
    <SkeletonLine width="w-1/3" height="h-5" />
    {Array.from({ length: lines }).map((_, i) => (
      <SkeletonLine key={i} width={i === lines - 1 ? 'w-2/3' : 'w-full'} />
    ))}
  </div>
);

export const SkeletonDashboard = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="card p-5 space-y-3">
          <SkeletonLine width="w-1/2" height="h-3" />
          <SkeletonLine width="w-2/3" height="h-7" />
        </div>
      ))}
    </div>
    <SkeletonCard lines={4} />
  </div>
);

export const SkeletonAnalysis = () => (
  <div className="space-y-4">
    <div className="card p-8 flex flex-col items-center gap-4">
      <div className="w-32 h-32 shimmer rounded-full" />
      <SkeletonLine width="w-24" height="h-6" />
      <SkeletonLine width="w-64" height="h-4" />
    </div>
    <div className="grid md:grid-cols-2 gap-4">
      <SkeletonCard lines={3} />
      <SkeletonCard lines={3} />
    </div>
  </div>
);

export default SkeletonCard;
