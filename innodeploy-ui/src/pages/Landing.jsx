import { useNavigate } from 'react-router-dom';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-900 text-white">

      {/* Navbar */}
      <nav className="flex justify-between items-center px-10 py-5 border-b border-gray-800">
        <div className="text-2xl font-bold text-blue-400">🚀 InnoDeploy</div>
        <button
          onClick={() => navigate('/dashboard')}
          className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg font-semibold"
        >
          Get Started
        </button>
      </nav>

      {/* Hero Section */}
      <div className="flex flex-col items-center justify-center text-center px-10 py-32">
        <h1 className="text-6xl font-bold mb-6">
          Deploy Your App in <span className="text-blue-400">Minutes</span>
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
            Deploy Now
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="border border-gray-600 hover:border-blue-400 px-8 py-4 rounded-lg text-lg"
          >
            View Dashboard
          </button>
        </div>
      </div>

    </div>
  );
}
