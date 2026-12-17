import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  useGetIdeaQuery,
  useDeleteIdeaMutation,
  useUpdateIdeaMutation,
} from '../../api/ideasApi';
import Spinner from '../../components/Spinner';
import ErrorMessage from '../../components/ErrorMessage';
import TagBadge from '../../components/TagBadge';
import ConfirmDialog from '../../components/ConfirmDialog';
import Toast from '../../components/Toast';

export default function IdeaDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: idea, isLoading, isError, refetch } = useGetIdeaQuery(id);
  const [deleteIdea] = useDeleteIdeaMutation();
  const [updateIdea, { isLoading: voting }] = useUpdateIdeaMutation();

  const [confirm, setConfirm] = useState(false);
  const [toast, setToast] = useState(null);

  if (isLoading) return <Spinner />;
  if (isError || !idea) return <ErrorMessage message="Идея не найдена" onRetry={refetch} />;

  const handleVote = async () => {
    try {
      await updateIdea({ id, votes: (idea.votes ?? 0) + 1 }).unwrap();
      setToast({ message: 'Голос учтён!' });
    } catch (e) {
      setToast({ message: e?.data?.message || 'Не удалось проголосовать', type: 'error' });
    }
  };

  const handleDelete = async () => {
    try {
      await deleteIdea(id).unwrap();
      navigate('/');
    } catch (e) {
      setToast({ message: 'Не удалось удалить', type: 'error' });
    }
  };

  return (
    <section>
      <p><Link to="/">← К списку</Link></p>
      <div className="idea-card">
        <h1>{idea.title}</h1>
        <div className="idea-meta">
          <span className={`status status-${idea.status}`}>{idea.status}</span>
          {(idea.tags || []).map((t) => (
            <TagBadge key={t} name={t} />
          ))}
        </div>
        <div className="idea-meta">
          <button className="vote-btn" onClick={handleVote} disabled={voting}>
            👍 {idea.votes ?? 0}
          </button>
          <Link to={`/ideas/${id}/edit`} className="btn-link">Редактировать</Link>
          <button className="btn-danger" onClick={() => setConfirm(true)}>Удалить</button>
        </div>
      </div>

      {confirm && (
        <ConfirmDialog
          title="Удалить идею?"
          onConfirm={handleDelete}
          onCancel={() => setConfirm(false)}
        />
      )}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </section>
  );
}