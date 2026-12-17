import { Link } from 'react-router-dom';
import TagBadge from '../../components/TagBadge';
import { formatVotes } from '../../utils/formatVotes';

export default function IdeaCard({ idea }) {
  return (
    <article className="idea-card">
      <h3>
        <Link to={`/ideas/${idea.id}`}>{idea.title}</Link>
      </h3>
      <div className="idea-meta">
        <span className={`status status-${idea.status}`}>{idea.status}</span>
        {(idea.tags || []).map((t) => (
          <TagBadge key={t} name={t} />
        ))}
      </div>
      <div className="idea-meta">
        <span>👍 {formatVotes(idea.votes)}</span>
      </div>
    </article>
  );
}