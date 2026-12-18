import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext.jsx';

export default function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button className={`theme-toggle ${className}`.trim()} type="button" onClick={toggleTheme} aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'} aria-pressed={isDark}>
      {isDark ? <Sun size={17} /> : <Moon size={17} />}
      <span>{isDark ? 'Terang' : 'Gelap'}</span>
    </button>
  );
}
