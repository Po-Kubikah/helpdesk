'use client';

interface Props {
  text: string;
  onRetry: () => void;
}

export function ErrorMessage({ text, onRetry }: Props) {
  return (
    <div role="alert" className="card">
      <p>{text}</p>
      <button type="button" onClick={onRetry}>
        Спробувати ще раз
      </button>
    </div>
  );
}
