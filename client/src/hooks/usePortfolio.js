import { useState, useEffect } from 'react';

const API_BASE = '/api';

export function usePortfolio() {
  const [portfolio, setPortfolio] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [portfolioRes, alertsRes] = await Promise.all([
          fetch(`${API_BASE}/portfolio`),
          fetch(`${API_BASE}/alerts`),
        ]);

        if (!portfolioRes.ok) throw new Error('Failed to fetch portfolio');
        if (!alertsRes.ok) throw new Error('Failed to fetch alerts');

        const portfolioData = await portfolioRes.json();
        const alertsData = await alertsRes.json();

        setPortfolio(portfolioData);
        setAlerts(alertsData.alerts || []);
        setError(null);
      } catch (err) {
        console.error('Data fetch error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  return { portfolio, alerts, loading, error };
}

export async function sendChatMessage(message) {
  try {
    const res = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    });

    const data = await res.json();
    return data;
  } catch (err) {
    return {
      success: false,
      message: 'Failed to connect to the server. Please try again.',
    };
  }
}
