/** Create a single-file, air-gapped preview using the exact lean production build. */
const fs=require('node:fs'),path=require('node:path');
const data=require('../dist/data.js');
const names=['مشهد','تهران','کاشمر','تبریز','ارومیه','دزفول','بندر انزلی','شیراز','اصفهان','بندرعباس','زاهدان','کیش'];
const markers=names.flatMap((name,i)=>{
    const city=data.findIranCities(name)[0];if(!city)return [];
    const marker=data.resolveCityMarker({id:'sample-'+i,cityId:city.id,label:i===0?'مشهد · خانه‌من':name,description:i===0?'دفتر مرکزی (نمونه آزمایشی)':'نمایندگی فرضی (نمونه آزمایشی)',...(i===0?{color:'#b58a34',shape:'star',effect:'beacon',size:8,pulse:{durationMs:3300,scale:2.2,opacity:.48}}:i===2?{shape:'diamond',size:5.5}:i===5?{shape:'pin',size:5.5}:{})});
    return marker?[marker]:[];
});
const publicData={markers,cities:data.citiesForMarkers(markers)};
const raw=p=>fs.readFileSync(p,'utf8');
const safe=s=>s.replace(/<\/script/gi,'<\\/script').replace(/\/\/# sourceMappingURL=.*$/gm,'');
const react=safe(raw(path.join(path.dirname(require.resolve('react/package.json')),'umd/react.production.min.js')));
const dom=safe(raw(path.join(path.dirname(require.resolve('react-dom/package.json')),'umd/react-dom.production.min.js')));
const css=raw('dist/map.css');
const map=safe(raw('dist/map.js'));
const notice=fs.readdirSync('licenses').map(p=>raw(path.join('licenses',p))).join('\n').replace(/--/g,'—');
const style=`
*{box-sizing:border-box}body{margin:0;background:#f3f3f2;color:#242424;font:15px/1.85 Tahoma,Arial,sans-serif}main{max-width:1220px;margin:auto;padding:clamp(16px,3vw,38px)}h1{font-size:clamp(22px,3vw,30px);margin:0;line-height:1.5}p{margin:4px 0 0;color:#666}.heading{display:flex;align-items:start;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:18px}.tag{background:#ece9e3;border-radius:5px;font-size:12px;padding:5px 10px;white-space:nowrap}.demo-card{background:#fff;border:1px solid #dededc;border-radius:8px;padding:clamp(12px,2.3vw,24px)}.topbar{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-bottom:16px}.topbar label{display:flex;align-items:center;gap:6px;min-height:44px;cursor:pointer}.topbar input{width:18px;height:18px;accent-color:#333}.legend{padding:4px 8px;background:#f5f5f4;border-radius:4px;display:flex;align-items:center;gap:6px;font-size:12px}.dot{height:9px;width:9px;background:#292929;border-radius:50%;display:inline-block}.dot.city{background:#909090}.dot.hq{background:#b58a34;transform:rotate(45deg);border-radius:1px}.demo-count{font-size:12px;color:#555;margin-inline-start:auto}.info{min-height:68px;padding:12px;background:#f4f4f3;border-radius:5px;display:grid;gap:2px;margin-top:14px}.info strong{font-size:15px}.info small{color:#666}.noa-map-sidebar{align-self:start}.noa-marker-list{max-height:370px;overflow:auto}.noa-map-selection{background:#f5f5f4;padding:10px;border-radius:5px}.noa-map-attribution{color:#595959;direction:ltr;text-align:left}footer{font-size:12px;color:#666;margin:14px 0}@media(max-width:640px){.demo-count{margin-inline-start:0}.heading{gap:8px}.noa-marker-list{max-height:220px}.noa-map-sidebar{gap:8px}}
`;
const app=`
const {IranMap,iranProvinceCapitals}=module.exports;
const {markers,cities}=${JSON.stringify(publicData)};
function App(){
 const [motion,setMotion]=React.useState(true);
 const [capitals,setCapitals]=React.useState(true);
 const [selected,setSelected]=React.useState(null);
 const e=React.createElement;
 return e(React.Fragment,null,
  e('div',{className:'heading'},e('div',null,e('h1',null,'نقشه نمایندگی‌های خانه‌من'),e('p',null,'مراکز استان، نمایندگی‌های فعال، و نشانگر قابل سفارشی‌سازی')),e('span',{className:'tag'},'دموی آفلاین · v1.2.0')),
  e('div',{className:'demo-card'},
   e('div',{className:'topbar'},e('label',null,e('input',{id:'motion',type:'checkbox',checked:motion,onChange:ev=>setMotion(ev.target.checked)}),'افکت پالس'),e('label',null,e('input',{id:'capitals',type:'checkbox',checked:capitals,onChange:ev=>setCapitals(ev.target.checked)}),'مراکز استان'),e('span',{className:'legend'},e('i',{className:'dot hq'}),'دفتر مرکزی'),e('span',{className:'legend'},e('i',{className:'dot'}),'نمایندگی فرضی'),capitals&&e('span',{className:'legend'},e('i',{className:'dot city'}),'مرکز استان بدون نشانگر'),e('span',{className:'demo-count'},'۳۱ استان · '+markers.length.toLocaleString('fa-IR')+' نشانگر نمونه')),
   e(IranMap,{markers,cities,showProvinceCapitals:capitals,showProvinceList:false,showSelection:false,backgroundColor:'#e1e1df',markerColor:'#292929',markerSize:5.5,capitalColor:'#939393',markerEffect:'pulse',pulse:{durationMs:2400,scale:2.5,opacity:.36},animateMarkers:motion,onCitySelect:city=>setSelected({title:city.name,text:'مرکز استان؛ بدون نشانگر نمایندگی در داده آزمایشی'}),onMarkerSelect:marker=>setSelected({title:marker.label,text:marker.description})}),
   e('div',{className:'info',id:'demo-detail','aria-live':'polite'},e('strong',null,selected?.title||'به یک نشانگر اشاره کنید یا روی آن کلیک کنید'),e('small',null,selected?.text||'مشهد نشانگر اختصاصی طلایی با دو موج دارد؛ نقاط خاکستری، مراکز استان هستند.'))
  ),
  e('footer',null,'نشانگرهای فروشگاه صرفاً نمونه آزمایشی هستند. تنها داده نقاط لازم و مرز استان‌ها در HTML قرار گرفته‌اند.')
 );
}
ReactDOM.createRoot(document.getElementById('app')).render(React.createElement(App));
`;
const html='<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Iran dealer map 1.2.0</title><style>'+css+style+'</style><!-- Data license notices\n'+notice+'\n--></head><body><main id="app"></main><script>'+react+'</script><script>'+dom+'</script><script>var module={exports:{}};var exports=module.exports;var require=(name)=>React;</script><script>'+map+'</script><script>'+safe(app)+'</script></body></html>';
fs.mkdirSync('demo-output',{recursive:true});
const file='demo-output/IranMap-v1.2.0-Offline.html';fs.writeFileSync(file,html);
console.log(file,fs.statSync(file).size+' bytes');
