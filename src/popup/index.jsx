import { createRoot } from 'react-dom/client';
import css from './popup.css';
import App from './App.jsx';

const style = document.createElement('style');
style.textContent = css;
document.head.append(style);

createRoot(document.getElementById('root')).render(<App />);