import React from 'react';
import { X } from 'lucide-react';

export function RemoveAction({ item, closet, detail = false, afterRemove }) {
  const locked = closet.locked.includes(item.id);
  const label = locked ? '보호를 해제한 뒤 덜어낼 수 있어요' : '이 옷 덜어내기';
  return (
    <button
      className="remove"
      disabled={locked}
      title={label}
      aria-label={item.name + ' ' + label}
      onClick={() => {
        if (closet.remove(item.id)) afterRemove?.();
      }}
    >
      <X size={18} />
      {detail && (locked ? '보호 중인 옷' : label)}
    </button>
  );
}