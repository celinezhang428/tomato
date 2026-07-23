import { useState, useEffect, useCallback, useRef } from 'react';
import type { GameState, Action } from '../types';
import { INITIAL_STATE } from '../types';

const clamp = (val: number, min: number, max: number) =>
  Math.max(min, Math.min(max, val));

export function useGameState() {
  const [state, setState] = useState<GameState>({ ...INITIAL_STATE });
  const stateRef = useRef(state);
  stateRef.current = state;

  const tickRef = useRef<number | null>(null);
  const poopRef = useRef<number | null>(null);
  const sickRef = useRef<number | null>(null);
  const ageRef = useRef<number | null>(null);
  const randomEndRef = useRef<number | null>(null);
  const elapsedRef = useRef<number | null>(null);

  const startGame = useCallback(() => {
    setState({ ...INITIAL_STATE, gameStarted: true, lastActionTime: Date.now() });
  }, []);

  const endGame = useCallback(() => {
    setState((prev) => ({ ...prev, gameOver: true }));
  }, []);

  // Main 5-second tick
  useEffect(() => {
    if (!state.gameStarted || state.gameOver) return;

    tickRef.current = window.setInterval(() => {
      setState((prev) => {
        if (prev.gameOver) return prev;

        let { hunger, happiness, health, poopCount, isSick } = prev;

        hunger = clamp(hunger - 3, 0, 100);
        happiness = clamp(happiness - 2, 0, 100);

        if (isSick) health = clamp(health - 5, 0, 100);
        if (poopCount > 0) health = clamp(health - poopCount * 8, 0, 100);

        if (hunger === 0 || happiness === 0 || health === 0) {
          return { ...prev, hunger, happiness, health, gameOver: true };
        }

        return { ...prev, hunger, happiness, health };
      });
    }, 5000);

    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [state.gameStarted, state.gameOver]);

  // Elapsed time counter (every second)
  useEffect(() => {
    if (!state.gameStarted || state.gameOver) return;

    elapsedRef.current = window.setInterval(() => {
      setState((prev) => {
        if (prev.gameOver) return prev;
        return { ...prev, elapsedTime: prev.elapsedTime + 1 };
      });
    }, 1000);

    return () => {
      if (elapsedRef.current) clearInterval(elapsedRef.current);
    };
  }, [state.gameStarted, state.gameOver]);

  // Age every 30 seconds
  useEffect(() => {
    if (!state.gameStarted || state.gameOver) return;

    ageRef.current = window.setInterval(() => {
      setState((prev) => {
        if (prev.gameOver) return prev;
        return { ...prev, age: prev.age + 1 };
      });
    }, 30000);

    return () => {
      if (ageRef.current) clearInterval(ageRef.current);
    };
  }, [state.gameStarted, state.gameOver]);

  // Poop every 15 seconds, 80% chance
  useEffect(() => {
    if (!state.gameStarted || state.gameOver) return;

    poopRef.current = window.setInterval(() => {
      setState((prev) => {
        if (prev.gameOver) return prev;
        if (Math.random() < 0.8) {
          return { ...prev, poopCount: prev.poopCount + 1 };
        }
        return prev;
      });
    }, 15000);

    return () => {
      if (poopRef.current) clearInterval(poopRef.current);
    };
  }, [state.gameStarted, state.gameOver]);

  // Sickness every 25 seconds, 10% chance
  useEffect(() => {
    if (!state.gameStarted || state.gameOver) return;

    sickRef.current = window.setInterval(() => {
      setState((prev) => {
        if (prev.gameOver) return prev;
        if (!prev.isSick && Math.random() < 0.1) {
          return { ...prev, isSick: true };
        }
        return prev;
      });
    }, 25000);

    return () => {
      if (sickRef.current) clearInterval(sickRef.current);
    };
  }, [state.gameStarted, state.gameOver]);

  // Random game end after 300 seconds, every 10 seconds 15% chance
  useEffect(() => {
    if (!state.gameStarted || state.gameOver) return;

    randomEndRef.current = window.setInterval(() => {
      setState((prev) => {
        if (prev.gameOver) return prev;
        if (prev.elapsedTime > 300 && Math.random() < 0.15) {
          return { ...prev, gameOver: true };
        }
        return prev;
      });
    }, 10000);

    return () => {
      if (randomEndRef.current) clearInterval(randomEndRef.current);
    };
  }, [state.gameStarted, state.gameOver]);

  const performAction = useCallback(
    (action: Action) => {
      const now = Date.now();
      setState((prev) => {
        if (prev.gameOver) return prev;

        const timeSinceLastAction = now - prev.lastActionTime;
        if (timeSinceLastAction < 5000 && prev.lastActionTime !== 0) {
          return prev; // Must wait 5 seconds between actions
        }

        let {
          hunger,
          happiness,
          health,
          training,
          poopCount,
          isSick,
          totalFeed,
          totalPlay,
          totalPraise,
          totalTrain,
          totalClean,
          totalMedicine,
        } = prev;

        switch (action) {
          case 'feed':
            hunger = clamp(hunger + 10, 0, 100);
            totalFeed++;
            break;
          case 'play':
            happiness = clamp(happiness + 15, 0, 100);
            hunger = clamp(hunger - 2, 0, 100);
            totalPlay++;
            break;
          case 'praise':
            happiness = clamp(happiness + 5, 0, 100);
            training = clamp(training + 1, 0, 100);
            totalPraise++;
            break;
          case 'train':
            training = clamp(training + 5, 0, 100);
            hunger = clamp(hunger - 3, 0, 100);
            totalTrain++;
            break;
          case 'clean':
            if (poopCount > 0) {
              poopCount -= 1;
              health = clamp(health + 1, 0, 100);
            } else {
              health = clamp(health + 2, 0, 100);
            }
            totalClean++;
            break;
          case 'medicine':
            if (isSick) {
              isSick = false;
              health = clamp(health + 2, 0, 100);
              totalMedicine++;
            } else {
              return prev; // Can't take medicine if not sick
            }
            break;
        }

        if (hunger === 0 || happiness === 0 || health === 0) {
          return {
            ...prev,
            hunger,
            happiness,
            health,
            training,
            poopCount,
            isSick,
            lastActionTime: now,
            gameOver: true,
            totalFeed,
            totalPlay,
            totalPraise,
            totalTrain,
            totalClean,
            totalMedicine,
          };
        }

        return {
          ...prev,
          hunger,
          happiness,
          health,
          training,
          poopCount,
          isSick,
          lastActionTime: now,
          totalFeed,
          totalPlay,
          totalPraise,
          totalTrain,
          totalClean,
          totalMedicine,
        };
      });
    },
    []
  );

  return { state, startGame, performAction, endGame };
}
