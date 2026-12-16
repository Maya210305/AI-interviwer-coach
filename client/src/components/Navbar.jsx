// client/src/components/Navbar.jsx — Responsive navigation bar with adaptive contrast
import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Brain, Sun, Moon, LogOut, User, MessageSquare } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isLanding = location.pathname === '/';
  const isOverDarkHero = isLanding && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinks = isAuthenticated
    ? [
        { label: 'Dashboard', to: '/dashboard' },
        { label: 'Resume', to: '/resume' },
        { label: 'New Interview', to: '/setup' },
        { label: 'AI Coach', to: '/chat', icon: MessageSquare },
      ]
    : [
        { label: 'Features', to: '/#features', isHash: true },
        { label: 'How It Works', to: '/#how-it-works', isHash: true },
        { label: 'Pricing', to: '/#pricing', isHash: true },
      ];

  const linkClass = (to) => {
    const active = location.pathname === to;
    if (isOverDarkHero) {
      return `text-sm font-medium transition-colors flex items-center gap-1.5 ${
        active ? 'text-white font-semibold' : 'text-gray-300 hover:text-white'
      }`;
    }
    return `text-sm font-medium transition-colors flex items-center gap-1.5 ${
      active
        ? 'text-primary-600 dark:text-primary-400 font-semibold'
        : 'text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400'
    }`;
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isOverDarkHero
          ? 'bg-dark-900/40 backdrop-blur-md border-b border-white/5'
          : 'bg-white/90 dark:bg-dark-800/90 backdrop-blur-xl border-b border-gray-200/60 dark:border-white/5 shadow-sm'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-bold text-xl">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-glow-blue">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <span className={isOverDarkHero ? 'text-white' : 'gradient-text'}>InterviewAI</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((link) =>
            link.isHash ? (
              <a key={link.to} href={link.to} className={linkClass(link.to)}>
                {link.label}
              </a>
            ) : (
              <Link key={link.to} to={link.to} className={linkClass(link.to)}>
                {link.icon && <link.icon className="w-4 h-4" />}
                {link.label}
              </Link>
            )
          )}
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-3">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            id="theme-toggle"
            aria-label="Toggle dark mode"
            className={`p-2 rounded-lg transition-colors ${
              isOverDarkHero
                ? 'text-gray-200 hover:bg-white/10'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-600'
            }`}
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {isAuthenticated ? (
            <div className="hidden md:flex items-center gap-3">
              <div className="flex items-center gap-2">
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.displayName || 'Profile'}
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full object-cover border border-white/20"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                )}
                <span
                  className={`text-sm font-medium max-w-[140px] truncate ${
                    isOverDarkHero ? 'text-gray-100' : 'text-gray-700 dark:text-gray-200'
                  }`}
                >
                  {user?.displayName || user?.email}
                </span>
              </div>
              <button
                onClick={handleLogout}
                id="logout-btn"
                className={`text-sm py-2 px-4 rounded-xl font-semibold inline-flex items-center gap-2 transition-all ${
                  isOverDarkHero
                    ? 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
                    : 'btn-secondary'
                }`}
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-3">
              <Link
                to="/login"
                className={`text-sm py-2 px-4 rounded-xl font-semibold transition-all ${
                  isOverDarkHero
                    ? 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
                    : 'btn-secondary'
                }`}
              >
                Login
              </Link>
              <Link to="/signup" className="btn-primary text-sm py-2 px-4">
                Sign Up Free
              </Link>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            id="mobile-menu-toggle"
            className={`md:hidden p-2 rounded-lg transition-colors ${
              isOverDarkHero
                ? 'text-white hover:bg-white/10'
                : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-dark-600'
            }`}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden bg-white/95 dark:bg-dark-800/95 backdrop-blur-xl border-t border-gray-200/50 dark:border-white/5"
          >
            <div className="px-4 py-4 flex flex-col gap-3">
              {navLinks.map((link) =>
                link.isHash ? (
                  <a
                    key={link.to}
                    href={link.to}
                    onClick={() => setMenuOpen(false)}
                    className="text-sm font-medium text-gray-700 dark:text-gray-200 py-2 border-b border-gray-100 dark:border-white/5"
                  >
                    {link.label}
                  </a>
                ) : (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMenuOpen(false)}
                    className="text-sm font-medium text-gray-700 dark:text-gray-200 py-2 border-b border-gray-100 dark:border-white/5 flex items-center gap-2"
                  >
                    {link.icon && <link.icon className="w-4 h-4" />}
                    {link.label}
                  </Link>
                )
              )}
              {isAuthenticated ? (
                <button
                  onClick={() => {
                    handleLogout();
                    setMenuOpen(false);
                  }}
                  className="btn-secondary text-sm mt-2"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              ) : (
                <div className="flex flex-col gap-2 mt-2">
                  <Link to="/login" onClick={() => setMenuOpen(false)} className="btn-secondary text-sm">
                    Login
                  </Link>
                  <Link to="/signup" onClick={() => setMenuOpen(false)} className="btn-primary text-sm">
                    Sign Up Free
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
