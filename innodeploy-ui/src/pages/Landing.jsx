import { useNavigate } from 'react-router-dom';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-900 text-white">

      {/* Navbar */}
      <nav className="flex justify-between items-center px-10 py-5 border-b border-gray-800">
        <div className="text-2xl font-bold text-blue-400">🚀 InnoDeploy</div>
        <button
          onClick={() => navigate('/login')}
          className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg font-semibold"
        >
          Get Started
        </button>
      </nav>

      {/* Hero */}
      <div className="flex flex-col items-center justify-center text-center px-10 py-24">
        <div className="text-xs uppercase tracking-widest text-blue-400 border border-blue-900 px-4 py-1 rounded-full mb-6">
          Cloud-Native DevOps Platform
        </div>
        <h1 className="text-6xl font-bold mb-6">
          Deploy in <span className="text-blue-400">5 minutes</span>,<br />not 5 days
        </h1>
        <p className="text-xl text-gray-400 mb-10 max-w-2xl">
          InnoDeploy automates your entire deployment pipeline on AWS Kubernetes.
          No DevOps knowledge required.
        </p>
        <div className="flex gap-4">
          <button
            onClick={() => navigate('/deploy')}
            className="bg-blue-600 hover:bg-blue-700 px-8 py-4 rounded-lg text-lg font-semibold"
          >
            → Deploy Now
          </button>
          <button
            onClick={() => navigate('/login')}
            className="border border-gray-600 hover:border-blue-400 px-8 py-4 rounded-lg text-lg"
          >
            View Dashboard
          </button>
        </div>
      </div>

      {/* Features */}
      <div className="px-16 pb-24">
        <p className="text-center text-xs uppercase tracking-widest text-gray-500 mb-8">
          Everything you need
        </p>
        <div className="grid grid-cols-3 gap-6">
          {[
            { icon: '🐳', title: 'Auto Dockerfile', desc: 'Detects Node.js, Python, React and generates the perfect Dockerfile automatically.' },
            { icon: '⚡', title: 'CI/CD Pipeline', desc: 'Git push triggers build, test, and deploy automatically via GitHub Actions.' },
            { icon: '📊', title: 'Canary Deploy', desc: 'Progressive rollout 20% → 50% → 100% with instant rollback on failure.' },
            { icon: '📈', title: 'Monitoring', desc: 'Prometheus + Grafana dashboards. CPU, memory, pods — all in one view.' },
            { icon: '🔔', title: 'Alerting', desc: 'Discord & Gmail alerts for crashes, high memory, and downtime instantly.' },
            { icon: '🔒', title: 'HTTPS by default', desc: "Let's Encrypt + cert-manager. Every app gets a secure URL automatically." },
          ].map((f, i) => (
            <div key={i} className="bg-gray-800 border border-gray-700 rounded-xl p-6">
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-800 px-10 py-6 flex justify-between items-center text-sm text-gray-500">
        <span>🚀 InnoDeploy — PFE Master 2026</span>
        <span>AWS us-east-1 · EKS 1.30 · 3 nodes</span>
      </div>

    </div>
  );
}
