import React from 'react';

export const CardSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs animate-pulse space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-200 dark:bg-slate-800" />
              <div className="space-y-2">
                <div className="w-24 h-4 bg-slate-200 dark:bg-slate-800 rounded-md" />
                <div className="w-16 h-3 bg-slate-100 dark:bg-slate-800/60 rounded-md" />
              </div>
            </div>
            <div className="w-14 h-5 bg-slate-100 dark:bg-slate-800/60 rounded-full" />
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="w-full h-3 bg-slate-100 dark:bg-slate-800/60 rounded-md" />
            <div className="w-3/4 h-3 bg-slate-100 dark:bg-slate-800/60 rounded-md" />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="w-20 h-6 bg-slate-100 dark:bg-slate-800/60 rounded-lg" />
            <div className="w-16 h-6 bg-slate-200 dark:bg-slate-800 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const StatBoxSkeleton: React.FC<{ count?: number }> = ({ count = 5 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-center gap-4 animate-pulse"
        >
          <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-800 shrink-0" />
          <div className="space-y-2 flex-1">
            <div className="w-16 h-3 bg-slate-200 dark:bg-slate-800 rounded-md" />
            <div className="w-10 h-6 bg-slate-300 dark:bg-slate-700 rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
};
