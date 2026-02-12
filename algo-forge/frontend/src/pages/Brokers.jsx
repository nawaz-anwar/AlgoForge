import { useState, useEffect } from 'react';
import { brokerAPI } from '../services/api';

export default function Brokers() {
  const [brokers, setBrokers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    brokerName: 'Delta Exchange',
    apiKey: '',
    apiSecret: ''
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
    try {
      await brokerAPI.add(formData);
      setShowModal(false);
      setFormData({ brokerName: 'Delta Exchange', apiKey: '', apiSecret: '' });
      loadBrokers();
    } catch (error) {
      alert('Error adding broker: ' + error.message);
    }
  };

  const handleDelete = async (brokerId) => {
    if (confirm('Are you sure you want to remove this broker?')) {
      try {
        await brokerAPI.remove(brokerId);
        loadBrokers();
      } catch (error) {
        alert('Error removing broker: ' + error.message);
      }
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Brokers</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
        >
          + Add Broker
        </button>
      </div>

      {brokers.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🏦</div>
          <h2 className="text-2xl font-semibold mb-2">Connect the broker</h2>
          <p className="text-gray-600 mb-6">Add your broker to experience the new crypto world with algo strategies.</p>
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            + Add Broker
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {brokers.map((broker) => (
            <div key={broker.brokerId} className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-xl font-semibold mb-2">{broker.brokerName}</h3>
              <p className="text-sm text-gray-600 mb-4">
                Added: {new Date(broker.createdAt).toLocaleDateString()}
              </p>
              <button
                onClick={() => handleDelete(broker.brokerId)}
                className="text-red-600 hover:text-red-800"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg w-96">
            <h2 className="text-2xl font-bold mb-4">Add Broker</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Broker</label>
                <select
                  value={formData.brokerName}
                  onChange={(e) => setFormData({ ...formData, brokerName: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                >
                  <option>Delta Exchange</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">API Key</label>
                <input
                  type="text"
                  value={formData.apiKey}
                  onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">API Secret</label>
                <input
                  type="password"
                  value={formData.apiSecret}
                  onChange={(e) => setFormData({ ...formData, apiSecret: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg"
                  required
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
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
