export const emptyData = () => ({workouts:[],cycles:[],sleeps:[],notes:[]});
export function parseCSV(text){
  const rows=[];let row=[],cell='',quoted=false;
  text=text.replace(/^\uFEFF/,'');
  for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(c===','&&!quoted){row.push(cell);cell='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(v=>v.trim()))rows.push(row);row=[];cell='';}else cell+=c;}
  if(quoted)throw new Error('An unclosed quote was found in the CSV. Please use the original WHOOP export.');
  row.push(cell);if(row.some(v=>v.trim()))rows.push(row);
  if(rows.length<2)throw new Error('This CSV has no data rows.');
  const headers=rows.shift().map(h=>h.trim());
  return {headers,rows:rows.map((values,i)=>{if(values.length!==headers.length)throw new Error(`Row ${i+2} has an unexpected number of columns.`);return Object.fromEntries(headers.map((h,j)=>[h,values[j]]));})};
}
export const numberOrNull = value => value==null||String(value).trim()===''||!Number.isFinite(Number(value)) ? null : Number(value);
export function category(type){return /strength|weightlift|powerlift/i.test(type)?'strength':/running|run$/i.test(type)?'running':'other';}
export function dateKey(value){return /^\d{4}-\d{2}-\d{2}/.test(value||'')?value.slice(0,10):null;}
export function importCSV(text){
  const {headers,rows}=parseCSV(text);let kind;
  if(headers.includes('Workout start time')&&headers.includes('Activity name'))kind='workouts';
  else if(headers.includes('Recovery score %')&&headers.includes('Cycle start time'))kind='cycles';
  else if(headers.includes('Sleep onset')&&headers.includes('Nap'))kind='sleeps';
  else throw new Error('Use a WHOOP workouts, physiological_cycles, or sleeps CSV.');
  let skipped=0;
  const records=rows.map(r=>{
    const stamp=r[kind==='workouts'?'Workout start time':kind==='cycles'?'Cycle start time':'Sleep onset'];
    const date=dateKey(stamp);if(!date){skipped++;return null;}
    if(kind==='workouts'){
      const duration=numberOrNull(r['Duration (min)']);if(duration===null||duration<0){skipped++;return null;}
      return {id:'whoop:'+stamp+':'+r['Activity name'],date,start:stamp,type:r['Activity name'],title:r['Activity name'],duration,strain:numberOrNull(r['Activity Strain']),hr:numberOrNull(r['Average HR (bpm)']),distance:null,source:'WHOOP',note:''};
    }
    if(kind==='cycles')return {id:stamp,date,recovery:numberOrNull(r['Recovery score %']),sleep:numberOrNull(r['Asleep duration (min)']),hrv:numberOrNull(r['Heart rate variability (ms)']),rhr:numberOrNull(r['Resting heart rate (bpm)'])};
    return {id:stamp,date:dateKey(r['Wake onset'])||date,sleep:numberOrNull(r['Asleep duration (min)']),nap:String(r.Nap).toLowerCase()==='true'};
  }).filter(Boolean);
  if(!records.length)throw new Error('No valid dated records were found in this file.');
  return {kind,records,skipped};
}
export function mergeRecords(oldRecords,newRecords){const map=new Map(oldRecords.map(r=>[r.id,r]));for(const r of newRecords)map.set(r.id,r);return [...map.values()];}
export const addDays=(date,n)=>{const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
export function summarize(data){
 const dates=[...data.workouts,...data.cycles,...data.sleeps].map(r=>r.date).filter(Boolean).sort();
 const end=dates.at(-1)||new Date().toISOString().slice(0,10), start=addDays(end,-6);
 const workouts=data.workouts.filter(w=>w.date>=start&&w.date<=end);
 const cycles=data.cycles.filter(c=>c.date>=start&&c.date<=end).sort((a,b)=>b.id.localeCompare(a.id));
 const nights=data.sleeps.filter(s=>!s.nap&&s.date>=start&&s.date<=end&&s.sleep!==null);
 const sleepValues=nights.length?nights.map(s=>s.sleep):cycles.filter(c=>c.sleep!==null).map(c=>c.sleep);
 return {start,end,workouts,latest:cycles.find(c=>c.recovery!==null),minutes:workouts.reduce((s,w)=>s+w.duration,0),strength:workouts.filter(w=>category(w.type)==='strength').length,runs:workouts.filter(w=>category(w.type)==='running').length,sleep:sleepValues.length?sleepValues.reduce((a,b)=>a+b,0)/sleepValues.length:null,sleepCount:sleepValues.length,days:Array.from({length:7},(_,i)=>addDays(start,i))};
}
export function demoData(){const data=emptyData();const end=new Date().toISOString().slice(0,10);const types=['Strength training','Outdoor running','Stairmaster','Strength training','Outdoor running','Strength training'];const titles=['Push day. Gravity won.','Easy run, allegedly.','Stairs to absolutely nowhere.','Pull day','A little further this time.','Leg day. Filed a complaint.'];const durations=[62,28,22,58,35,65];
 for(let i=0;i<7;i++){const date=addDays(end,i-6);data.cycles.push({id:date,date,recovery:[71,65,83,48,76,69,82][i],sleep:[438,405,472,360,450,421,468][i],hrv:[61,58,67,49,64,59,68][i],rhr:[55,57,53,60,54,56,52][i]});if(i<6)data.workouts.push({id:'demo-'+i,date,start:date+' 18:00:00',type:types[i],title:titles[i],duration:durations[i],distance:i===1?4.2:i===4?5.5:null,strain:[12.8,11.2,8.1,13.5,14.2,15.1][i],hr:[105,145,137,108,151,113][i],source:'Sample',note:''});}
 data.notes=[{id:'demo-note',date:addDays(end,-1),text:'The stairs did not go anywhere. Neither did I. Excellent session.'}];return data;}
