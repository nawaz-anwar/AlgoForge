import { useState, useEffect } from 'react';
import { brokerAPI, backtestAPI } from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Backtest() {
  const [brokers, setBrokers] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await backtestAPI.run({
        ...formData,
        strategyId: 'ema-crossover'
      });
      setResult(response.data);
    } catch (error) {
      alert('Error running backtest: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const equityData = result?.equity?.map((value, index) => ({
    index,
    equity: value
  })) || [];

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Backtest</h1>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <form onSubmit={handleSubmit} className="grid grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Broker</label>
            <select
              value={formData.brokerId}
              onChange={(e) => setFormData({ ...formData, brokerId: e.target.value })}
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
              value={formData.symbol}
              onChange={(e) => setFormData({ ...formData, symbol: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Timeframe</label>
            <select
              value={formData.timeframe}
              onChange={(e) => setFormData({ ...formData, timeframe: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg"
            >
              <option value="1m">1 Minute</option>
              <option value="5m">5 Minutes</option>
              <option value="15m">15 Minutes</option>
              <option value="30m">30 Minutes</option>
              <option value="1h">1 Hour</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? 'Running...' : 'Run Backtest'}
            </button>
          </div>
        </form>
      </div>

      {result && (
        <div className="space-y-6">
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-lg shadow">
              <p className="text-gray-600 text-sm">Total PnL</p>
              <p className={`text-2xl font-bold ${parseFloat(result.totalPnL) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${result.totalPnL}
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <p className="text-gray-600 text-sm">Win Rate</p>
              <p className="text-2xl font-bold text-blue-600">{result.winRate}%</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <p className="text-gray-600 text-sm">Total Trades</p>
              <p className="text-2xl font-bold">{result.totalTrades}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <p className="text-gray-600 text-sm">Max Drawdown</p>
              <p className="text-2xl font-bold text-red-600">{result.maxDrawdown}%</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Equity Curve</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={equityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="index" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="equity" stroke="#3B82F6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
