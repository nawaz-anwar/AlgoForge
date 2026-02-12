import { useState, useEffect } from 'react';
import { analyticsAPI } from '../services/api';

export default function Analytics() {
  const [trades, setTrades] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [tradesRes, analyticsRes] = await Promise.all([
        analyticsAPI.getTrades(),
        analyticsAPI.getSummary()
      ]);
      setTrades(tradesRes.data);
      setAnalytics(analyticsRes.data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Analytics</h1>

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
            <p className="text-gray-600 text-sm">Winning Trades</p>
            <p className="text-2xl font-bold text-green-600">{analytics.winningTrades}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <p className="text-gray-600 text-sm">Losing Trades</p>
            <p className="text-2xl font-bold text-red-600">{analytics.losingTrades}</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Trade History</h2>
        {trades.length === 0 ? (
          <p className="text-gray-500">No trades yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Side</th>
                  <th className="text-left py-2">Entry Price</th>
                  <th className="text-left py-2">Exit Price</th>
                  <th className="text-left py-2">Quantity</th>
                  <th className="text-left py-2">PnL</th>
                  <th className="text-left py-2">Status</th>
                  <th className="text-left py-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {trades.map((trade) => (
                  <tr key={trade.tradeId} className="border-b">
                    <td className="py-2">
                      <span className={`px-2 py-1 rounded text-sm ${
                        trade.side === 'buy' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {trade.side?.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-2">${trade.entryPrice?.toFixed(2)}</td>
                    <td className="py-2">${trade.exitPrice?.toFixed(2) || '-'}</td>
                    <td className="py-2">{trade.quantity}</td>
                    <td className={`py-2 font-semibold ${
                      trade.pnl >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      ${trade.pnl?.toFixed(2) || '-'}
                    </td>
                    <td className="py-2">{trade.status}</td>
                    <td className="py-2">{new Date(trade.timestamp).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
