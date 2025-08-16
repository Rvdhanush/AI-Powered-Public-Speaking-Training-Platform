interface EnergyMeterProps {
  currentLevel: number;
  maxLevel?: number;
  height?: number;
  showLabels?: boolean;
}

export function EnergyMeter({ currentLevel, maxLevel = 9, height = 96, showLabels = true }: EnergyMeterProps) {
  const getBarColor = (level: number) => {
    if (level <= 3) return 'bg-blue-400';
    if (level <= 6) return 'bg-green-500';
    return 'bg-red-500';
  };

  const getBarHeight = (level: number) => {
    return (level / maxLevel) * 100;
  };

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-end justify-center space-x-2 mb-4" style={{ height: `${height}px` }}>
        {Array.from({ length: maxLevel }, (_, index) => {
          const level = index + 1;
          const barHeight = getBarHeight(level);
          const isActive = level <= currentLevel;
          
          return (
            <div
              key={level}
              className={`w-8 rounded-t transition-all duration-300 ${
                getBarColor(level)
              } ${isActive ? 'animate-energy-pulse' : 'opacity-30'}`}
              style={{ height: `${barHeight}%` }}
              data-testid={`energy-bar-${level}`}
            />
          );
        })}
      </div>
      
      {showLabels && (
        <div className="flex justify-between text-xs text-gray-500 w-full max-w-xs">
          <span>Whisper</span>
          <span>Normal</span>
          <span>High Energy</span>
        </div>
      )}
    </div>
  );
}
