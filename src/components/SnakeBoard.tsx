import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  GRID_SIZE,
  MODE_CONFIGS,
  type BonusFruit,
  type Direction,
  type GameMode,
  type GameSettings,
  type GameState,
  type Particle,
  type Point,
} from '../types/game';
import { getLevelConfig, PRESET_LEVELS } from '../utils/levels';
import { soundEngine } from '../utils/sound';

interface SnakeBoardProps {
  mode: GameMode;
  onModeChange: (mode: GameMode) => void;
  startingLevel: number;
  onStartingLevelChange: (level: number) => void;
  bestScore: number;
  settings: GameSettings;
  onToggleSound: () => void;
  onUpdateInitials: (initials: string) => void;
  onGameOverSave: (result: {
    score: number;
    level: number;
    length: number;
    applesEaten: number;
    mode: GameMode;
    initials: string;
  }) => string | null;
  onUpdateSavedInitials: (entryId: string, initials: string) => void;
  newGameSignal: number;
  isActive: boolean;
}

const CANVAS_PIXELS = 600;
const CELL_PIXELS = CANVAS_PIXELS / GRID_SIZE;

const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 },
];

function isOpposite(a: Direction, b: Direction): boolean {
  return (
    (a === 'UP' && b === 'DOWN') ||
    (a === 'DOWN' && b === 'UP') ||
    (a === 'LEFT' && b === 'RIGHT') ||
    (a === 'RIGHT' && b === 'LEFT')
  );
}

function getFreeCell(occupied: Point[]): Point {
  const occupiedSet = new Set(occupied.map((p) => `${p.x},${p.y}`));
  const available: Point[] = [];
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (!occupiedSet.has(`${x},${y}`)) {
        available.push({ x, y });
      }
    }
  }
  if (available.length === 0) {
    return { x: 0, y: 0 };
  }
  return available[Math.floor(Math.random() * available.length)];
}

