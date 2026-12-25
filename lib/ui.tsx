export const Visual = ({ on }: { on: boolean }) => (<>
  <div className={`disc ${on ? "spin" : ""}`} />
  <div className={`bars w-full max-w-md ${on ? "live" : ""}`}>{Array.from({ length: 32 }, (_, i) => <i key={i} style={{ animationDelay: `${-(i * 7 % 11) / 10}s` }} />)}</div>
</>);
