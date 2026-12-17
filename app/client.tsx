import { hydrateRoot } from 'react-dom/client';
import Portfolio from './page';

hydrateRoot(document.getElementById('portfolio')!, <Portfolio />);
