import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGetIdeasQuery } from '../../api/ideasApi';
import IdeaCard from './IdeaCard';
import Spinner from '../../components/Spinner';
import ErrorMessage from '../../components/ErrorMessage';
import EmptyState from '../../components/EmptyState';

export default function IdeasListPage() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const { data, isLoading, isError, refetch } = useGetIdeasQuery({
    ...(q ? { q } : {}),
    ...(status ? { status } : {}),
  });

  if (isLoading) return <Spinner />;
  if (isError) return <ErrorMessage message="Не удалось загрузить идеи" onRetry={refetch} />;

  return (
    <section>
      <header className="page-header">
        <h1>Мои идеи</h1>
        <Link to="/ideas/new" className="btn-primary">+ Новая идея</Link>
      </header>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input
          placeholder="Поиск по названию…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ flex: 1, padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: 6 }}
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          style={{ padding: '8px 10px', borderRadius: 6, border: '1px solid #d1d5db' }}
        >
          <option value="">Все статусы</option>
          <option value="new">new</option>
          <option value="approved">approved</option>
          <option value="rejected">rejected</option>
        </select>
      </div>

      {!data?.length ? (
        <EmptyState
          title="Идей пока нет"
          description="Станьте первым, кто предложит идею."
          action={<Link to="/ideas/new" className="btn-primary">Предложить идею</Link>}
        />
      ) : (
        <div className="ideas-grid">
          {data.map((idea) => (
            <IdeaCard key={idea.id} idea={idea} />
          ))}
        </div>
      )}
    </section>
  );
}