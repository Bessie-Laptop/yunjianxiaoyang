export default function NavigationChevron({direction}:{direction:'left'|'right'}){
  return <svg aria-hidden="true" width="12" height="18" viewBox="0 0 12 18">
    <path d={direction==='left'?'M8.5 3 3.5 9l5 6':'M3.5 3l5 6-5 6'}
      fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}
