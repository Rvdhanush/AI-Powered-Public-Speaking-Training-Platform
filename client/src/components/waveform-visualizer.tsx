import { useEffect, useRef } from 'react';

interface WaveformVisualizerProps {
  isActive: boolean;
  barCount?: number;
  height?: number;
}

export function WaveformVisualizer({ isActive, barCount = 5, height = 48 }: WaveformVisualizerProps) {
  const barsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!isActive) return;

    const animateBars = () => {
      barsRef.current.forEach((bar, index) => {
        if (bar) {
          // Random height animation with staggered delays
          const minHeight = 20;
          const maxHeight = 100;
          const randomHeight = Math.random() * (maxHeight - minHeight) + minHeight;
          const animationDelay = index * 0.1;
          
          bar.style.height = `${randomHeight}%`;
          bar.style.animationDelay = `${animationDelay}s`;
        }
      });
    };

    animateBars();
    const interval = setInterval(animateBars, 300);

    return () => clearInterval(interval);
  }, [isActive]);

  return (
    <div className="flex justify-center items-end space-x-1" style={{ height: `${height}px` }}>
      {Array.from({ length: barCount }, (_, index) => (
        <div
          key={index}
          ref={(el) => (barsRef.current[index] = el)}
          className={`w-2 bg-primary rounded-full transition-all duration-300 ${
            isActive ? 'waveform-bar' : ''
          }`}
          style={{ 
            height: isActive ? '20%' : '20%',
            animationDelay: `${index * 0.1}s`
          }}
          data-testid={`waveform-bar-${index}`}
        />
      ))}
    </div>
  );
}
