export function NumberedCard({ index, title, text }) {
  return (
    <div className="ibtm-objective-card">
      <span className="ibtm-objective-index">{String(index + 1).padStart(2, "0")}</span>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}
