import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import BookDemoPopup from './components/layout/BookDemoPopup';
import CardShares from './components/CardShares';
import FuseHomePage from './pages/FuseHomePage';
import InteractiveTourPage from './pages/InteractiveTourPage';
import ResourcesPage from './pages/ResourcesPage';
import ProductsPage from './pages/ProductsPage';
import SpectraCaseStudyPage from './pages/SpectraCaseStudyPage';
import PactifyCaseStudyPage from './pages/PactifyCaseStudyPage';
import BookDemoPage from './pages/BookDemoPage';

/** Videos moved into Resources; keep old /videos links (including ?play=) working. */
function VideosRedirect() {
  const params = new URLSearchParams(useLocation().search);
  params.set('tab', 'videos');
  return <Navigate to={`/resources?${params}`} replace />;
}

/** Share buttons stay on the pages that have share previews; the new homepage has none. */
function PageShares() {
  return useLocation().pathname === '/' ? null : <CardShares />;
}

export default function App() {
  return (
    <BrowserRouter>
      <BookDemoPopup />
      <PageShares />
      <Routes>
        <Route path="/" element={<FuseHomePage />} />
        <Route path="/interactive-tour" element={<InteractiveTourPage />} />
        <Route path="/resources" element={<ResourcesPage />} />
        <Route path="/videos" element={<VideosRedirect />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/book-demo" element={<BookDemoPage />} />
        <Route path="/industries/spectra" element={<SpectraCaseStudyPage />} />
        <Route path="/industries/pactify" element={<PactifyCaseStudyPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
