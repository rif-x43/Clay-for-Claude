import ThemeToggle from './ThemeToggle.jsx';

export default function Header({ theme, onToggle }) {
  const logo = theme === 'dark' ? 'brandings/logo_white.svg' : 'brandings/logo_black.svg';
  return (
    <header className="hdr">
      <img className="logo" src={logo} alt="" />
      <span className="brand">Clay</span>
      <ThemeToggle theme={theme} onToggle={onToggle} />
    </header>
  );
}