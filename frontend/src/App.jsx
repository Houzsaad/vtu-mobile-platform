import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Register from './components/Register';
import Login from './components/Login';
import Dashboard from './components/Dasboard';
import Profile from './components/Profile';
import ChangePassword from './components/ChangePassword';
import ChangePin from './components/ChangePIN';
import History from './components/History';
import Airtime from './components/Airtime';
import Data from './components/Data';
import Fund from './components/Fund';
import ForgotPassword from './components/ForgotPassword';


function App() {
  useEffect(() => {
    const saved = localStorage.getItem('theme');
    if (saved) document.documentElement.setAttribute('data-theme', saved);
  }, []);

  return (
    <Routes>
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Register />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/change-password" element={<ChangePassword />} />
      
      <Route path="/forgot-password" element={<ForgotPassword />} />

      <Route path="/change-pin" element={<ChangePin />} />
      <Route path="/history" element={<History />} />
      <Route path="/airtime" element={<Airtime />} />
      <Route path="/data" element={<Data />} />
      <Route path="/fund" element={<Fund />} />

    </Routes>
  );
}

export default App;