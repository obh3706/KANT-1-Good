import {Lock,LockOpen} from 'lucide-react'
import '../styles/ProtectButton.css'
import React from 'react'

export default function ProtectButton({item,locked,onToggle}) {
    const label = locked ? '보호 해제':'이 옷 보호하기'
  return (
    <button className='protect'
    aria-pressed = {locked}
    aria-label={item.name +''+label}
    title={label}
    onClick={onToggle}
    >
        {locked ? <Lock size={18}/>: <LockOpen size={18}/>}
    </button>
  )
}
