import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LocationProvider } from './context/LocationContext';
import { PageLayout } from './components/layout/PageLayout';
import { LandingPage } from './pages/LandingPage';
import { ExplorePage } from './pages/ExplorePage';
import { DestinationDetailPage } from './pages/DestinationDetailPage';
import { ComparisonPage } from './pages/ComparisonPage';
import { TripPlannerPage } from './pages/TripPlannerPage';
import { MapPage } from './pages/MapPage';
import { AssistantPage } from './pages/AssistantPage';

export function App() {
  return (
    <LocationProvider>
      <BrowserRouter>
        <PageLayout>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="/destination/:slug" element={<DestinationDetailPage />} />
            <Route path="/compare" element={<ComparisonPage />} />
            <Route path="/trip-planner" element={<TripPlannerPage />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/assistant" element={<AssistantPage />} />
          </Routes>
        </PageLayout>
      </BrowserRouter>
    </LocationProvider>
  );
}

export default App;
