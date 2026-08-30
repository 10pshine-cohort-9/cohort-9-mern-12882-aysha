import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button onClick={toggleTheme} aria-label="Toggle dark mode">
      {theme === 'light' ? 'Dark mode' : 'Light mode'}
    </button>
  );
}