export function SnakeBoard({
  mode,
  onModeChange,
  startingLevel,
  onStartingLevelChange,
  bestScore,
  settings,
  onToggleSound,
  onUpdateInitials,
  onGameOverSave,
  onUpdateSavedInitials,
  newGameSignal,
  isActive,
}: SnakeBoardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [score, setScore] = useState(0);
  const [currentLevel, setCurrentLevel] = useState(startingLevel);
  const [levelApples, setLevelApples] = useState(0);
  const [applesEaten, setApplesEaten] = useState(0);
  const [snakeLength, setSnakeLength] = useState(INITIAL_SNAKE.length);
  const [speedMultiplier, setSpeedMultiplier] = useState(1.0);
  const [isNewHighScore, setIsNewHighScore] = useState(false);
  const [bonusRemainingRatio, setBonusRemainingRatio] = useState<number | null>(null);
  const [initialsInput, setInitialsInput] = useState(settings.playerInitials);
  const [lastSavedEntryId, setLastSavedEntryId] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);

  // Mutable simulation state inside refs for deterministic 60fps rendering & input buffering
  const snakeRef = useRef<Point[]>([...INITIAL_SNAKE]);
  const directionRef = useRef<Direction>('RIGHT');
  const inputQueueRef = useRef<Direction[]>([]);
  const appleRef = useRef<Point>({ x: 15, y: 10 });
  const bonusRef = useRef<BonusFruit | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const scoreRef = useRef(0);
  const levelRef = useRef(startingLevel);
  const startingLevelRef = useRef(startingLevel);
  const levelApplesRef = useRef(0);
  const maxLengthRef = useRef(INITIAL_SNAKE.length);
  const applesRef = useRef(0);
  const lastStepTimeRef = useRef(0);
  const gameStateRef = useRef<GameState>('TITLE_MENU');
  const modeRef = useRef<GameMode>(mode);
  const bestScoreRef = useRef(bestScore);
  const settingsRef = useRef(settings);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    startingLevelRef.current = startingLevel;
    if (gameStateRef.current === 'TITLE_MENU') {
      levelRef.current = startingLevel;
      setCurrentLevel(startingLevel);
    }
  }, [startingLevel]);

  useEffect(() => {
    bestScoreRef.current = bestScore;
  }, [bestScore]);

  useEffect(() => {
    settingsRef.current = settings;
    soundEngine.setEnabled(settings.soundEnabled);
  }, [settings]);

  useEffect(() => {
    setInitialsInput(settings.playerInitials);
  }, [settings.playerInitials]);

  const spawnParticles = useCallback((cell: Point, color: string, count: number) => {
    const cx = cell.x * CELL_PIXELS + CELL_PIXELS / 2;
    const cy = cell.y * CELL_PIXELS + CELL_PIXELS / 2;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 1.6 + Math.random() * 2.8;
      particlesRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        maxLife: 18 + Math.floor(Math.random() * 12),
        color,
        size: Math.random() > 0.4 ? 5 : 3,
      });
    }
  }, []);

  const setupLevelArena = useCallback((lvl: number) => {
    const levelCfg = getLevelConfig(lvl);
    const startSnake = INITIAL_SNAKE.map((p) => ({ ...p }));
    snakeRef.current = startSnake;
    directionRef.current = 'RIGHT';
    inputQueueRef.current = [];
    appleRef.current = getFreeCell([...startSnake, ...levelCfg.obstacles]);
    bonusRef.current = null;
    particlesRef.current = [];
    levelApplesRef.current = 0;
    lastStepTimeRef.current = performance.now();

    setCurrentLevel(lvl);
    setLevelApples(0);
    setSnakeLength(startSnake.length);
    setBonusRemainingRatio(null);
  }, []);

  const resetBoardState = useCallback(() => {
    const startLvl = startingLevelRef.current;
    levelRef.current = startLvl;
    scoreRef.current = 0;
    applesRef.current = 0;
    maxLengthRef.current = INITIAL_SNAKE.length;

    setupLevelArena(startLvl);

    setScore(0);
    setApplesEaten(0);
    setSpeedMultiplier(1.0);
    setIsNewHighScore(false);
    setLastSavedEntryId(null);
    setIsShaking(false);
  }, [setupLevelArena]);

  const startGame = useCallback(() => {
    resetBoardState();
    gameStateRef.current = 'PLAYING';
    setGameState('PLAYING');
    soundEngine.playStart();
  }, [resetBoardState]);

  const startNextLevel = useCallback(() => {
    const nextLvl = levelRef.current + 1;
    levelRef.current = nextLvl;
    setupLevelArena(nextLvl);
    gameStateRef.current = 'PLAYING';
    setGameState('PLAYING');
    soundEngine.playStart();
  }, [setupLevelArena]);

  const togglePause = useCallback(() => {
    if (gameStateRef.current === 'PLAYING') {
      gameStateRef.current = 'PAUSED';
      setGameState('PAUSED');
      soundEngine.playPause();
    } else if (gameStateRef.current === 'PAUSED') {
      lastStepTimeRef.current = performance.now();
      gameStateRef.current = 'PLAYING';
      setGameState('PLAYING');
      soundEngine.playPause();
    }
  }, []);

  // Respond to navbar "New Game" CTA signal
  const prevSignalRef = useRef(newGameSignal);
  useEffect(() => {
    if (newGameSignal !== prevSignalRef.current) {
      prevSignalRef.current = newGameSignal;
      startGame();
    }
  }, [newGameSignal, startGame]);

  const queueDirection = useCallback((nextDir: Direction) => {
    if (gameStateRef.current === 'TITLE_MENU') {
      return;
    }
    if (gameStateRef.current !== 'PLAYING') {
      return;
    }
    const queue = inputQueueRef.current;
    const referenceDir = queue.length > 0 ? queue[queue.length - 1] : directionRef.current;
    if (nextDir !== referenceDir && !isOpposite(nextDir, referenceDir) && queue.length < 2) {
      queue.push(nextDir);
      soundEngine.playTurn();
    }
  }, []);

  const triggerGameOver = useCallback(() => {
    gameStateRef.current = 'GAME_OVER';
    setGameState('GAME_OVER');
    setBonusRemainingRatio(null);
    setIsShaking(true);
    window.setTimeout(() => setIsShaking(false), 180);

    const head = snakeRef.current[0];
    if (head) {
      spawnParticles(head, '#EF4444', 14);
    }

    const finalScore = scoreRef.current;
    const finalLength = Math.max(maxLengthRef.current, snakeRef.current.length);
    const finalApples = applesRef.current;
    const finalLevel = levelRef.current;
    const beatRecord = finalScore > 0 && finalScore > bestScoreRef.current;
    setIsNewHighScore(beatRecord);

    if (beatRecord) {
      soundEngine.playHighScore();
    } else {
      soundEngine.playGameOver();
    }

    if (finalScore > 0) {
      const savedId = onGameOverSave({
        score: finalScore,
        level: finalLevel,
        length: finalLength,
        applesEaten: finalApples,
        mode: modeRef.current,
        initials: settingsRef.current.playerInitials,
      });
      setLastSavedEntryId(savedId);
    }
  }, [onGameOverSave, spawnParticles]);

  // Auto-pause if player switches away from the Play view mid-game
  useEffect(() => {
    if (!isActive && gameStateRef.current === 'PLAYING') {
      gameStateRef.current = 'PAUSED';
      setGameState('PAUSED');
    }
  }, [isActive]);

  // Keyboard bindings
  useEffect(() => {
    if (!isActive) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        if (event.key === 'Enter' && gameStateRef.current === 'GAME_OVER') {
          event.preventDefault();
          startGame();
        }
        return;
      }

      const key = event.key.toLowerCase();

      if (key === 'arrowup' || key === 'w') {
        event.preventDefault();
        if (gameStateRef.current === 'TITLE_MENU') startGame();
        else queueDirection('UP');
      } else if (key === 'arrowdown' || key === 's') {
        event.preventDefault();
        if (gameStateRef.current === 'TITLE_MENU') startGame();
        else queueDirection('DOWN');
      } else if (key === 'arrowleft' || key === 'a') {
        event.preventDefault();
        if (gameStateRef.current === 'TITLE_MENU') startGame();
        else queueDirection('LEFT');
      } else if (key === 'arrowright' || key === 'd') {
        event.preventDefault();
        if (gameStateRef.current === 'TITLE_MENU') startGame();
        else queueDirection('RIGHT');
      } else if (key === ' ' || key === 'p') {
        event.preventDefault();
        if (gameStateRef.current === 'TITLE_MENU' || gameStateRef.current === 'GAME_OVER') {
          if (key === ' ') startGame();
        } else if (gameStateRef.current === 'LEVEL_CLEAR') {
          if (key === ' ') startNextLevel();
        } else {
          togglePause();
        }
      } else if (key === 'enter') {
        if (gameStateRef.current === 'TITLE_MENU' || gameStateRef.current === 'GAME_OVER') {
          event.preventDefault();
          startGame();
        } else if (gameStateRef.current === 'LEVEL_CLEAR') {
          event.preventDefault();
          startNextLevel();
        }
      } else if (
        key === 'r' &&
        (gameStateRef.current === 'PLAYING' ||
          gameStateRef.current === 'PAUSED' ||
          gameStateRef.current === 'LEVEL_CLEAR' ||
          gameStateRef.current === 'GAME_OVER')
      ) {
        event.preventDefault();
        startGame();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, queueDirection, startGame, startNextLevel, togglePause]);

  // Game loop & crisp pixel canvas renderer
  useEffect(() => {
    let animationFrameId = 0;

    const getTickIntervalMs = () => {
      const cfg = MODE_CONFIGS[modeRef.current];
      const levelCfg = getLevelConfig(levelRef.current);
      const reduced = levelCfg.speedBonusMs + levelApplesRef.current * cfg.speedStepMs;
      return Math.max(cfg.minTickMs, cfg.baseTickMs - reduced);
    };

    const stepSimulation = (now: number) => {
      const cfg = MODE_CONFIGS[modeRef.current];
      const levelCfg = getLevelConfig(levelRef.current);

      if (inputQueueRef.current.length > 0) {
        const nextDir = inputQueueRef.current.shift()!;
        if (!isOpposite(nextDir, directionRef.current)) {
          directionRef.current = nextDir;
        }
      }

      const currentSnake = snakeRef.current;
      const head = currentSnake[0];
      let nextX = head.x;
      let nextY = head.y;

      switch (directionRef.current) {
        case 'UP':
          nextY -= 1;
          break;
        case 'DOWN':
          nextY += 1;
          break;
        case 'LEFT':
          nextX -= 1;
          break;
        case 'RIGHT':
          nextX += 1;
          break;
      }

      if (cfg.wallWrap) {
        nextX = (nextX + GRID_SIZE) % GRID_SIZE;
        nextY = (nextY + GRID_SIZE) % GRID_SIZE;
      } else {
        if (nextX < 0 || nextX >= GRID_SIZE || nextY < 0 || nextY >= GRID_SIZE) {
          triggerGameOver();
          return;
        }
      }

      const newHead = { x: nextX, y: nextY };
      const hitObstacle = levelCfg.obstacles.some(
        (obs) => obs.x === newHead.x && obs.y === newHead.y
      );
      if (hitObstacle) {
        triggerGameOver();
        return;
      }

      const ateApple = newHead.x === appleRef.current.x && newHead.y === appleRef.current.y;
      const bonus = bonusRef.current;
      const ateBonus =
        bonus !== null && newHead.x === bonus.position.x && newHead.y === bonus.position.y;

      // Tail moves forward unless snake grows this tick
      const bodyToCheck = ateApple || ateBonus ? currentSnake : currentSnake.slice(0, -1);
      const hitSelf = bodyToCheck.some((seg) => seg.x === newHead.x && seg.y === newHead.y);

      if (hitSelf) {
        triggerGameOver();
        return;
      }

      const updatedSnake = [newHead, ...currentSnake];
      if (!ateApple && !ateBonus) {
        updatedSnake.pop();
      }
      snakeRef.current = updatedSnake;
      maxLengthRef.current = Math.max(maxLengthRef.current, updatedSnake.length);
      setSnakeLength(updatedSnake.length);

      if (ateApple) {
        applesRef.current += 1;
        levelApplesRef.current += 1;
        scoreRef.current += cfg.applePoints;
        setApplesEaten(applesRef.current);
        setLevelApples(levelApplesRef.current);
        setScore(scoreRef.current);
        spawnParticles(appleRef.current, '#EF4444', 10);

        // Check if current level goal is cleared
        if (levelApplesRef.current >= levelCfg.applesToClear) {
          scoreRef.current += levelCfg.clearBonus;
          setScore(scoreRef.current);
          bonusRef.current = null;
          setBonusRemainingRatio(null);
          gameStateRef.current = 'LEVEL_CLEAR';
          setGameState('LEVEL_CLEAR');
          soundEngine.playLevelUp();
          return;
        }

        soundEngine.playEat();

        const occupied = [...updatedSnake, ...levelCfg.obstacles];
        if (bonusRef.current) occupied.push(bonusRef.current.position);
        appleRef.current = getFreeCell(occupied);

        // Every 5 apples, spawn a golden bonus fruit if none is active
        if (applesRef.current % 5 === 0 && !bonusRef.current) {
          const bonusPos = getFreeCell([...occupied, appleRef.current]);
          const duration = 8500;
          bonusRef.current = {
            position: bonusPos,
            expiresAt: now + duration,
            totalDuration: duration,
            points: 35,
          };
        }
      }

      if (ateBonus && bonus) {
        scoreRef.current += bonus.points;
        setScore(scoreRef.current);
        spawnParticles(bonus.position, '#F59E0B', 14);
        soundEngine.playBonus();
        bonusRef.current = null;
        setBonusRemainingRatio(null);
      }

      if (bonusRef.current && now >= bonusRef.current.expiresAt) {
        bonusRef.current = null;
        setBonusRemainingRatio(null);
      } else if (bonusRef.current) {
        const remaining = Math.max(0, bonusRef.current.expiresAt - now);
        setBonusRemainingRatio(remaining / bonusRef.current.totalDuration);
      }

      const nextTickMs = getTickIntervalMs();
      setSpeedMultiplier(Number((cfg.baseTickMs / nextTickMs).toFixed(1)));
    };

    const drawPixelApple = (ctx: CanvasRenderingContext2D, cell: Point, now: number) => {
      const x = cell.x * CELL_PIXELS;
      const y = cell.y * CELL_PIXELS;
      const pulse = Math.floor(now / 260) % 2 === 0 ? 0 : 1;

      // Stem
      ctx.fillStyle = '#A16207';
      ctx.fillRect(x + 13, y + 3 + pulse, 4, 5);
      // Leaf
      ctx.fillStyle = '#4ADE80';
      ctx.fillRect(x + 17, y + 4 + pulse, 6, 4);
      // Apple body (pixel silhouette)
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(x + 6, y + 8 + pulse, 18, 16);
      ctx.fillRect(x + 4, y + 11 + pulse, 22, 10);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(x + 7, y + 9 + pulse, 14, 12);
      // Specular pixel highlight
      ctx.fillStyle = '#FCA5A5';
      ctx.fillRect(x + 8, y + 11 + pulse, 4, 4);
    };

    const drawBonusFruit = (ctx: CanvasRenderingContext2D, bonus: BonusFruit, now: number) => {
      const x = bonus.position.x * CELL_PIXELS;
      const y = bonus.position.y * CELL_PIXELS;
      const blink = Math.floor(now / 140) % 2 === 0;

      // Outer gold pixel diamond
      ctx.fillStyle = blink ? '#F59E0B' : '#FBBF24';
      ctx.fillRect(x + 11, y + 4, 8, 22);
      ctx.fillRect(x + 4, y + 11, 22, 8);
      ctx.fillRect(x + 7, y + 7, 16, 16);

      // Inner bright core
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(x + 11, y + 11, 8, 8);
    };

    const drawSnake = (ctx: CanvasRenderingContext2D, now: number) => {
      const snake = snakeRef.current;
      const apple = appleRef.current;

      for (let i = snake.length - 1; i >= 0; i--) {
        const seg = snake[i];
        const x = seg.x * CELL_PIXELS;
        const y = seg.y * CELL_PIXELS;
        const isHead = i === 0;
        const isTail = i === snake.length - 1;

        if (isHead) {
          // Crisp head block
          ctx.fillStyle = '#22C55E';
          ctx.fillRect(x + 2, y + 2, CELL_PIXELS - 4, CELL_PIXELS - 4);
          // Top-left retro bevel
          ctx.fillStyle = '#86EFAC';
          ctx.fillRect(x + 3, y + 3, CELL_PIXELS - 8, 3);
          ctx.fillRect(x + 3, y + 3, 3, CELL_PIXELS - 8);

          // Directional pixel eyes
          ctx.fillStyle = '#051109';
          const dir = directionRef.current;
          if (dir === 'RIGHT') {
            ctx.fillRect(x + 19, y + 7, 4, 4);
            ctx.fillRect(x + 19, y + 19, 4, 4);
          } else if (dir === 'LEFT') {
            ctx.fillRect(x + 7, y + 7, 4, 4);
            ctx.fillRect(x + 7, y + 19, 4, 4);
          } else if (dir === 'UP') {
            ctx.fillRect(x + 7, y + 7, 4, 4);
            ctx.fillRect(x + 19, y + 7, 4, 4);
          } else {
            ctx.fillRect(x + 7, y + 19, 4, 4);
            ctx.fillRect(x + 19, y + 19, 4, 4);
          }

          // Pixel tongue flick when near apple
          const dist = Math.abs(seg.x - apple.x) + Math.abs(seg.y - apple.y);
          if (dist <= 3 && Math.floor(now / 150) % 2 === 0 && gameStateRef.current === 'PLAYING') {
            ctx.fillStyle = '#EF4444';
            if (dir === 'RIGHT') ctx.fillRect(x + CELL_PIXELS - 1, y + 13, 5, 4);
            if (dir === 'LEFT') ctx.fillRect(x - 4, y + 13, 5, 4);
            if (dir === 'UP') ctx.fillRect(x + 13, y - 4, 4, 5);
            if (dir === 'DOWN') ctx.fillRect(x + 13, y + CELL_PIXELS - 1, 4, 5);
          }
        } else if (isTail) {
          ctx.fillStyle = '#15803D';
          ctx.fillRect(x + 5, y + 5, CELL_PIXELS - 10, CELL_PIXELS - 10);
        } else {
          const even = i % 2 === 0;
          ctx.fillStyle = even ? '#16A34A' : '#15803D';
          ctx.fillRect(x + 3, y + 3, CELL_PIXELS - 6, CELL_PIXELS - 6);
          ctx.fillStyle = even ? '#4ADE80' : '#22C55E';
          ctx.fillRect(x + 5, y + 5, 5, 5);
        }
      }
    };

    const drawObstacles = (ctx: CanvasRenderingContext2D, obstacles: Point[]) => {
      for (const obs of obstacles) {
        const x = obs.x * CELL_PIXELS;
        const y = obs.y * CELL_PIXELS;

        // Brick block base
        ctx.fillStyle = '#27382E';
        ctx.fillRect(x + 1, y + 1, CELL_PIXELS - 2, CELL_PIXELS - 2);

        // Top-left pixel bevel
        ctx.fillStyle = '#425E4D';
        ctx.fillRect(x + 1, y + 1, CELL_PIXELS - 2, 3);
        ctx.fillRect(x + 1, y + 1, 3, CELL_PIXELS - 2);

        // Bottom-right shadow
        ctx.fillStyle = '#131C17';
        ctx.fillRect(x + 1, y + CELL_PIXELS - 4, CELL_PIXELS - 2, 3);
        ctx.fillRect(x + CELL_PIXELS - 4, y + 1, 3, CELL_PIXELS - 2);

        // Retro brick mortar seam
        ctx.fillStyle = '#16211B';
        ctx.fillRect(x + 4, y + Math.floor(CELL_PIXELS / 2) - 1, CELL_PIXELS - 8, 2);
      }
    };

    const renderFrame = (now: number) => {
      if (gameStateRef.current === 'PLAYING') {
        const tickMs = getTickIntervalMs();
        if (now - lastStepTimeRef.current >= tickMs) {
          lastStepTimeRef.current = now;
          stepSimulation(now);
        } else if (bonusRef.current) {
          const remaining = Math.max(0, bonusRef.current.expiresAt - now);
          if (remaining <= 0) {
            bonusRef.current = null;
            setBonusRemainingRatio(null);
          } else {
            setBonusRemainingRatio(remaining / bonusRef.current.totalDuration);
          }
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;

          // Deep CRT phosphor playfield
          ctx.fillStyle = '#070B08';
          ctx.fillRect(0, 0, CANVAS_PIXELS, CANVAS_PIXELS);

          // Optional crisp retro pixel grid
          if (settingsRef.current.showGrid) {
            ctx.strokeStyle = '#101A14';
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let i = 1; i < GRID_SIZE; i++) {
              const pos = i * CELL_PIXELS + 0.5;
              ctx.moveTo(pos, 0);
              ctx.lineTo(pos, CANVAS_PIXELS);
              ctx.moveTo(0, pos);
              ctx.lineTo(CANVAS_PIXELS, pos);
            }
            ctx.stroke();
          }

          // Subtle edge indicator for Wrap vs Solid mode
          if (MODE_CONFIGS[modeRef.current].wallWrap) {
            ctx.strokeStyle = 'rgba(74, 222, 128, 0.22)';
            ctx.setLineDash([6, 6]);
            ctx.lineWidth = 2;
            ctx.strokeRect(2, 2, CANVAS_PIXELS - 4, CANVAS_PIXELS - 4);
            ctx.setLineDash([]);
          }

          // Draw entities
          const levelCfg = getLevelConfig(levelRef.current);
          if (levelCfg.obstacles.length > 0) {
            drawObstacles(ctx, levelCfg.obstacles);
          }
          drawPixelApple(ctx, appleRef.current, now);
          if (bonusRef.current) {
            drawBonusFruit(ctx, bonusRef.current, now);
          }
          drawSnake(ctx, now);

          // Update & draw pixel particles
          if (particlesRef.current.length > 0) {
            const alive: Particle[] = [];
            for (const p of particlesRef.current) {
              p.x += p.vx;
              p.y += p.vy;
              p.life += 1;
              if (p.life < p.maxLife) {
                ctx.globalAlpha = 1 - p.life / p.maxLife;
                ctx.fillStyle = p.color;
                ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
                alive.push(p);
              }
            }
            ctx.globalAlpha = 1;
            particlesRef.current = alive;
          }
        }
      }

      animationFrameId = requestAnimationFrame(renderFrame);
    };

    animationFrameId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animationFrameId);
  }, [spawnParticles, triggerGameOver]);

  const handleInitialsChange = (raw: string) => {
    const cleaned = raw.replace(/[^a-zA-Z0-9]/g, '').slice(0, 3).toUpperCase();
    setInitialsInput(cleaned);
    if (cleaned.length > 0) {
      onUpdateInitials(cleaned);
      if (lastSavedEntryId) {
        onUpdateSavedInitials(lastSavedEntryId, cleaned);
      }
    }
  };

  const activeConfig = MODE_CONFIGS[mode];
  const currentLevelCfg = getLevelConfig(currentLevel);
  const nextLevelCfg = getLevelConfig(currentLevel + 1);

  return (
    <div className="flex flex-col gap-4">
      {/* Compact Arcade HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#223027] bg-[#111814] px-4 py-3">
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <div>
            <div className="text-xs text-[#8DA195]">Score</div>
            <div className="font-mono text-xl font-bold tabular-nums text-[#4ADE80]">
              {score.toString().padStart(4, '0')}
            </div>
          </div>

          <div className="h-7 w-px bg-[#223027]" aria-hidden="true" />

          <div>
            <div className="text-xs text-[#8DA195]">Level</div>
            <div className="font-mono text-xl font-bold tabular-nums text-[#FBBF24]">
              {currentLevel}
            </div>
          </div>

          <div className="h-7 w-px bg-[#223027]" aria-hidden="true" />

          <div>
            <div className="text-xs text-[#8DA195]">Goal</div>
            <div className="font-mono text-base font-semibold tabular-nums text-[#E6F0EA]">
              {levelApples}/{currentLevelCfg.applesToClear}
            </div>
          </div>

          <div className="hidden sm:block h-7 w-px bg-[#223027]" aria-hidden="true" />

          <div className="hidden sm:block">
            <div className="text-xs text-[#8DA195]">Best</div>
            <div className="font-mono text-base font-semibold tabular-nums text-[#E6F0EA]">
              {Math.max(bestScore, score).toString().padStart(4, '0')}
            </div>
          </div>

          <div className="hidden md:block h-7 w-px bg-[#223027]" aria-hidden="true" />

          <div className="hidden md:block">
            <div className="text-xs text-[#8DA195]">Tempo</div>
            <div className="font-mono text-base font-semibold tabular-nums text-[#E6F0EA]">
              {speedMultiplier.toFixed(1)}x
            </div>
          </div>
        </div>

        {/* Functional Game Utility Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {gameState === 'PLAYING' || gameState === 'PAUSED' ? (
            <button
              type="button"
              onClick={togglePause}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#2B3B31] bg-[#18221C] px-3 py-2 text-xs font-medium text-[#E6F0EA] transition-colors hover:border-[#3D5245] hover:bg-[#1E2B23] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4ADE80]"
            >
              {gameState === 'PAUSED' ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              <span>{gameState === 'PAUSED' ? 'Resume' : 'Pause'}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={settings.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#2B3B31] bg-[#18221C] px-3 py-2 text-xs font-medium text-[#E6F0EA] transition-colors hover:border-[#3D5245] hover:bg-[#1E2B23] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4ADE80]"
          >
            {settings.soundEnabled ? <Volume2 className="h-3.5 w-3.5 text-[#4ADE80]" /> : <VolumeX className="h-3.5 w-3.5 text-[#8DA195]" />}
            <span>{settings.soundEnabled ? 'SFX On' : 'SFX Off'}</span>
          </button>
        </div>
      </div>

      {/* Stage & Bonus Fruit Timer Strip */}
      <div className="flex h-6 items-center justify-between px-1 text-xs text-[#8DA195]">
        <span className="truncate">
          <strong className="font-medium text-[#E6F0EA]">
            Level {currentLevel}: {currentLevelCfg.name}
          </strong>
          <span aria-hidden="true" className="mx-2">·</span>
          <span>{activeConfig.label} Mode</span>
        </span>
        {bonusRemainingRatio !== null ? (
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono text-[#FBBF24] tabular-nums">Bonus +35</span>
            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#1C2620]">
              <div
                className="h-full bg-[#F59E0B] transition-[width] duration-75"
                style={{ width: `${Math.round(bonusRemainingRatio * 100)}%` }}
              />
            </div>
          </div>
        ) : (
          <span className="hidden sm:inline font-mono text-[#687A6F] tabular-nums shrink-0">
            Length: {snakeLength}
          </span>
        )}
      </div>

      {/* CRT Monitor Bezel & Playfield */}
      <div
        className={`relative mx-auto w-full max-w-[580px] rounded-xl border border-[#26352C] bg-[#111814] p-3 sm:p-4 transition-transform duration-150 ${
          isShaking ? 'translate-x-1 -translate-y-0.5' : ''
        }`}
      >
        <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-[#1E2B23] bg-[#070B08]">
          <canvas
            ref={canvasRef}
            width={CANVAS_PIXELS}
            height={CANVAS_PIXELS}
            className="block h-full w-full"
            aria-label="Retro Snake game board"
          />

          {/* Optional CRT Scanlines & Subtle Vignette */}
          {settings.crtScanlines && (
            <div className="crt-scanlines crt-vignette pointer-events-none absolute inset-0" aria-hidden="true" />
          )}

          {/* TITLE MENU OVERLAY */}
          {gameState === 'TITLE_MENU' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#070B08]/88 p-5 sm:p-6 text-center backdrop-blur-[2px]">
              <h1 className="font-pixel text-2xl sm:text-3xl tracking-tight text-[#4ADE80] text-balance">
                Retro Snake
              </h1>
              <p className="mt-2 max-w-xs text-sm text-[#A5B8AC]">
                Clear each stage by eating apples while dodging pixel brick walls.
              </p>

              {/* Mode Selector */}
              <div className="mt-5 flex items-center gap-1 rounded-lg border border-[#24332A] bg-[#0E1410] p-1">
                {(Object.keys(MODE_CONFIGS) as GameMode[]).map((mKey) => {
                  const cfg = MODE_CONFIGS[mKey];
                  const selected = mode === mKey;
                  return (
                    <button
                      key={mKey}
                      type="button"
                      onClick={() => onModeChange(mKey)}
                      className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? 'bg-[#22C55E] text-[#06120B] font-semibold'
                          : 'text-[#8DA195] hover:text-[#E6F0EA]'
                      }`}
                    >
                      {cfg.label}
                    </button>
                  );
                })}
              </div>

              {/* Starting Level Selector (1..5) */}
              <div className="mt-3 flex flex-col items-center gap-1.5">
                <span className="text-xs text-[#8DA195]">Starting Level</span>
                <div className="flex items-center gap-1 rounded-lg border border-[#24332A] bg-[#0E1410] p-1">
                  {PRESET_LEVELS.map((lvl) => {
                    const selected = startingLevel === lvl.level;
                    return (
                      <button
                        key={lvl.level}
                        type="button"
                        onClick={() => onStartingLevelChange(lvl.level)}
                        className={`rounded-md px-3 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          selected
                            ? 'bg-[#FBBF24] text-[#06120B] font-bold'
                            : 'text-[#8DA195] hover:text-[#E6F0EA]'
                        }`}
                      >
                        L{lvl.level}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={startGame}
                className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#22C55E] px-6 py-3 font-pixel text-sm text-[#06120B] transition-colors hover:bg-[#4ADE80] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4ADE80]"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Start Level {startingLevel}</span>
              </button>

              <p className="mt-3 text-xs text-[#73877B]">
                Arrow keys or WASD to steer · Space to pause
              </p>
            </div>
          )}

          {/* LEVEL CLEAR OVERLAY */}
          {gameState === 'LEVEL_CLEAR' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#070B08]/90 p-6 text-center backdrop-blur-[2px]">
              <div className="font-mono text-xs font-semibold text-[#FBBF24]">
                +{currentLevelCfg.clearBonus} Stage Bonus
              </div>
              <h2 className="mt-1 font-pixel text-2xl sm:text-3xl text-[#4ADE80]">
                Level {currentLevel} Clear
              </h2>
              <p className="mt-3 max-w-xs text-sm text-[#D4E2D9]">
                Up next: <strong className="text-[#E6F0EA]">Level {nextLevelCfg.level} · {nextLevelCfg.name}</strong>
              </p>
              <p className="mt-1 max-w-xs text-xs text-[#8DA195]">
                {nextLevelCfg.description}
              </p>

              <button
                type="button"
                onClick={startNextLevel}
                className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#22C55E] px-6 py-3 font-pixel text-xs sm:text-sm text-[#06120B] transition-colors hover:bg-[#4ADE80] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4ADE80]"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Start Level {nextLevelCfg.level}</span>
              </button>
              <p className="mt-3 text-xs text-[#73877B]">Press Space or Enter to continue</p>
            </div>
          )}

          {/* PAUSED OVERLAY */}
          {gameState === 'PAUSED' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#070B08]/84 p-6 text-center backdrop-blur-[2px]">
              <h2 className="font-pixel text-2xl text-[#E6F0EA]">Game Paused</h2>
              <p className="mt-2 text-sm text-[#8DA195]">
                Level {currentLevel} · Score {score} · Length {snakeLength}
              </p>
              <div className="mt-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={togglePause}
                  className="inline-flex items-center gap-2 rounded-md bg-[#22C55E] px-5 py-2.5 text-sm font-semibold text-[#06120B] transition-colors hover:bg-[#4ADE80] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Resume</span>
                </button>
                <button
                  type="button"
                  onClick={startGame}
                  className="inline-flex items-center gap-2 rounded-md border border-[#2B3B31] bg-[#16201A] px-4 py-2.5 text-sm font-medium text-[#E6F0EA] transition-colors hover:bg-[#1E2B23] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Restart</span>
                </button>
              </div>
            </div>
          )}

          {/* GAME OVER OVERLAY */}
          {gameState === 'GAME_OVER' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#070B08]/90 p-6 text-center backdrop-blur-[2px]">
              {isNewHighScore && (
                <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FBBF24]">
                  <Trophy className="h-4 w-4" />
                  <span>New High Score</span>
                </div>
              )}

              <h2 className="font-pixel text-2xl sm:text-3xl text-[#EF4444]">Game Over</h2>

              <div className="mt-4 grid grid-cols-3 gap-5 border-y border-[#1F2C24] py-3 px-4">
                <div>
                  <div className="text-xs text-[#8DA195]">Score</div>
                  <div className="font-mono text-lg font-bold tabular-nums text-[#4ADE80]">
                    {score}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#8DA195]">Level</div>
                  <div className="font-mono text-lg font-bold tabular-nums text-[#FBBF24]">
                    {currentLevel}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#8DA195]">Apples</div>
                  <div className="font-mono text-lg font-bold tabular-nums text-[#E6F0EA]">
                    {applesEaten}
                  </div>
                </div>
              </div>

              {score > 0 && (
                <div className="mt-4 flex flex-col items-center gap-1.5">
                  <label htmlFor="arcade-initials" className="text-xs text-[#8DA195]">
                    Arcade Initials (Saved)
                  </label>
                  <input
                    id="arcade-initials"
                    type="text"
                    maxLength={3}
                    value={initialsInput}
                    onChange={(e) => handleInitialsChange(e.target.value)}
                    className="w-24 rounded-md border border-[#2C3D33] bg-[#0E1410] px-3 py-1.5 text-center font-pixel text-base tracking-widest text-[#4ADE80] uppercase focus:border-[#4ADE80] focus:outline-none"
                    aria-label="Player initials for high score"
                  />
                </div>
              )}

              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={startGame}
                  className="inline-flex items-center gap-2 rounded-md bg-[#22C55E] px-5 py-2.5 font-pixel text-xs sm:text-sm text-[#06120B] transition-colors hover:bg-[#4ADE80] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Play Again</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tactile D-Pad for Touch & Mouse Play */}
      <div className="flex flex-col items-center gap-2 pt-1 md:hidden" aria-label="Touch directional pad">
        <button
          type="button"
          onClick={() => (gameState === 'TITLE_MENU' ? startGame() : queueDirection('UP'))}
          aria-label="Move Up"
          className="flex h-12 w-14 items-center justify-center rounded-md border border-[#28382E] bg-[#131B16] text-[#E6F0EA] active:bg-[#22C55E] active:text-[#06120B]"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => (gameState === 'TITLE_MENU' ? startGame() : queueDirection('LEFT'))}
            aria-label="Move Left"
            className="flex h-12 w-14 items-center justify-center rounded-md border border-[#28382E] bg-[#131B16] text-[#E6F0EA] active:bg-[#22C55E] active:text-[#06120B]"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => (gameState === 'TITLE_MENU' ? startGame() : queueDirection('DOWN'))}
            aria-label="Move Down"
            className="flex h-12 w-14 items-center justify-center rounded-md border border-[#28382E] bg-[#131B16] text-[#E6F0EA] active:bg-[#22C55E] active:text-[#06120B]"
          >
            <ArrowDown className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => (gameState === 'TITLE_MENU' ? startGame() : queueDirection('RIGHT'))}
            aria-label="Move Right"
            className="flex h-12 w-14 items-center justify-center rounded-md border border-[#28382E] bg-[#131B16] text-[#E6F0EA] active:bg-[#22C55E] active:text-[#06120B]"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
