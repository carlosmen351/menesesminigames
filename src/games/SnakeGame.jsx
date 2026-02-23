import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
// Dimensiones del tablero de juego
import useSound from '../hooks/useSound';
const BOARD_SIZE = 20;
// Velocidad inicial del juego en milisegundos
const INITIAL_GAME_SPEED = 200;

// Direcciones posibles
const DIRECTIONS = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
};

// Hook personalizado para manejar intervalos, útil para la lógica del juego
const useInterval = (callback, delay) => {
  const savedCallback = useRef();

  // Recuerda la última función de callback.
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // Configura el intervalo.
  useEffect(() => {
    function tick() {
      savedCallback.current();
    }
    if (delay !== null) {
      const id = setInterval(tick, delay);
      return () => clearInterval(id);
    }
  }, [delay]);
};

const SnakeGame = () => {
  const [snake, setSnake] = useState([{ x: 10, y: 10 }]);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [direction, setDirection] = useState(DIRECTIONS.RIGHT);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [gameSpeed, setGameSpeed] = useState(INITIAL_GAME_SPEED);
  const [gameStarted, setGameStarted] = useState(false);
  const [highScore, setHighScore] = useState(() => {
    const storedHighScore = localStorage.getItem('snakeHighScore');
    return storedHighScore ? parseInt(storedHighScore, 10) : 0;
  });

  // Inicializar los sonidos
  const playFoodEat = useSound('food-eat.mp3');
  const playGameOverSound = useSound('game-over-snake.mp3');
  // Genera una nueva posición para la comida
  const generateFood = useCallback(() => {
    let newFood;
    do {
      newFood = {
        x: Math.floor(Math.random() * BOARD_SIZE),
        y: Math.floor(Math.random() * BOARD_SIZE),
      };
    } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)); // Asegura que la comida no aparezca sobre la serpiente
    setFood(newFood);
  }, [snake]);


  // Inicia o reinicia el juego
  const startGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setDirection(DIRECTIONS.RIGHT);
    generateFood();
    setGameOver(false);
    setScore(0);
    setGameSpeed(INITIAL_GAME_SPEED);
    setGameStarted(true);
    const storedHighScore = localStorage.getItem('snakeHighScore');
    if (storedHighScore) {
      setHighScore(parseInt(storedHighScore, 10));
    }
  };

  useEffect(() => {
    if (gameOver && score > highScore) {
      localStorage.setItem('snakeHighScore', score.toString());
    }
  }, [gameOver, score, highScore]);


  // Lógica principal del movimiento de la serpiente
  const moveSnake = useCallback(() => {
    if (gameOver || !gameStarted) return;

    const newSnake = [...snake];
    const head = { ...newSnake[0] };

    head.x += direction.x;
    head.y += direction.y;

    // Colisión con las paredes
    if (
      head.x < 0 ||
      head.x >= BOARD_SIZE ||
      head.y < 0 ||
      head.y >= BOARD_SIZE
    ) {
      setGameOver(true);
      setGameStarted(false);
      playGameOverSound(); // Reproduce sonido de Game Over
      return;
    }

    // Colisión con el propio cuerpo
    if (newSnake.some((segment, index) => index !== 0 && segment.x === head.x && segment.y === head.y)) {
      setGameOver(true);
      setGameStarted(false);
      playGameOverSound(); // Reproduce sonido de Game Over
      return;
    }

    newSnake.unshift(head); // Añade la nueva cabeza

    // Comida
    if (head.x === food.x && head.y === food.y) {
      setScore(prevScore => prevScore + 1);
      generateFood();
      // Opcional: Aumentar la velocidad del juego
      setGameSpeed(prevSpeed => Math.max(50, prevSpeed - 10));
      playFoodEat(); // Reproduce sonido al comer
    } else {
      newSnake.pop(); // Elimina la cola si no comió
    }

    setSnake(newSnake);  
  }, [snake, direction, food, gameOver, gameStarted, generateFood, playFoodEat, playGameOverSound]);

  // Maneja la lógica para cambiar la dirección
  const changeDirection = useCallback((newDirection) => {
    if (!gameStarted) return;

    const isOpposite = (dir1, dir2) => {
      return dir1.x === -dir2.x && dir1.y === -dir2.y;
    };

    if (!isOpposite(direction, newDirection)) {
      setDirection(newDirection);
    }
  }, [gameStarted, direction]);

  // Maneja los eventos del teclado para cambiar la dirección
  const handleKeyDown = useCallback((e) => {
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
        changeDirection(DIRECTIONS.UP);
        break;
      case 'ArrowDown':
      case 's':
        changeDirection(DIRECTIONS.DOWN);
        break;
      case 'ArrowLeft':
      case 'a':
        changeDirection(DIRECTIONS.LEFT);
        break;
      case 'ArrowRight':
      case 'd':
        changeDirection(DIRECTIONS.RIGHT);
        break;
      default:
        break;
    }
  }, [changeDirection]);

  // Agrega y remueve el event listener para el teclado
  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // Usa el hook personalizado para el intervalo de movimiento
  useInterval(moveSnake, gameSpeed);

  return (
    <div className="flex flex-col items-center justify-between h-screen bg-brand-bg text-brand-text p-4">
      <div className="flex flex-col items-center">
        <h1 className="text-5xl font-bold mb-2">Snake Game</h1>
        <div className="mb-4 text-2xl">Puntuación: {score} | Puntuación Máxima: {highScore}</div>
      </div>
      
      {!gameStarted && !gameOver && (
        <button
          onClick={startGame}
          className="px-8 py-4 bg-green-500 text-white font-bold rounded-full hover:bg-green-700 transition-colors mb-8"
        >
          Start Game
        </button>
      )}

      {gameOver && (
        <div className="flex flex-col items-center mb-8">
          <p className="text-3xl mb-4">Game Over!</p>
          <button
            onClick={startGame}
            className="px-8 py-4 bg-blue-500 text-white font-bold rounded-full hover:bg-blue-700 transition-colors"
          >
            Play Again
          </button>
        </div>
      )}

      <div className="flex-grow flex items-center justify-center w-full">
        <div
          className="grid border-2 border-slate-300 dark:border-slate-700 w-[90vw] h-[90vw] max-w-[min(400px,90vw)] max-h-[min(400px,90vw)]" // Responsive sizing
          style={{
            // Usa 1fr para celdas de grid responsivas dentro del contenedor de tablero responsivo
            gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)`,
            gridTemplateRows: `repeat(${BOARD_SIZE}, 1fr)`,
          }}
        >
          {/* Renderiza la serpiente */}
          {snake.map((segment, index) => (
            <div
              key={index}
              className={`bg-green-500 ${index === 0 ? 'rounded-sm' : 'rounded-full'}`}
              style={{
                gridColumnStart: segment.x + 1,
                gridRowStart: segment.y + 1,
              }}
            ></div>
          ))}

          {/* Renderiza la comida */}
          <div
            className="bg-red-500 rounded-full"
            style={{
              gridColumnStart: food.x + 1,
              gridRowStart: food.y + 1,
            }}
          ></div>
        </div>
      </div>
      
      {/* Controles Táctiles - Cruceta Clásica */}
      <div className="grid grid-cols-3 gap-2 w-fit mx-auto mt-4 lg:hidden">
        {/* Fila 1 */}
        <button 
          onClick={() => changeDirection(DIRECTIONS.UP)} 
          className="col-start-2 w-16 h-16 rounded-full bg-brand-secondary flex justify-center items-center active:scale-90 active:bg-brand-accent transition-transform"
        >
          <ArrowUp className="h-10 w-10" />
        </button>
        
        {/* Fila 2 */}
        <button 
          onClick={() => changeDirection(DIRECTIONS.LEFT)} 
          className="col-start-1 row-start-2 w-16 h-16 rounded-full bg-brand-secondary flex justify-center items-center active:scale-90 active:bg-brand-accent transition-transform"
        >
          <ArrowLeft className="h-10 w-10" />
        </button>
        <button 
          onClick={() => changeDirection(DIRECTIONS.DOWN)} 
          className="col-start-2 row-start-2 w-16 h-16 rounded-full bg-brand-secondary flex justify-center items-center active:scale-90 active:bg-brand-accent transition-transform"
        >
          <ArrowDown className="h-10 w-10" />
        </button>
        <button 
          onClick={() => changeDirection(DIRECTIONS.RIGHT)} 
          className="col-start-3 row-start-2 w-16 h-16 rounded-full bg-brand-secondary flex justify-center items-center active:scale-90 active:bg-brand-accent transition-transform"
        >
          <ArrowRight className="h-10 w-10" />
        </button>
      </div>
    </div>
  );
};

export default SnakeGame;