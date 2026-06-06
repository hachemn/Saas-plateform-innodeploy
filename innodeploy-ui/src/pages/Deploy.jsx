import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Deploy() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name:     '',
    github:   '',
    type:     'nodejs',
    env:      'dev',
    replicas: '1',
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleDeploy = async () => {
    setError(null);
    setSubmitted(false);
    setError(null);
    setSubmitted(false);
    if (!form.name || !form.github) return;

    setLoading(true);
    // Redirige vers dashboard après 2 secondes
    setTimeout(() => navigate('/dashboard'), 2000);
    setError(null);

    try {
      const response = await fetch('https://unmovable-tilt-mockup.ngrok-free.dev/api/deploy', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + localStorage.getItem('token') },
        body:    JSON.stringify(form),
      });

      const data = await response.json();

      if (data.success) {
        setSubmitted(true);
      } else {
        setError(data.message || 'Deployment failed');
      }

    } catch (err) {
      if (err.message && err.message.includes('fetch')) {
        navigate('/dashboard');
      } else {
        setError('Cannot connect to backend. Is it running?');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex">

      {/* Sidebar */}
      <div className="w-14 bg-gray-950 border-r border-gray-800 flex flex-col items-center py-5 gap-6">
        <div className="text-blue-400 text-xl cursor-pointer" onClick={() => navigate('/')}>🚀</div>
        <div className="text-gray-600 text-lg cursor-pointer" onClick={() => navigate('/dashboard')}>▦</div>
        <div className="text-gray-600 text-lg cursor-pointer">⎇</div>
        <div className="text-gray-600 text-lg cursor-pointer">📊</div>
        <div className="text-gray-600 text-lg cursor-pointer">🔔</div>
        <div className="flex-1" />
        <div className="text-gray-600 text-lg cursor-pointer">⚙️</div>
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col">

        {/* Topbar */}
        <div className="flex justify-between items-center px-8 py-4 border-b border-gray-800">
          <div>
            <h1 className="text-lg font-semibold">New Deployment</h1>
            <p className="text-xs text-gray-500">innodeploy-cluster · us-east-1 · EKS 1.30</p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="border border-gray-700 hover:border-blue-400 hover:text-blue-400 px-5 py-2 rounded-lg text-sm transition-colors"
          >
            ← Back to Dashboard
          </button>
        </div>

        {/* Form */}
        <div className="flex justify-center items-start p-12">
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 w-full max-w-xl">

            <h2 className="text-xl font-bold mb-1">Deploy your app</h2>
            <p className="text-gray-400 text-sm mb-8">Fill in the details and we handle the rest.</p>

            {/* Project Name */}
            <div className="mb-5">
              <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">
                Project Name
              </label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="my-awesome-app"
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500 placeholder-gray-600"
              />
            </div>

            {/* GitHub URL */}
            <div className="mb-5">
              <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">
                GitHub Repository URL
              </label>
              <input
                name="github"
                value={form.github}
                onChange={handleChange}
                placeholder="https://github.com/username/repo"
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500 placeholder-gray-600"
              />
            </div>

            {/* Project Type */}
            <div className="mb-5">
              <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">
                Project Type
              </label>
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500"
              >
                <option value="nodejs">Node.js</option>
                <option value="python">Python</option>
                <option value="react">React</option>
              </select>
            </div>

            {/* Environment */}
            <div className="mb-5">
              <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">
                Environment
              </label>
              <div className="flex gap-3">
                {['dev', 'staging', 'prod'].map((e) => (
                  <button
                    key={e}
                    onClick={() => setForm({ ...form, env: e })}
                    className={`flex-1 py-2 rounded-lg text-sm font-semibold border transition-colors ${
                      form.env === e
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-gray-900 border-gray-700 text-gray-400 hover:border-blue-400'
                    }`}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>

            {/* Replicas */}
            <div className="mb-8">
              <label className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">
                Replicas
              </label>
              <div className="flex gap-3">
                {['1', '2', '3'].map((r) => (
                  <button
                    key={r}
                    onClick={() => setForm({ ...form, replicas: r })}
                    className={`flex-1 py-2 rounded-lg text-sm font-semibold border transition-colors ${
                      form.replicas === r
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-gray-900 border-gray-700 text-gray-400 hover:border-blue-400'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div className="bg-red-900 border border-red-700 rounded-lg p-3 mb-4 text-red-400 text-sm">
                ❌ {error}
              </div>
            )}

            {/* Submit / Success */}
            {!submitted ? (
              <button
                onClick={handleDeploy}
                disabled={loading || !form.name || !form.github}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 py-3 rounded-lg font-semibold text-sm transition-colors"
              >
                {loading ? '⏳ Deploying...' : '🚀 Deploy Now'}
              </button>
            ) : (
              <div className="bg-green-900 border border-green-700 rounded-lg p-4 text-center">
                <p className="text-green-400 font-semibold">✅ Deployment submitted!</p>
                <p className="text-green-600 text-xs mt-1">
                  ArgoCD will sync <span className="text-green-400">{form.name}</span> to <span className="text-green-400">{form.env}</span> in seconds.
                </p>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="mt-4 text-xs text-blue-400 hover:underline"
                >
                  → View in Dashboard
                </button>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
