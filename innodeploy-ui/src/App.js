import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Landing        from './pages/Landing';
import Dashboard      from './pages/Dashboard';
import Deploy         from './pages/Deploy';
import Login          from './pages/Login';
import Register       from './pages/Register';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/"          element={<Landing />} />
        <Route path="/login"     element={<Login />} />
        <Route path="/register"  element={<Register />} />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/deploy"    element={
          <ProtectedRoute>
            <Deploy />
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
