export const siteNavigationEvent='sheep:site-navigation';

export function navigateSite(href:string){
  const url=new URL(href,location.href);
  if(url.href===location.href)return;
  history.pushState(null,'',url);
  window.dispatchEvent(new Event(siteNavigationEvent));
}

export function followSiteLink(event:MouseEvent){
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const link=event.target instanceof Element?event.target.closest('a[href]'):null;
  if(!(link instanceof HTMLAnchorElement)||link.hasAttribute('download')||(link.target&&link.target!=='_self'))return;
  const url=new URL(link.href);
  if(url.origin!==location.origin||url.pathname!==location.pathname||url.hash)return;
  event.preventDefault();
  navigateSite(url.href);
}
