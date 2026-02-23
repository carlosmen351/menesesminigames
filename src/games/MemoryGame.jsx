import React, { useState, useEffect, useCallback } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { Rocket, Brain, Zap, Ghost, Star, Trophy, Target, Flame, HelpCircle, Timer, Award } from 'lucide-react';
import cn from 'classnames';
import useSound from '../hooks/useSound'; // Importar el nuevo hook

const icons = [
  { name: 'Rocket', IconComponent: Rocket },
  { name: 'Brain', IconComponent: Brain },
  { name: 'Zap', IconComponent: Zap },
  { name: 'Ghost', IconComponent: Ghost },
  { name: 'Star', IconComponent: Star },
  { name: 'Trophy', IconComponent: Trophy },
  { name: 'Target', IconComponent: Target },
  { name: 'Flame', IconComponent: Flame }
];

const shuffleArray = (array) => {
  return array.sort(() => Math.random() - 0.5);
};

const createShuffledDeck = () => {
  const duplicatedIcons = [...icons, ...icons];
  const shuffledIcons = shuffleArray(duplicatedIcons);
  return shuffledIcons.map((icon, index) => ({
    id: index,
    name: icon.name,
    IconComponent: icon.IconComponent,
    isFlipped: false,
    isMatched: false,
  }));
};

const Card = ({ card, onClick, isDisabled }) => {
  const { isFlipped, isMatched, IconComponent } = card;

  const cardContainerClasses = cn('w-full aspect-square perspective-1000 cursor-pointer', {
    'hover:scale-105 hover:shadow-lg': !isFlipped && !isMatched && !isDisabled,
    'cursor-not-allowed': isDisabled && !isFlipped,
  });

  const cardInnerClasses = cn('relative w-full h-full transition-transform duration-500 preserve-3d', {
    'rotate-y-180': isFlipped || isMatched,
  });

  return (
    <div
      className={cardContainerClasses}
      onClick={() => !isDisabled && !isFlipped && !isMatched && onClick(card.id)}
    >
      <div className={cardInnerClasses}>
        <div className={cn("absolute inset-0 backface-hidden bg-brand-secondary border border-brand-accent/20 rounded-lg flex items-center justify-center", { "opacity-0": isFlipped || isMatched })}> {/* Cara trasera */}
          <HelpCircle className="w-10 h-10 text-brand-accent" /> {/* Icono de pregunta */}
        </div>
        <div className={cn("absolute inset-0 bg-brand-accent border-2 border-brand-text rounded-lg flex items-center justify-center", { "opacity-0": !(isFlipped || isMatched) })} style={{ transform: 'rotateY(180deg)' }}> {/* Cara frontal */}
          <IconComponent size={40} className={cn('text-brand-accent transition-opacity duration-300', { 'opacity-50': isMatched })} />
        </div>
      </div>
    </div>
  );
};

