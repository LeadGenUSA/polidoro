import { useRef } from 'react';
import { Button } from '@/components/ui/button';
export type SignatureStrokes=number[][][];
export function SignaturePad({value,onChange}:{value:SignatureStrokes;onChange:(v:SignatureStrokes)=>void}){
 const drawing=useRef(false);const points=useRef(value);
 function coordinate(e:React.PointerEvent<SVGSVGElement>){const r=e.currentTarget.getBoundingClientRect();return [Math.max(0,Math.min(600,(e.clientX-r.left)*600/r.width)),Math.max(0,Math.min(180,(e.clientY-r.top)*180/r.height))];}
 return <div className="space-y-2"><p className="text-sm font-medium">Draw your signature</p><svg aria-label="Draw your signature" role="img" viewBox="0 0 600 180" className="w-full rounded-lg border-2 border-primary/40 bg-card touch-none" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drawing.current=true;points.current=[...value,[coordinate(e)]];onChange(points.current);}} onPointerMove={e=>{if(!drawing.current)return;points.current=[...points.current.slice(0,-1),[...points.current[points.current.length-1],coordinate(e)]];onChange(points.current);}} onPointerUp={()=>drawing.current=false} onPointerCancel={()=>drawing.current=false}>{value.map((stroke,n)=><polyline key={n} points={stroke.map(p=>p.join(',')).join(' ')} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>)}</svg><Button variant="outline" type="button" size="sm" onClick={()=>{points.current=[];onChange([]);}}>Clear signature</Button></div>;
}
