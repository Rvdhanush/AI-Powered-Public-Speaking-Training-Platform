import { useEffect, useState } from 'react';

interface CountdownTimerProps {
  duration: number; // in milliseconds
  isActive: boolean;
  onComplete?: () => void;
}

export function CountdownTimer({ duration, isActive, onComplete }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState(duration);

  useEffect(() => {
    setTimeLeft(duration);
  }, [duration]);

  useEffect(() => {
    if (isActive) {
      setTimeLeft(duration);
    }
  }, [isActive]);

  useEffect(() => {
    if (!isActive || timeLeft <= 0) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        const newTime = prev - 100;
        if (newTime <= 0) {
          onComplete?.();
          return 0;
        }
        return newTime;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isActive, onComplete]);

  const seconds = Math.ceil(timeLeft / 1000);
  const progress = 1 - (timeLeft / duration);
  const strokeDashoffset = 283 * progress;

  return (
    <>
      <svg className="w-32 h-32 transform -rotate-90">
        <circle 
          cx="64" 
          cy="64" 
          r="45" 
          stroke="#E5E7EB" 
          strokeWidth="8" 
          fill="none"
        />
        <circle 
          cx="64" 
          cy="64" 
          r="45" 
          stroke="hsl(207 89% 42%)" 
          strokeWidth="8" 
          fill="none"
          className="countdown-circle" 
          strokeDasharray="283" 
          strokeDashoffset={strokeDashoffset}
          style={{ 
            transition: 'stroke-dashoffset 0.1s ease-out',
            strokeLinecap: 'round'
          }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span 
          className="text-2xl font-bold text-primary" 
          data-testid="countdown-seconds"
        >
          {seconds}
        </span>
      </div>
    </>
  );
}
