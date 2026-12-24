export default function ProductViewer({ item, index, total, onPrev, onNext }) {
  return (
    <div className="viewer">
      <button type="button" className="arrow" onClick={onPrev} disabled={index <= 0} aria-label="이전 옷">‹</button>
      <img src={item.image} alt={item.name} />
      <button type="button" className="arrow" onClick={onNext} disabled={index >= total - 1} aria-label="다음 옷">›</button>
      <div className="count"><b>{index + 1}</b> / {total}</div>
    </div>
  )
}
