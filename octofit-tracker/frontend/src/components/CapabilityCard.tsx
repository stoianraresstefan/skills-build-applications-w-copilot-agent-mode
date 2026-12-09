import { useEffect, useState, type ReactNode } from 'react';
import { getJson } from '../api/client.js';

type Props = {
  title: string;
  description: string;
  endpoint: string;
  dataKey: string;
  emptyMessage: string;
  renderItem: (item: Record<string, unknown>) => ReactNode;
};

export function CapabilityCard({ title, description, endpoint, dataKey, emptyMessage, renderItem }: Props) {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadItems() {
      setLoading(true);
      setError(null);
      try {
        const data = await getJson<Record<string, Record<string, unknown>[]>>(endpoint);
        const collection = data[dataKey];
        if (!Array.isArray(collection)) throw new Error(`Invalid response: expected ${dataKey} data`);
        if (active) setItems(collection);
      } catch (requestError) {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unknown error');
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadItems();
    return () => {
      active = false;
    };
  }, [dataKey, endpoint]);

  return <section className="card h-100"><div className="card-body">
    <h2 className="h4">{title}</h2>
    <p>{description}</p>
    {loading ? <p role="status">Loading {title.toLowerCase()}...</p> : error
      ? <p role="alert">Unable to load {title.toLowerCase()}: {error}</p>
      : items.length === 0
        ? <p>{emptyMessage}</p>
        : <ul>{items.map((item, index) => <li key={index}>{renderItem(item)}</li>)}</ul>}
  </div></section>;
}
