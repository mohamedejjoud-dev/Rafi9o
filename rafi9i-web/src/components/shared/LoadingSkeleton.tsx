/** Layout-matching skeleton shimmer; render only while real content loads. */
export default function LoadingSkeleton({lines=3,className=""}:{lines?:number;className?:string}){
  return (<div className={`space-y-2.5 ${className}`} aria-hidden>
    {Array.from({length:lines}).map((_,i)=>(
      <div key={i} className="qe-skeleton h-4" style={{width:`${100-((i*13)%40)}%`}} />
    ))}
  </div>);
}
