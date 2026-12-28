// [ProtectButton] 옷을 잠그는 '자물쇠 버튼'

import {Lock,LockOpen} from 'lucide-react'   // 잠긴/열린 자물쇠 아이콘
import '../styles/ProtectButton.css'         // 꾸미기

// item: 옷 정보, locked: 잠겼는지, onToggle: 누르면 할 일
export default function ProtectButton({item,locked,onToggle}) {
    // 잠겼는지에 따라 버튼 설명 정하기
    const label = locked ? '보호 해제':'이 옷 보호하기'
  return (
    <button className='protect'
    aria-pressed = {locked}                  // 눌린(잠긴) 상태 알려주기
    aria-label={item.name + ' ' + label}     // 화면 읽기 프로그램용 설명
    title={label}                            // 마우스를 올리면 뜨는 말
    onClick={onToggle}                       // 누르면 잠금 켜기/끄기
    >
        {/* 잠겼으면 닫힌 자물쇠, 아니면 열린 자물쇠 */}
        {locked ? <Lock size={18}/>: <LockOpen size={18}/>}
    </button>
  )
}
