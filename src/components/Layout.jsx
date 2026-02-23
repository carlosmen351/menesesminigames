import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom'; // Importar useLocation
import { Menu, X } from 'lucide-react';
import cn from 'classnames'; // Importar classnames para combinar clases condicionalmente
import ThemeToggle from './ThemeToggle'; // Importar el componente ThemeToggle real

const Layout = () => {
  const [isOpen, setIsOpen] = useState(false); // Lógica de Estado: Implementa const [isOpen, setIsOpen] = useState(false)

  const toggleMenu = () => { // Lógica de Estado: y una función toggleMenu.
    setIsOpen(prev => !prev);
  };
  const location = useLocation(); // Obtener la ubicación actual para el indicador de enlace activo

  const navLinks = [
    { name: 'Simon Says', path: '/simon-dice' },
    { name: 'Snake', path: '/snake' },
    { name: 'Memory Match', path: '/memory-match' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-brand-bg/80 backdrop-blur-md border-b border-brand-accent/20 shadow-md">
        <div className="container mx-auto h-16 flex items-center justify-between px-4 md:px-8">
          <Link to="/" className="text-2xl font-bold text-brand-text dark:text-brand-text-dark"> {/* Verificado font-bold y colores de marca */}
            Meneses <span className="text-purple-600">MiniGames</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-6">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={cn(
                  "transition-colors duration-200",
                  { "text-brand-accent font-semibold": location.pathname === link.path }, // Estilo para enlace activo
                  { "text-brand-text/70 dark:text-brand-text/70 hover:text-brand-accent dark:hover:text-brand-accent": location.pathname !== link.path } // Estilo para enlace inactivo y hover
                )}
              >
                {link.name}
              </Link>
            ))}
            <div className="ml-4"> {/* Margen a la izquierda para ThemeToggle */}
              <ThemeToggle />
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden">
            <button
              onClick={toggleMenu} // Botón Hamburguesa: Vincula el icono de menú en el Navbar principal para que ejecute setIsOpen(true).
              className="p-2 rounded-md text-brand-text dark:text-brand-text-dark hover:bg-brand-primary/20 focus:outline-none focus:ring-2 focus:ring-brand-accent"
              aria-label="Open mobile menu"
            >
              <Menu size={28} />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 bg-white dark:bg-black z-[999] transform transition-transform duration-300 ${ // Fondo blanco en modo claro, negro en modo oscuro para máxima opacidad y contraste
          isOpen ? 'translate-x-0' : 'translate-x-full' // Menú Móvil (Contenedor): Modifica el div del menú móvil para que su clase transform dependa de isOpen
        } lg:hidden`}
      >
        <div className="flex justify-end p-4">
          <button
            onClick={toggleMenu} // Añade un botón de cierre (X de lucide-react) dentro del menú móvil para poder ocultarlo.
            className="p-2 rounded-md text-black dark:text-white hover:bg-brand-primary/20 focus:outline-none focus:ring-2 focus:ring-brand-accent"
            aria-label="Close mobile menu"
          >
            <X size={28} />
          </button>
        </div>
        <nav className="flex flex-col items-center space-y-8 mt-10">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              onClick={toggleMenu} // Cierra el menú al hacer clic en un enlace
              className={cn(
                "text-3xl font-semibold transition-colors duration-200",
                { "text-brand-accent": location.pathname === link.path }, // Estilo para enlace activo en móvil
                { "text-black dark:text-white hover:text-brand-accent dark:hover:text-brand-accent": location.pathname !== link.path } // Estilo para enlace inactivo y hover en móvil
              )}
            >
              {link.name}
            </Link>
          ))}
          <div className="mt-8">
            <ThemeToggle />
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <main className="flex-grow pt-16"> {/* Añadido padding-top para evitar solapamiento con el Navbar sticky */}
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;