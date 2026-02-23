import React from 'react';
import { Link } from 'react-router-dom';
import { Cpu, Gamepad2, Copy } from 'lucide-react';

const games = [
  {
    name: 'Simon Says',
    path: '/simon-dice',
    icon: <Cpu size={48} className="text-brand-accent" />,
    description: 'Test your memory by following the sequence of colors and sounds.'
  },
  {
    name: 'Snake',
    path: '/snake',
    icon: <Gamepad2 size={48} className="text-brand-accent" />,
    description: 'Control the snake to eat the food and grow longer, but don’t hit the walls or yourself!'
  },
  {
    name: 'Memory Match',
    path: '/memory-match',
    icon: <Copy size={48} className="text-brand-accent" />,
    description: 'Find all the matching pairs of cards on the board.'
  }
];

const GameCard = ({ game }) => (
  <Link 
    to={game.path} 
    className="group relative block p-8 h-full rounded-2xl overflow-hidden 
                  bg-brand-secondary/50 dark:bg-brand-secondary/50 
                  backdrop-blur-md 
                  border border-brand-text/10 dark:border-brand-text/10 
                  transform hover:scale-105 
                  hover:border-brand-accent/50 
                  dark:hover:shadow-[0_0_20px_var(--brand-accent)]
                  transition-all duration-300"  >
    <div className="flex flex-col items-center text-center">
      <div className="mb-4">
        {game.icon}
      </div>
      <h3 className="text-2xl font-bold text-brand-text mb-2">{game.name}</h3>
      <p className="text-brand-text-muted text-sm">{game.description}</p>
    </div>
  </Link>
);

const Home = () => {
  return (
    <div className="min-h-screen dark:bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] dark:from-slate-900 dark:via-purple-900 dark:to-black font-sans p-4 sm:p-6">
      <main className="container mx-auto py-0 lg:py-24"> {/* Ajuste de padding vertical: solo en web */}
        <div className="text-center mb-16">
          <h1 className="text-3xl sm:text-5xl md:text-7xl font-extrabold tracking-tight mb-4 text-brand-text">
            Meneses <span className="text-purple-600">MiniGames</span>
          </h1>
          <p className="text-xl text-brand-text-muted">Select a game to play!</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {games.map((game) => (
            <GameCard key={game.name} game={game} />
          ))}
        </div>
      </main>
    </div>
  );
};

export default Home;
