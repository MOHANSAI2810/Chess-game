import React, { useRef, useEffect } from 'react';
import { Move } from '../types';

interface MoveHistoryProps {
  moves: Move[];
}

export function MoveHistory({ moves }: MoveHistoryProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [moves]);

  if (moves.length === 0) {
    return (
      <div className="bg-white rounded-lg p-4 shadow-lg">
        <h3 className="font-bold text-gray-800 mb-2">Move History</h3>
        <p className="text-gray-500 text-sm">No moves yet</p>
      </div>
    );
  }

  return (
    <div className="bg-white/60 backdrop-blur-sm rounded-lg p-2 shadow-md border border-white/30 max-w-full">
      <h3 className="font-medium text-gray-700 mb-1 text-xs">📜 Game Moves</h3>
      <div
        ref={scrollRef}
        className="flex gap-1 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent max-w-full"
        style={{ scrollbarWidth: 'thin' }}
      >
        {moves.map((move, index) => {
          const moveNumber = Math.floor(index / 2) + 1;
          const isWhiteMove = index % 2 === 0;
          
          return (
            <div
              key={index}
              className={`flex-shrink-0 px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap ${
                isWhiteMove 
                  ? 'bg-slate-100 text-slate-800' 
                  : 'bg-slate-800 text-white'
              }`}
            >
              {isWhiteMove && `${moveNumber}.`} {move.notation}
            </div>
          );
        })}
      </div>
    </div>
  );
}