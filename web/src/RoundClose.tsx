import type {ComponentPropsWithoutRef} from 'react';

export default function RoundClose({className='',...props}:ComponentPropsWithoutRef<'button'>){
  return <button type="button" aria-label="关闭" {...props} className={`round-close ${className}`}>
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14">
      <path d="m3 3 8 8m0-8-8 8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  </button>;
}
