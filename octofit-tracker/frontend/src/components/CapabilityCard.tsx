import { useEffect, useState, type ReactNode } from 'react';

type Props = {
  title: string;
  description: string;
  load: () => Promise<Record<string, unknown>[]>;
  emptyMessage: string;
  renderItem: (item: Record<string, unknown>) => ReactNode;
};

export function CapabilityCard({ title, description, load, emptyMessage, renderItem }: Props) {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadItems() {
      setLoading(true);
      setError(null);
      try {
        const collection = await load();
        if (!Array.isArray(collection)) throw new Error('Invalid response');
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
  }, [load]);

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
