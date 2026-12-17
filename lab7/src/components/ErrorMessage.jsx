export default function ErrorMessage({ message = 'Что-то пошло не так', onRetry }) {
  return (
    <div className="error-box">
      <p>{message}</p>
      {onRetry && (
        <button className="btn-primary" onClick={onRetry}>
          Повторить
        </button>
      )}
    </div>
  );
}