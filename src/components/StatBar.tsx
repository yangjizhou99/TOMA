"use client"

interface StatBarProps {
  label: 'Hunger' | 'Hygiene' | 'Fun' | 'Energy';
  value: number;              // 0..100
  testId?: string;            // e.g. "stat-hunger"
}

export function StatBar({ label, value, testId }: StatBarProps) {
  return (
    <div className="mb-2">
      <div className="flex justify-between">
        <span>{label}</span>
        <span>{Math.round(value)}%</span>
      </div>
      <div 
        className="h-3 rounded-2xl bg-slate-200"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value)}
      >
        <div 
          className="h-3 rounded-2xl bg-blue-500" 
          style={{ width: `${value}%` }}
        />
      </div>
      <span data-testid={`${testId}-value`} className="sr-only">
        {Math.round(value)}
      </span>
    </div>
  )
}
