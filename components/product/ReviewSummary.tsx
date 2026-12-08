import Stars from './Stars';

interface ReviewSummaryProps {
  rating: number;
  count: number;
  distribution: number[];
}

export default function ReviewSummary({ rating, count, distribution }: ReviewSummaryProps) {
  return (
    <div className='rs'>
      <div className='rs-score'>
        <p className='rs-big'>
          {rating}
          <span>/5</span>
        </p>
        <Stars value={rating} size={20} />
        <p className='muted'>Based on {count} reviews</p>
      </div>
      <div>
        <ul className='rs-bars'>
          {distribution.map((pct, i) => (
            <li key={i}>
              <span className='rs-label'>{5 - i} stars</span>
              <div className='bar' role='img' aria-label={`${5 - i} stars: ${pct}%`}>
                <span style={{ width: `${pct}%` }} />
              </div>
              <span className='rs-pct'>{pct}%</span>
            </li>
          ))}
        </ul>
        <p className='muted note'>Rating distribution is sample data.</p>
      </div>
    </div>
  );
}
