import { useEffect, useRef, useState } from 'react';
import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
export function AgreementPreview({url}:{url:string}){
 const root=useRef<HTMLDivElement>(null);const [error,setError]=useState('');const [loading,setLoading]=useState(true);
 useEffect(()=>{let cancelled=false;const task=pdfjs.getDocument({url});setLoading(true);setError('');root.current?.replaceChildren();
 (async()=>{const pdf=await task.promise;for(let n=1;n<=pdf.numPages;n++){if(cancelled)return;const page=await pdf.getPage(n);const viewport=page.getViewport({scale:1.4});const canvas=document.createElement('canvas');canvas.width=viewport.width;canvas.height=viewport.height;canvas.className='w-full h-auto bg-white border mb-4';canvas.setAttribute('aria-label',`Agreement page ${n}`);root.current?.appendChild(canvas);await page.render({canvasContext:canvas.getContext('2d')!,canvas,viewport}).promise;}if(!cancelled)setLoading(false);})().catch(()=>{if(!cancelled){setError('The agreement could not load. Please try again.');setLoading(false);}});
 return()=>{cancelled=true;void task.destroy();};},[url]);
 return <div>{loading&&<p role="status">Loading agreement…</p>}{error&&<p role="alert">{error}</p>}<div ref={root}/><a className="text-primary underline" href={url} download="maintenance-agreement.pdf">Download agreement PDF</a></div>;
}
