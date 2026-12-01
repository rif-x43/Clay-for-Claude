import { useTheme } from './useTheme.js';
import Header from './Header.jsx';

export default function App() {
  const [theme, toggle] = useTheme();
  return (
    <div className="shell">
      <Header theme={theme} onToggle={toggle} />
      <main className="body">
        <div className="card">
          <span className="dot" />
          Accounts will appear here.
        </div>
      </main>
    </div>
  );
}