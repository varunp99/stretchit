import '@fontsource-variable/schibsted-grotesk';
import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import Explorer from './pages/Explorer';
import './styles.css';
const About = lazy(() => import('./pages/About'));
const MusclePage = lazy(() => import('./pages/MusclePage'));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Explorer />} />
          <Route path="/muscle/:id" element={<MusclePage />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<main className="lost"><h1>Page not found</h1><Link to="/">Go to the body map</Link></main>} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  </StrictMode>,
);
