import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard';
import KhutbahBuilder from './pages/KhutbahBuilder';
import Library from './pages/Library';
import Templates from './pages/Templates';
import ContentLibrary from './pages/ContentLibrary';
import DeliveryMode from './pages/DeliveryMode';

function App() {
  return (
    <AppProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/builder/:id?" element={<KhutbahBuilder />} />
            <Route path="/library" element={<Library />} />
            <Route path="/templates" element={<Templates />} />
            <Route path="/content" element={<ContentLibrary />} />
            <Route path="/delivery/:id" element={<DeliveryMode />} />
          </Routes>
        </Layout>
      </Router>
    </AppProvider>
  );
}

export default App;