export default function ClosetBar({ remaining, excluded, onRestore }) {
  return (
    <div className="closet-bar">

      <span>남은 옷 {remaining}벌</span>

      <details>
        <summary>제외한 옷 {excluded.length}벌</summary>

        {excluded.length === 0 && <p>제외한 옷이 없어요.</p>}

        {excluded.map(item => (
          <div key={item.id}>
            {item.name}
            <button onClick={() => onRestore(item)}>
              복원
            </button>
          </div>
        ))}

      </details>

    </div>
  )
}