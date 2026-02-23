import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './index.css';

import Layout from './components/Layout';
import Home from './pages/Home';
import SimonSaysGame from './games/SimonSays'; // Renombrado para evitar conflicto si hubiera un componente 'SimonSays' genérico
import SnakeGame from './games/SnakeGame'; // Usar el componente completo
import MemoryGame from './games/MemoryGame'; // Usar el componente completo

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />, // Usar el componente Layout para la navegación y estructura
    children: [
      { index: true, element: <Home /> },
      { path: 'simon-dice', element: <SimonSaysGame /> },
      { path: 'snake', element: <SnakeGame /> },
      { path: 'memory-match', element: <MemoryGame /> },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
