import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { GLOBAL_STYLES } from './lib/utils';
import Nav from './components/Nav';
import Footer from './components/Footer';
import SimulatePage from './pages/SimulatePage';
import LoadingPage from './pages/LoadingPage';
import ResultsPage from './pages/ResultsPage';
import DashboardPage from './pages/DashboardPage';
import ChatPage from './pages/ChatPage';

function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = GLOBAL_STYLES;
    document.head.appendChild(style);
    return () => { document.head.removeChild(style); };
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/simulate" replace />} />
        <Route element={<Layout />}>
          <Route path="/simulate" element={<SimulatePage />} />
          <Route path="/simulate/:simulationId/loading" element={<LoadingPage />} />
          <Route path="/results/:simulationId" element={<ResultsPage />} />
          <Route path="/results/:simulationId/dashboard" element={<DashboardPage />} />
          <Route path="/results/:simulationId/chat/:agentId" element={<ChatPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
