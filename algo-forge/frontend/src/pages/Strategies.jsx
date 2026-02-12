import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { brokerAPI, deploymentAPI } from '../services/api';

export default function Strategies() {
  const navigate = useNavigate();
  const [brokers, setBrokers] = useState([]);
  const [showDeployModal, setShowDeployModal] = useState(false);
  const [deployForm, setDeployForm] = useState({
    brokerId: '',
    symbol: 'BTCUSD',
    timeframe: '30m'
  });

  useEffect(() => {
    loadBrokers();
  }, []);

  const loadBrokers = async () => {
    try {
      const response = await brokerAPI.list();
      setBrokers(response.data);
    } catch (error) {
      console.error('Error loading brokers:', error);
    }
  };

  const handleDeploy = async (e) => {
    e.preventDefault();
    try {
      await deploymentAPI.create({
        ...deployForm,
        strategyId: 'ema-crossover'
      });
      setShowDeployModal(false);
      alert('Strategy deployed successfully!');
      navigate('/');
    } catch (error) {
      alert('Error deploying strategy: ' + error.message);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Strategies</h1>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">My Strategies</h2>
        
        <div className="border rounded-lg p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-lg font-semibold">EMA Crossover</h3>
              <p className="text-sm text-gray-600">Segment Type: Futures</p>
              <p className="text-sm text-gray-600">Strategy Type: Custom</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => navigate('/backtest')}
                className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50"
              >
                View Backtest
              </button>
              <button
                onClick={() => setShowDeployModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Deploy Strategy
              </button>
            </div>
          </div>
          <p className="text-sm text-gray-700">
            Buy when fast EMA (9) crosses above slow EMA (21), sell when crosses below.
          </p>
        </div>
      </div>

      {showDeployModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg w-96">
            <h2 className="text-2xl font-bold mb-4">Deploy Strategy</h2>
            <form onSubmit={handleDeploy} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Broker</label>
                <select
                  value={deployForm.brokerId}
                  onChange={(e) => setDeployForm({ ...deployForm, brokerId: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  required
                >
                  <option value="">Select Broker</option>
                  {brokers.map((broker) => (
                    <option key={broker.brokerId} value={broker.brokerId}>
                      {broker.brokerName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Symbol</label>
                <input
                  type="text"
                  value={deployForm.symbol}
                  onChange={(e) => setDeployForm({ ...deployForm, symbol: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Timeframe</label>
                <select
                  value={deployForm.timeframe}
                  onChange={(e) => setDeployForm({ ...deployForm, timeframe: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                >
                  <option value="1m">1 Minute</option>
                  <option value="5m">5 Minutes</option>
                  <option value="15m">15 Minutes</option>
                  <option value="30m">30 Minutes</option>
                  <option value="1h">1 Hour</option>
                  <option value="4h">4 Hours</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
                >
                  Deploy
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeployModal(false)}
                  className="flex-1 bg-gray-300 py-2 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
