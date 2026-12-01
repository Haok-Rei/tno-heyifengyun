import { useId, useState, type CSSProperties } from 'react';

interface Props { value: number; target: number; history: number[]; date: Date }

export default function HeyiInstrument({ value, target, history, date }: Props) {
  const fill = useId();
  const readings = history.length ? history : [value];
  const last = readings.length - 1;
  const [cursor, setCursor] = useState<number | null>(null);
  const index = Math.min(cursor ?? last, last);
  const inspecting = cursor !== null && last > 0;
  const change = readings[last] - readings[0];
  const spread = Math.max(...readings) - Math.min(...readings);
  const span = Math.max(1, Math.ceil(spread + .5));
  const base = Math.min(100 - span, Math.max(0, (Math.max(...readings) + Math.min(...readings) - span) / 2));
  const points = readings.map((v, i) => ({
    x: 5 + (last ? i / last : 1) * 184,
    y: 35 - (v - base) / span * 31,
  }));
  const end = points[last];
  const line = points.map(p => p.x + ',' + p.y).join(' ');
  const cursorDay = new Date(date);
  cursorDay.setDate(date.getDate() - last + index);
  const firstDay = new Date(date);
  firstDay.setDate(date.getDate() - last);
  const monthDay = (d: Date) => (d.getMonth() + 1) + '/' + d.getDate();
  const tint = value < 25 ? '#e59079' : value < 48 ? '#deb47b' : '#a6d8c5';
  return <div className="heyi-instrument" style={{ '--needle-color': tint } as CSSProperties}>
    <div className="heyi-dial" role="meter" aria-label="合一值" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-valuetext={value.toFixed(1) + '，菱标为长期趋向 ' + target.toFixed(1)}>
      <svg viewBox="0 0 100 60" aria-hidden="true">
        <path d="M8 50a42 42 0 0 1 84 0" fill="none" stroke="#334945" strokeWidth="5" />
        <path d="M8 50a42 42 0 0 1 84 0" pathLength="100" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray={value + ' 100'} />
        {Array.from({length:21}, (_,i) => <path key={i} d={i%5===0 ? 'M9 50h7' : 'M9 50h3'} transform={'rotate(' + i*9 + ' 50 50)'} stroke="#b1b7a5" />)}
        <path d="M5 50l4-3 4 3-4 3Z" fill="#ffba70" stroke="#30231b" strokeWidth=".6" transform={'rotate(' + target*1.8 + ' 50 50)'} />
        <g className="heyi-dial__needle" style={{transform:'rotate(' + value * 1.8 + 'deg)'}}><path d="M13 50l39-2v4Z" fill="#f1dab1" /></g>
        <circle cx="50" cy="50" r="4" fill="#ccbb90" /><text x="7" y="59">0</text><text x="77" y="59">100</text>
      </svg>
      <div><small>合一值</small><strong>{value.toFixed(1)}</strong><span className="heyi-index-track" aria-hidden="true"><i style={{width:value+'%'}} /></span><em>◆ 长期趋向</em></div>
    </div>
    <div className="heyi-trace">
      <header><span>{inspecting ? monthDay(cursorDay) + ' 读数' : '逐日走势'}</span><b>{inspecting ? readings[index].toFixed(2) : last ? (change > 0 ? '+' : '') + change.toFixed(2) : '首日读数'}</b></header>
      <div className="heyi-trace__plot" onPointerLeave={() => setCursor(null)}>
      <svg viewBox="0 0 222 41" preserveAspectRatio="none" role="img" aria-label={'每日合一值 ' + readings.join('、')}>
        <defs><linearGradient id={fill} x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor={tint} stopOpacity=".38"/><stop offset="1" stopColor={tint} stopOpacity=".02"/></linearGradient></defs>
        {[4,19.5,35].map(y => <path key={y} d={'M4 '+y+'H193'} stroke="#526961" strokeDasharray="2 4" strokeWidth=".7"/>)}
        <text x="198" y="9">{(base+span).toFixed(1)}</text><text x="198" y="38">{base.toFixed(1)}</text>
        {last > 0 && <><polygon points={'5,39 ' + line + ' 189,39'} fill={'url(#' + fill + ')'} />
          <polyline className="heyi-trace__ink" points={line} pathLength="1" fill="none" stroke="currentColor" strokeWidth="1.8" vectorEffect="non-scaling-stroke"/></>}
        <circle className="heyi-trace__echo" key={date.getTime()} cx={end.x} cy={end.y} r="4" fill="none" stroke="currentColor"/>
        <circle cx={end.x} cy={end.y} r="2.4" fill="#e8e9d2"/>
        {inspecting && <g><path d={'M' + points[index].x + ' 1v38'} stroke="#ddc696" strokeDasharray="2 2"/><circle cx={points[index].x} cy={points[index].y} r="2.8" fill="#ffdf9e"/></g>}
      </svg>
      {last > 0 && <input type="range" min="0" max={last} value={index} aria-label="逐日读数" aria-valuetext={monthDay(cursorDay) + '，' + readings[index].toFixed(2)}
        onFocus={() => setCursor(index)} onBlur={() => setCursor(null)}
        onChange={e => setCursor(Number(e.currentTarget.value))}
        onPointerMove={e => { if (e.pointerType !== 'mouse') return; const box = e.currentTarget.getBoundingClientRect(); setCursor(Math.round(Math.max(0,Math.min(1,(e.clientX-box.left)/box.width))*last)); }} />}
      </div>
      <footer><span>{last ? monthDay(firstDay) : '等待次日记录'}</span><span>{monthDay(date)}</span></footer>
    </div>
  </div>;
}
