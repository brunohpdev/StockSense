interface Props {
  loading?: boolean;
  error?: string;
}

export default function Feedback({
  loading,
  error
}: Props) {
  return (
    <>
      {loading && (
        <p role="status" className="muted">
          Carregando...
        </p>
      )}

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}