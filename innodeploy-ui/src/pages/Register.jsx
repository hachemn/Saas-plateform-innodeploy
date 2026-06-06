import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm]       = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async () => {
    if (!form.name || !form.email || !form.password) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('https://unmovable-tilt-mockup.ngrok-free.dev/api/auth/register', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(form),
      });

      const data = await response.json();

      if (data.success) {
        // Sauvegarde le token et l'utilisateur
        localStorage.setItem('token', data.token);
        localStorage.setItem('user',  JSON.stringify(data.user));
        // Redirige vers le Dashboard
        navigate('/dashboard');
      } else {
        setError(data.message);
      }

    } catch (err) {
      setError('Cannot connect to backend');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
      <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="text-3xl font-bold text-blue-400 mb-2">🚀 InnoDeploy</div>
          <p className="text-gray-400 text-sm">Create your account</p>
        </div>

        {/* Name */}
        <div className="mb-5">
          <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">
            Full Name
          </label>
          <input
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            placeholder="Nourhen Hachem"
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500 placeholder-gray-600"
          />
        </div>

        {/* Email */}
        <div className="mb-5">
          <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">
            Email
          </label>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="nourhen@example.com"
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500 placeholder-gray-600"
          />
        </div>

        {/* Password */}
        <div className="mb-6">
          <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">
            Password
          </label>
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="••••••••"
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500 placeholder-gray-600"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-900 border border-red-700 rounded-lg p-3 mb-4 text-red-400 text-sm">
            ❌ {error}
          </div>
        )}

        {/* Button */}
        <button
          onClick={handleRegister}
          disabled={loading || !form.name || !form.email || !form.password}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 py-3 rounded-lg font-semibold text-sm transition-colors"
        >
          {loading ? '⏳ Creating account...' : '→ Create Account'}
        </button>

        {/* Login link */}
        <p className="text-center text-gray-500 text-sm mt-6">
          Already have an account?{' '}
          <span
            onClick={() => navigate('/login')}
            className="text-blue-400 cursor-pointer hover:underline"
          >
            Sign in
          </span>
        </p>

      </div>
    </div>
  );
}
