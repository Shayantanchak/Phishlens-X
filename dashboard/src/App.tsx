
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Layout
import Layout from './components/Layout';

// Pages
import Home from './pages/Home';
import ThreatIntel from './pages/ThreatIntel';
import TapiaEngine from './pages/TapiaEngine';
import Quarantine from './pages/Quarantine';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="threat-intel" element={<ThreatIntel />} />
          <Route path="tapia-engine" element={<TapiaEngine />} />
          <Route path="quarantine" element={<Quarantine />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
