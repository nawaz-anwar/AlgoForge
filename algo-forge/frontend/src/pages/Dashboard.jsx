import { useState, useEffect } from 'react';
import { deploymentAPI, analyticsAPI } from '../services/api';
import MarketOverview from '../components/MarketOverview';

export default function Dashboard() {
  const [deployments, setDeployments] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [deploymentsRes, analyticsRes] = await Promise.all([
        deploymentAPI.list(),
        analyticsAPI.getSummary()
      ]);
      setDeployments(deploymentsRes.data);
      setAnalytics(analyticsRes.data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      
      <div className="bg-blue-50 border-2 border-blue-500 rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-2">Connect your broker account</h2>
        <p className="text-gray-600 mb-4">Deploy, Manage & Track Your Strategies, All From One Broker Account.</p>
        <a href="/brokers" className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
          + Add Broker
        </a>
      </div>

      {/* Market Overview Section */}
      <div className="mb-6">
        <MarketOverview />
      </div>

      {analytics && (
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <p className="text-gray-600 text-sm">Total PnL</p>
            <p className={`text-2xl font-bold ${parseFloat(analytics.totalPnL) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ${analytics.totalPnL}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <p className="text-gray-600 text-sm">Win Rate</p>
            <p className="text-2xl font-bold text-blue-600">{analytics.winRate}%</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <p className="text-gray-600 text-sm">Total Trades</p>
            <p className="text-2xl font-bold">{analytics.totalTrades}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <p className="text-gray-600 text-sm">Active Deployments</p>
            <p className="text-2xl font-bold">{deployments.filter(d => d.status === 'active').length}</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Active Deployments</h2>
        {deployments.length === 0 ? (
          <p className="text-gray-500">No active deployments. Deploy a strategy to get started.</p>
        ) : (
          <div className="space-y-3">
            {deployments.map((deployment) => (
              <div key={deployment.deploymentId} className="border rounded-lg p-4 flex justify-between items-center">
                <div>
                  <p className="font-semibold">{deployment.symbol}</p>
                  <p className="text-sm text-gray-600">{deployment.timeframe}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm ${
                  deployment.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {deployment.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
