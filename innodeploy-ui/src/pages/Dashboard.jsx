import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

const statusStyle = {
  Running: 'bg-green-900 text-green-400',
  Deploying: 'bg-blue-900 text-blue-400',
  Pending: 'bg-gray-800 text-gray-400',
  Failed: 'bg-red-900 text-red-400',
  CrashLoop: 'bg-red-900 text-red-400',
  'Canary 50%': 'bg-yellow-900 text-yellow-400',
};

const envStyle = {
  prod: 'bg-green-900 text-green-400',
  dev: 'bg-blue-900 text-blue-400',
  staging: 'bg-yellow-900 text-yellow-400',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cluster, setCluster] = useState({ cpu: '0', mem: '0', pods: 0 });
  const [metrics, setMetrics] = useState({});
  const cpuChartRef = useRef(null);
  const memChartRef = useRef(null);
  const statusChartRef = useRef(null);
  const cpuChartInstance = useRef(null);
  const memChartInstance = useRef(null);
  const statusChartInstance = useRef(null);
  const token = localStorage.getItem('token');

  const fetchProjects = () => {
    fetch('https://unmovable-tilt-mockup.ngrok-free.dev/api/projects', {
      headers: { Authorization: 'Bearer ' + token },
    })
      .then(res => res.json())
      .then(data => {
        const safeProjects = Array.isArray(data) ? data : Array.isArray(data.projects) ? data.projects : [];
        setProjects(safeProjects);
        setLoading(false);
      })
      .catch(() => { setProjects([]); setLoading(false); });
  };

  const fetchCluster = () => {
    fetch('https://unmovable-tilt-mockup.ngrok-free.dev/api/metrics/cluster', {
      headers: { Authorization: 'Bearer ' + token },
    })
      .then(res => res.json())
      .then(data => { if (data.success) setCluster(data); });
  };

  const fetchMetrics = (projectList) => {
    projectList.forEach(p => {
      fetch(`https://unmovable-tilt-mockup.ngrok-free.dev/api/metrics/${p.name}`, {
        headers: { Authorization: 'Bearer ' + token },
      })
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            setMetrics(prev => ({ ...prev, [p.name]: { cpu: data.cpu, mem: data.mem } }));
          }
        });
    });
  };

  useEffect(() => {
    fetchProjects();
    fetchCluster();
    const interval = setInterval(() => { fetchProjects(); fetchCluster(); }, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (projects.length > 0) fetchMetrics(projects);
  }, [projects]);

  useEffect(() => {
    if (projects.length === 0) return;
    const labels = projects.map(p => p.name.length > 10 ? p.name.substring(0, 10) + '...' : p.name);
    const cpuData = projects.map(p => parseFloat(metrics[p.name]?.cpu || '0'));
    const memData = projects.map(p => parseFloat(metrics[p.name]?.mem || '0'));
    const running = projects.filter(p => p.status === 'Running').length;
    const deploying = projects.filter(p => p.status === 'Deploying').length;
    const failed = projects.filter(p => p.status === 'Failed' || p.status === 'CrashLoop').length;

    const gridColor = 'rgba(255,255,255,0.06)';
    const tickColor = '#6b7280';

    if (cpuChartInstance.current) cpuChartInstance.current.destroy();
    if (cpuChartRef.current) {
      cpuChartInstance.current = new Chart(cpuChartRef.current, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'CPU %',
            data: cpuData,
            backgroundColor: cpuData.map(v => v > 5 ? '#ef4444' : '#1D9E75'),
            borderRadius: 4,
            borderSkipped: false,
          }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: gridColor }, ticks: { color: tickColor, font: { size: 10 } } },
            y: { grid: { color: gridColor }, ticks: { color: tickColor, font: { size: 10 }, callback: v => v + '%' }, max: 10 }
          }
        }
      });
    }

    if (memChartInstance.current) memChartInstance.current.destroy();
    if (memChartRef.current) {
      memChartInstance.current = new Chart(memChartRef.current, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'Memory MB',
            data: memData,
            backgroundColor: '#378ADD',
            borderRadius: 4,
            borderSkipped: false,
          }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: gridColor }, ticks: { color: tickColor, font: { size: 10 } } },
            y: { grid: { color: gridColor }, ticks: { color: tickColor, font: { size: 10 }, callback: v => v + ' MB' } }
          }
        }
      });
    }

    if (statusChartInstance.current) statusChartInstance.current.destroy();
    if (statusChartRef.current) {
      statusChartInstance.current = new Chart(statusChartRef.current, {
        type: 'doughnut',
        data: {
          labels: ['Running', 'Deploying', 'Failed'],
          datasets: [{ data: [running, deploying, failed], backgroundColor: ['#1D9E75', '#378ADD', '#ef4444'], borderWidth: 0, hoverOffset: 4 }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, cutout: '65%' }
      });
    }
  }, [metrics, projects]);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex">
      {/* Sidebar */}
      <div className="w-14 bg-gray-950 border-r border-gray-800 flex flex-col items-center py-5 gap-6">
        <div className="text-blue-400 text-xl cursor-pointer" onClick={() => navigate('/')}>🚀</div>
        <div className="text-blue-400 text-lg">▦</div>
        <div className="text-gray-600">⎇</div>
        <div className="text-gray-600">📊</div>
        <div className="text-gray-600">🔔</div>
        <div className="flex-1" />
        <div className="text-gray-600">⚙️</div>
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col">
        {/* Topbar */}
        <div className="flex justify-between items-center px-8 py-4 border-b border-gray-800">
          <div>
            <h1 className="text-lg font-semibold">Projects</h1>
            <p className="text-xs text-gray-500">InnoDeploy Cluster</p>
          </div>
          <div className="flex gap-3 items-center">
            <span className="text-sm text-gray-400">
              👤 {JSON.parse(localStorage.getItem('user') || '{}').name || 'User'}
            </span>
            <button onClick={() => navigate('/deploy')} className="bg-blue-600 hover:bg-blue-700 px-5 py-2 rounded-lg text-sm font-semibold">
              + New Deployment
            </button>
            <button onClick={() => { localStorage.clear(); navigate('/login'); }} className="border border-gray-700 hover:border-red-400 hover:text-red-400 px-4 py-2 rounded-lg text-sm transition-colors">
              Logout
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Cluster metrics cards */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-xs text-gray-400">Cluster CPU</p>
              <p className="text-2xl font-semibold text-white">{cluster.cpu}%</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-xs text-gray-400">Cluster RAM</p>
              <p className={`text-2xl font-semibold ${parseFloat(cluster.mem) > 70 ? 'text-red-400' : 'text-white'}`}>{cluster.mem}%</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-xs text-gray-400">Pods running</p>
              <p className="text-2xl font-semibold text-green-400">{cluster.pods}</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-xs text-gray-400">Total apps</p>
              <p className="text-2xl font-semibold text-white">{projects.length}</p>
            </div>
          </div>

          {/* Charts */}
          {projects.length > 0 && (
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-gray-800 rounded-lg p-4">
                <p className="text-sm font-medium mb-3">CPU per app</p>
                <div style={{ height: '160px' }}>
                  <canvas ref={cpuChartRef} />
                </div>
              </div>
              <div className="bg-gray-800 rounded-lg p-4">
                <p className="text-sm font-medium mb-3">Memory per app</p>
                <div style={{ height: '160px' }}>
                  <canvas ref={memChartRef} />
                </div>
              </div>
              <div className="bg-gray-800 rounded-lg p-4">
                <p className="text-sm font-medium mb-3">Status distribution</p>
                <div style={{ height: '130px' }}>
                  <canvas ref={statusChartRef} />
                </div>
                <div className="flex flex-col gap-1 mt-2">
                  {[['Running','#1D9E75'],['Deploying','#378ADD'],['Failed','#ef4444']].map(([label, color]) => (
                    <div key={label} className="flex justify-between text-xs text-gray-400">
                      <span style={{ display:'flex', alignItems:'center', gap:'6px' }}>
                        <span style={{ width:'8px', height:'8px', borderRadius:'50%', background:color, display:'inline-block' }}></span>
                        {label}
                      </span>
                      <span>{projects.filter(p => label === 'Failed' ? p.status === 'Failed' || p.status === 'CrashLoop' : p.status === label).length}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Projects list */}
          {loading ? (
            <p className="text-gray-400">Loading...</p>
          ) : (
            <div className="flex flex-col gap-2">
              {projects.map((p) => (
                <div key={p.id} className="bg-gray-800 p-4 rounded-lg flex justify-between items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm">{p.name}</p>
                    <p className="text-xs text-blue-400 truncate">{p.url}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded ${envStyle[p.env] || 'bg-gray-700 text-gray-300'}`}>{p.env}</span>
                  <div className="flex flex-col items-end gap-1 min-w-0">
                    <div className="flex gap-3 text-xs text-gray-400">
                      <span>CPU: <span className="text-white">{metrics[p.name]?.cpu || '...'}</span></span>
                      <span>RAM: <span className="text-white">{metrics[p.name]?.mem || '...'}</span></span>
                    </div>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded ${statusStyle[p.status] || 'bg-gray-700 text-gray-300'}`}>{p.status}</span>
                  {p.error_reason && (
                    <span className="text-xs text-red-400 italic truncate max-w-xs">⚠️ {p.error_reason.substring(0, 50)}</span>
                  )}
                </div>
              ))}
            </div>
          )}

          <p className="text-xs text-gray-600 mt-4 text-center">🔄 Auto-refresh every 30s · Synced with Prometheus</p>
        </div>
      </div>
    </div>
  );
}
