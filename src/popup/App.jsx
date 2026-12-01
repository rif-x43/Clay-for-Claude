import { useTheme } from './useTheme.js';
import Header from './Header.jsx';
import Accounts from './Accounts.jsx';

export default function App() {
  const [theme, toggle] = useTheme();
  return (
    <div className="shell">
      <Header theme={theme} onToggle={toggle} />
      <main className="body">
        <Accounts />
      </main>
    </div>
  );
}