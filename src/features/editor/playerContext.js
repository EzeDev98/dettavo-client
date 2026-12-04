// React context for the player, with a hook that follows its clock.
import { createContext, useContext, useEffect, useRef } from 'react';

export const PlayerContext = createContext(null);

export function usePlayer() {
  const player = useContext(PlayerContext);
  if (!player) throw new Error('usePlayer needs the editor\'s PlayerContext above it');
  return player;
}

export function usePlayerClock(onTime) {
  const { engine } = usePlayer();
  const callback = useRef(onTime);

  useEffect(() => {
    callback.current = onTime;
  });

  useEffect(() => engine.subscribe((timelineMs) => callback.current(timelineMs)), [engine]);
}
