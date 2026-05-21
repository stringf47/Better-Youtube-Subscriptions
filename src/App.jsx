import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ListsProvider, useLists } from './context/ListsContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ListPage from './pages/ListPage';
import ListEditor from './pages/ListEditor';
import Search from './pages/Search';
import Settings from './pages/Settings';
import './styles/index.css';

function AppContent() {
  const { apiKey, loading } = useLists();

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          color: 'var(--text-muted)',
          fontFamily: 'var(--font-display)',
          fontSize: '14px',
          letterSpacing: '0.1em',
        }}
      >
        LOADING...
      </div>
    );
  }

  // First-time setup: no API key
  if (!apiKey) {
    return <Settings firstTime />;
  }

  return (
    <div className="noise" style={{ minHeight: '100vh' }}>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/list/new" element={<ListEditor isNew />} />
        <Route path="/list/:id" element={<ListPage />} />
        <Route path="/list/:id/edit" element={<ListEditor />} />
        <Route path="/search" element={<Search />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <ListsProvider>
      <Router>
        <AppContent />
      </Router>
    </ListsProvider>
  );
}
