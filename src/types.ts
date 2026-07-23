export interface GameState {
  hunger: number;
  happiness: number;
  health: number;
  training: number;
  poopCount: number;
  isSick: boolean;
  age: number;
  elapsedTime: number;
  gameOver: boolean;
  gameStarted: boolean;
  lastActionTime: number;
  totalFeed: number;
  totalPlay: number;
  totalPraise: number;
  totalTrain: number;
  totalClean: number;
  totalMedicine: number;
}

export type Action =
  | 'feed'
  | 'play'
  | 'praise'
  | 'train'
  | 'clean'
  | 'medicine';

export const INITIAL_STATE: GameState = {
  hunger: 80,
  happiness: 60,
  health: 100,
  training: 0,
  poopCount: 0,
  isSick: false,
  age: 0,
  elapsedTime: 0,
  gameOver: false,
  gameStarted: false,
  lastActionTime: 0,
  totalFeed: 0,
  totalPlay: 0,
  totalPraise: 0,
  totalTrain: 0,
  totalClean: 0,
  totalMedicine: 0,
};
