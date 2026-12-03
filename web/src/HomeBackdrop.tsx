import './home-backdrop.css';

export default function HomeBackdrop() {
  return <div className="home-sheep-backdrop" aria-hidden="true">
    {Array.from({length:30},(_,i) => <img key={i} src={`./outlines/r${i%29}-outline.png`} alt="" style={{
      left:`${8+(i%6)*15+(Math.floor(i/6)%2)*7.5}%`,
      top:`calc(${13+Math.floor(i/6)*19+(Math.floor(i/6)===4?[-3,1,-1.5,2,-2,0][i%6]:(i%3-1)*1.5)}% + 8px)`,
      width:`min(${105+(i%4)*22}px, 14%)`,
      transform:`translate(-50%,-50%) rotate(${(i%5-2)*7}deg)`,
      animationDuration:`${3.4+(i%7)*.3}s`,
      animationDelay:`-${(i*1.37)%8}s`,
      animationDirection:i%2?'alternate-reverse':'alternate',
    }}/>) }
  </div>;
}
