import {shapeOf} from './daily-scale-shapes.js?v=pulse1';
const planets={earth:'#338ddd',mars:'#d56a45',venus:'#f6b458',uranus:'#6fdbe1',neptune:'#486bed',jupiter:'#e3ab80',titan:'#cc832e',io:'#e7ba39',europa:'#ccc5a8',pluto:'#b79689',moon:'#9198aa',triton:'#9999b6',ganymede:'#907367',titania:'#868293',callisto:'#655b59',charon:'#847c71',mercury:'#958778'};
function world(id){
 const fill=planets[id]||'#dfbe84',n=Object.keys(planets).indexOf(id)+1;
 const cloudy=['jupiter','venus','saturn','uranus','neptune','titan'].includes(id);
 if(id==='earth')return `<path style="fill:#a4cf84" d="M5 24L26 7L47 13L40 28L25 39L34 52L52 60L33 92L28 63L23 48L9 44ZM68 10L99 24L99 58L86 49L75 76L63 51L74 39L61 29Z"/>`;
 if(cloudy)return Array.from({length:8},(_,i)=>`<ellipse cx="50" cy="${i*14}" rx="60" ry="${1+(n*i)%5}" fill="${i%2?'#522e26':'white'}" opacity=".24" transform="rotate(${n-8} 50 50)"/>`).join('')+(id==='jupiter'?'<ellipse cx="66" cy="66" rx="12" ry="6" fill="#a94f33"/>':'');
 return Array.from({length:17},(_,i)=>`<circle cx="${(n*17+i*29)%100}" cy="${(n*23+i*i*7)%100}" r="${2+(i*n)%8}" fill="#161631" opacity=".22" stroke="${fill}" stroke-width="1.2"/>`).join('');
}
const sharks=['whiteshark','mako','whitetip','blacktip','hammerhead'];
function detail(x){
 if(x.kind==='world')return world(x.id);
 if(x.kind==='tower')return '<path style="fill:#fff;opacity:.26" d="M0 0H48V100H0Z"/><path style="fill:#0e223d;opacity:.26" d="M73 0H100V100H73Z"/>';
 if(x.kind==='craft')return '<path style="fill:#091b34;opacity:.4" d="M0 85L100 65V100H0Z"/><path style="fill:none;stroke:#fff;stroke-width:3;stroke-dasharray:1.5 2" d="M12 59H77"/>';
 if(['leatherback','greenturtle'].includes(x.id))return `<path style="fill:#266c68;stroke:#b3d98c;stroke-width:1" d="M18 46Q44 -22 91 46Q51 67 18 46Z"/><path style="stroke:#b3d98c;stroke-width:1.3;fill:none" d="M24 42Q55 27 85 43M41 14L35 37L42 53M60 12L64 37L60 52M49 16L50 35L56 54"/><circle cx="6" cy="37" r="2" fill="#09182d"/>`;
 const fish=sharks.includes(x.id),eye=fish?45:39;
 return `<path style="fill:#fff;opacity:.55" d="M0 54Q23 67 52 61T100 54V100H0Z"/>
 <circle cx="9" cy="${eye}" r="2.2" fill="#081529" stroke="white" stroke-width=".7"/>
 <path style="fill:none;stroke:#182c46;stroke-width:1.25" d="M2 53Q9 55 15 50${fish?'M20 39Q18 46 20 53M23 39Q21 46 23 53M26 39Q24 46 26 53':'M3 59Q15 70 30 62M5 65Q15 74 28 68'}"/>
 ${x.id==='orca'?'<ellipse cx="16" cy="35" rx="6" ry="5" fill="white"/>':''}`;
}
export function illustration(x,cls){
 const {w,h,d,rule}=shapeOf(x),id='size-'+x.id;
 const colour=x.kind==='world'?planets[x.id]||'#dfbe84':x.kind==='animal'?sharks.includes(x.id)?'#509eaa':x.id==='orca'?'#293c57':'#548cd3':x.kind==='tower'?'#c57d41':'#618ca9';
 return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs>
 <clipPath id="${id}"><path d="${d}" clip-rule="${rule}"/></clipPath>
 <radialGradient id="${id}-light" cx="32%" cy="24%" r="80%"><stop stop-color="white" stop-opacity=".3"/><stop offset=".5" stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="#07172d" stop-opacity=".55"/></radialGradient></defs>
 <g clip-path="url(#${id})"><g transform="scale(${w/100} ${h/100})"><rect width="100" height="100" fill="${colour}"/>${detail(x)}<rect width="100" height="100" fill="url(#${id}-light)"/></g></g>
 <path d="${d}" style="fill:none;stroke:currentColor;stroke-width:.7;opacity:.6" vector-effect="non-scaling-stroke"/></svg>`;
}
