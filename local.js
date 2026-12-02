// Clasificación, informe y vectorizado que funcionan SIN internet ni claves.
PL.local=(()=>{
const L=[
['Mecánica','Grieta / fisura','Abertura lineal en el material, de trayectoria continua y ancho variable.','Exceso de carga, asentamientos, dilataciones o contracciones higrotérmicas, o reflejo de fisuras del soporte.',['Marcar los extremos y medir el ancho de forma periódica (testigos).','Verificar si es activa (crece) o pasiva (estable).','Abrir en V, limpiar y sellar o inyectar según el ancho y la actividad.','Si crece o hay compromiso estructural, consultar a un ingeniero estructural.']],
['Mecánica','Desprendimiento','Pérdida de adherencia del acabado o de piezas, dejando el soporte al descubierto.','Humedad en el soporte, falta de adherencia, movimientos del soporte o golpes.',['Retirar el material suelto con cuidado.','Eliminar la causa (humedad o movimiento) antes de reparar.','Reponer el acabado con mortero o pieza compatible.']],
['Mecánica','Erosión mecánica','Desgaste de la superficie por rozamiento, impacto o tránsito.','Tráfico peatonal o vehicular, abrasión, golpes o uso continuo.',['Proteger la zona (guardaesquinas o acabado más resistente).','Reparar la superficie y aplicar sellante.']],
['Física','Humedad','Mancha oscura o zona húmeda con goteos o cambio de color por agua.','Filtración, capilaridad, condensación o fuga accidental.',['Localizar y eliminar la fuente de agua.','Dejar secar y ventilar antes de reparar.','Aplicar impermeabilización o barrera según el origen.']],
['Física','Suciedad','Partículas depositadas o manchas por lavado diferencial de la lluvia.','Depósito de partículas y escorrentía con lavado desigual.',['Limpiar con agua a baja presión y cepillo suave.','Diseñar goteros o vierteaguas para evitar escorrentías.']],
['Física','Erosión atmosférica','Desgaste gradual de la superficie por lluvia, viento y sol.','Acción continua de los agentes atmosféricos.',['Aplicar hidrofugante o protección superficial.','Reparar las zonas disgregadas y revisar periódicamente.']],
['Química','Eflorescencia','Depósito blanco y pulverulento de sales sobre la superficie.','Sales solubles que migran con la humedad y cristalizan al evaporarse.',['Cepillar en seco; no mojar al limpiar.','Eliminar la fuente de humedad que transporta las sales.','Aplicar hidrofugante tras el secado.']],
['Química','Oxidación / corrosión','Óxido naranja o café en metales, con posible mancha o fisura en el material vecino.','Humedad y oxígeno sobre el acero; en concreto, carbonatación o cloruros.',['Retirar el óxido y aplicar convertidor y anticorrosivo.','Si hay acero de refuerzo, sanear y reponer el recubrimiento.']],
['Química','Organismos (plantas / moho)','Colonización por musgo, líquenes, moho o plantas.','Humedad persistente, poca luz y poca ventilación.',['Eliminar la humedad que sostiene la colonización.','Limpiar con biocida específico y enjuagar.','Retirar raíces antes de que dañen el muro.']],
['Química','Erosión química','Disgregación del material atacado por ácidos o sales.','Lluvia ácida, contaminación, sales y productos de limpieza agresivos.',['Evitar ácidos en la limpieza.','Consolidar el material y proteger la superficie.']]];
const hsv=(r,g,b)=>{r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;let h=0;if(d){h=M===r?((g-b)/d)%6:M===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360;}return[h,M?d/M:0,M];};
const analizar=u=>new Promise((ok,ko)=>{const im=new Image();im.onload=()=>{const n=96,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.drawImage(im,0,0,n,n);const d=x.getImageData(0,0,n,n).data,lum=new Float32Array(n*n);let rust=0,green=0,white=0,dark=0,edge=0;
 for(let i=0;i<n*n;i++){const r=d[i*4],g=d[i*4+1],b=d[i*4+2],[H,S,V]=hsv(r,g,b);lum[i]=(r+g+b)/3;if(H>=8&&H<=38&&S>.5&&V>.3)rust++;if(H>=65&&H<=160&&S>.22&&V>.15)green++;if(V>.82&&S<.14)white++;if(V<.3)dark++;}
 for(let y=1;y<n-1;y++)for(let xx=1;xx<n-1;xx++){const i=y*n+xx;if(Math.abs(lum[i+1]-lum[i-1])+Math.abs(lum[i+n]-lum[i-n])>70)edge++;}
 const t=n*n,f={rust:rust/t,green:green/t,white:white/t,dark:dark/t,edge:edge/t},s=[f.edge*3,f.edge*1.2,f.edge*.8,f.dark*1.4,f.dark*.9+f.edge*.3,.06,f.white*1.6,f.rust*3.2,f.green*3.2,.05];ok(s.indexOf(Math.max(...s)));};im.onerror=ko;im.src=u;});
async function clasificar(f){const p=f.ph.filter(Boolean)[0],i=await analizar(p.u),l=L[i],ms=(p.nota||'').match(/[\d.]+(?= mm)/g)||[],w=ms.length?Math.max(...ms.map(Number)):0;let sev='Moderada',les=l[1];
 if(i===0&&w>0){les=(w<1?'Fisura':'Grieta')+' ('+w.toFixed(1)+' mm)';sev=w<1?'Leve':w<5?'Moderada':'Grave';}
 return{tipo:l[0],lesion:les,confianza:55,severidad:sev,descripcion:l[2],causa_probable:l[3],alternativa:''};}
function idx(f){const t=(f.les||'').toLowerCase(),k=L.findIndex(x=>t&&x[1].toLowerCase().split(/[ /(]/)[0]&&t.includes(x[1].toLowerCase().split(/[ /(]/)[0]));if(k>=0)return k;const T=(f.tipo||'')[0];return Math.max(0,L.findIndex(x=>x[0][0]===(T==='F'?'F':T==='Q'?'Q':'M')));}
function informe(f){const l=L[idx(f)];return `## 1. Resumen ejecutivo
Se identificó ${(f.les||l[1]).toLowerCase()} (lesión ${l[0].toLowerCase()}) en ${f.elem||'el elemento evaluado'}${f.esp?', espacio '+f.esp:''}. Material afectado: ${f.mat||'por definir'}. Grado: ${f.grado||'por definir'}.
## 2. Descripción de la lesión
${f.sint||l[2]}
## 3. Evaluación del estado
- Inspección visual y registro fotográfico de la lesión, con medición de sus dimensiones.
- Evaluación del estado de la estructura según ACI CODE-562-25 y ACI 364.1R antes de definir la rehabilitación.
- Verificar si la lesión es activa o estable y si compromete la durabilidad o la seguridad estructural.
## 4. Causas probables
${l[3]}
## 5. Alternativas de rehabilitación
- Reparación localizada del área afectada, con materiales compatibles con el soporte.
- Tratamiento de la causa (humedad, movimiento, corrosión) antes de reponer el acabado.
- Protección superficial posterior, según el ambiente de exposición.
## 6. Procedimiento recomendado
${l[4].map(x=>'- '+x).join('\n')}
- Preparar la superficie según ICRI 310.2R antes de aplicar cualquier reparación.
## 7. Control de calidad y ensayos sugeridos
- Registro fotográfico antes, durante y después de la intervención.
- Ensayos de adherencia y verificación de la dosificación de los materiales de reparación.
## 8. Monitoreo y mantenimiento
- Inspección periódica de la zona intervenida y seguimiento de la medición de la lesión.
## 9. Normativa de referencia
- ACI CODE-562-25 y ACI SPEC-563-25; ACI 224.1R; ACI 546R; ACI 364.1R; ICRI 310.2R; NSR-10 cuando aplique en Colombia.
## 10. Limitaciones
Informe preliminar generado sin inteligencia artificial a partir de los datos de la ficha. Debe ser revisado y validado por un ingeniero responsable antes de ejecutar cualquier intervención.`;}
// Vectorizado local: fotografía -> dibujo de líneas negras sobre fondo blanco (estilo plano)
function vectorizar(src){const w=Math.min(1400,src.width),h=Math.round(src.height*w/src.width),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(src,0,0,w,h);const D=x.getImageData(0,0,w,h),d=D.data,g=new Float32Array(w*h),b=new Float32Array(w*h),m=new Float32Array(w*h);
 for(let i=0;i<w*h;i++)g[i]=.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2];
 for(let y=1;y<h-1;y++)for(let xx=1;xx<w-1;xx++){const i=y*w+xx;b[i]=(g[i-w-1]+g[i-w]+g[i-w+1]+g[i-1]+g[i]+g[i+1]+g[i+w-1]+g[i+w]+g[i+w+1])/9;}
 let mx=1;for(let y=2;y<h-2;y++)for(let xx=2;xx<w-2;xx++){const i=y*w+xx,gx=b[i-w+1]+2*b[i+1]+b[i+w+1]-b[i-w-1]-2*b[i-1]-b[i+w-1],gy=b[i+w-1]+2*b[i+w]+b[i+w+1]-b[i-w-1]-2*b[i-w]-b[i-w+1];m[i]=Math.abs(gx)+Math.abs(gy);if(m[i]>mx)mx=m[i];}
 const H=new Uint32Array(256);for(let i=0;i<w*h;i++)H[Math.min(255,m[i]/mx*255|0)]++;let acc=0,t=255;for(let k=255;k>=0;k--){acc+=H[k];if(acc>w*h*.07){t=k;break;}}t=Math.max(t,12);
 for(let i=0;i<w*h;i++){const v=(m[i]/mx*255)>=t?0:255;d[i*4]=d[i*4+1]=d[i*4+2]=v;d[i*4+3]=255;}x.putImageData(D,0,0);return c;}
return{clasificar,informe,vectorizar,L};})();
