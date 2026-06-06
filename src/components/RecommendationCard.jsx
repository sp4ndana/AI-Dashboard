function RecommendationCard({ item, onSelect, selected }) {
  return (
    <div className={selected ? 'recommendation-card selected' : 'recommendation-card'} onClick={onSelect}>
      <div className="recommendation-tag">{item.chart}</div>
      <p>{item.reason}</p>
    </div>
  );
}

export default RecommendationCard;