const MemoryGame = () => {
  const [cards, setCards] = useState(createShuffledDeck);
  const [flippedCardIds, setFlippedCardIds] = useState([]);
  const [attempts, setAttempts] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [isDisabled, setIsDisabled] = useState(false);
  const [time, setTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [bestTime, setBestTime] = useState(() => {
    const savedBestTime = localStorage.getItem('memoramaBestTime');
    return savedBestTime ? parseInt(savedBestTime, 10) : 0;
  });

  const formatTime = (timeInSeconds) => {
    if (typeof timeInSeconds !== 'number' || timeInSeconds < 0) {
      return '00:00';
    }
    const minutes = Math.floor(timeInSeconds / 60).toString().padStart(2, '0');
    const seconds = (timeInSeconds % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  };

  const resetGame = useCallback(() => {
    setCards(createShuffledDeck());
    setFlippedCardIds([]);
    setAttempts(0);
    setMatchedPairs(0);
    setIsDisabled(false);
    setTime(0);
    setIsPlaying(false);
    if (matchedPairs === icons.length && (bestTime === 0 || time < bestTime)) {
      setBestTime(time);
    }
  }, [bestTime, matchedPairs, time]);

  // Inicializar los sonidos
  const playCardFlip = useSound('card-flip.mp3');
  const playMatchSuccess = useSound('match-success.mp3');
  const playNoMatch = useSound('no-match.mp3');
  const handleCardClick = (clickedCardId) => {
    if (isDisabled || flippedCardIds.length >= 2 || cards.find(c => c.id === clickedCardId)?.isFlipped) return;

    if (!isPlaying && matchedPairs < icons.length) {
      setIsPlaying(true);
    }

    setCards(prev => prev.map(card =>
      card.id === clickedCardId ? { ...card, isFlipped: true } : card
    ));
    playCardFlip(); // Reproduce el sonido al voltear una carta
    setFlippedCardIds(prev => [...prev, clickedCardId]);
  };

  useEffect(() => {
    if (flippedCardIds.length === 2) {
      setTimeout(() => {
        const [firstCardId, secondCardId] = flippedCardIds;
        const firstCard = cards.find(c => c.id === firstCardId);
        const secondCard = cards.find(c => c.id === secondCardId);

        if (firstCardId !== secondCardId) {
          setAttempts(prev => prev + 1);
        }

        if (firstCard && secondCard && firstCard.name === secondCard.name) {
          setCards(prevCards => prevCards.map(card =>
            card.name === firstCard.name ? { ...card, isMatched: true } : card
          ));
          playMatchSuccess(); // Reproduce sonido de éxito al encontrar un par
          setMatchedPairs(prev => prev + 1);
          setFlippedCardIds([]);
          setIsDisabled(false);
        } else {
          setIsDisabled(true);
          setTimeout(() => {
            setCards(prevCards => prevCards.map(card =>
              (card.id === firstCardId || card.id === secondCardId) ? { ...card, isFlipped: false } : card
            ));
            setFlippedCardIds([]);
            setIsDisabled(false);
          }, 1000);
        }
      }, 0);
    }
  }, [flippedCardIds, cards, playMatchSuccess, playNoMatch]);

  const allMatched = matchedPairs === icons.length;

  useEffect(() => {
    if (allMatched && (bestTime === 0 || time < bestTime)) {
      localStorage.setItem('memoramaBestTime', time.toString());
    }
  }, [allMatched, time, bestTime]);

  useEffect(() => {
    let interval;
    if (isPlaying) {
      interval = setInterval(() => {
        setTime(prevTime => prevTime + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-brand-bg text-brand-text p-4 sm:p-6">
      <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">Memorama</h1>
      <div className="flex items-center flex-wrap justify-center gap-x-8 gap-y-4 mb-8">
        <p className="text-2xl font-semibold">Intentos: <span className="text-brand-accent">{attempts}</span></p>
        <p className="text-2xl font-semibold">Pares: <span className="text-brand-accent">{matchedPairs} / {icons.length}</span></p>
        <div className="flex items-center gap-2 text-2xl font-semibold">
          <Timer className="text-brand-accent" />
          <span className="text-brand-accent">{formatTime(time)}</span>
        </div>
        {bestTime > 0 && (
          <div className="flex items-center gap-2 text-2xl font-semibold">
            <Award className="text-brand-accent" />
            <span className="text-brand-accent">{formatTime(bestTime)}</span>
          </div>
        )}
        <button
          onClick={resetGame}
          className="px-6 py-2 bg-brand-accent text-white font-bold rounded-lg hover:opacity-90 transition-colors"
        >
          Reiniciar
        </button>
      </div>

      <AnimatePresence>
        {allMatched && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex flex-col items-center mb-8 p-6 bg-brand-accent/80 dark:bg-brand-accent/80 rounded-lg shadow-lg text-white"
          >
            <p className="text-4xl font-bold mb-4">¡Felicidades!</p>
            <p className="text-2xl">Has encontrado todos los pares en {attempts} intentos.</p>
            <p className="text-2xl mb-4">Tu tiempo: {formatTime(time)}</p>
            {time < bestTime && <p className="text-2xl font-bold text-yellow-300">¡Nuevo Récord!</p>}
            <button
              onClick={resetGame}
              className="px-8 py-4 mt-4 bg-brand-accent text-white font-bold rounded-full hover:opacity-90 transition-colors"
            >
              Reiniciar
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      
      {!allMatched && (  
         <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 w-full max-w-md mx-auto">
         {cards.map((card) => (
           <Card
             key={card.id}
             card={card}
             onClick={handleCardClick}
             isDisabled={isDisabled || (flippedCardIds.length >= 2)}
           />
         ))}
       </div>
      )}
    </div>
  );
};

export default MemoryGame;
