/*
 * PAGASA SYNOP VALIDATOR — METEOROLOGICAL RULES
 * ----------------------------------------------
 * This file contains parsing, decoding and validation rules only.
 * It does not control buttons, page layout or result-card formatting.
 *
 * BEGINNER REVIEW MAP
 * - ruleset-config.js: values that are most likely to change
 * - ruleset.js:        how each rule is applied
 * - app.js:            page buttons and screen output
 */

const RULES = window.SYNOP_RULESET_CONFIG;

// Batch 1 — shared helpers used by several checks.
function addIssue(list, severity, title, detail, group = "", suggestion = "") {
  const issue = { severity, title, detail, group, suggestion };
  list.push(issue);
  return issue;
}
function pressureValue(code) {
  const raw = Number(code.slice(1)) / 10;
  // The thousands digit is omitted. 9917 means 991.7 hPa, not 1891.7.
  return raw < 500 ? 1000 + raw : raw;
}
function signedTemperature(group) {
  if (!/^[12][01]\d{3}$/.test(group)) return null;
  return (group[1] === "1" ? -1 : 1) * Number(group.slice(2)) / 10;
}
function n(v) { return v === "" ? null : Number(v); }

// Decode RRR in 6RRRtR. 990 means trace; 991–999 represent 0.1–0.9 mm.
function rainfallAmount(rrr){
  if(!/^\d{3}$/.test(rrr)) return null;
  const value=Number(rrr);
  if(value===990) return {millimetres:0,label:"trace"};
  if(value>=991&&value<=999){const mm=(value-990)/10;return {millimetres:mm,label:`${mm.toFixed(1)} mm`};}
  return {millimetres:value,label:`${value} mm`};
}

function duplicateGroups(groups){
  const seen=new Set(),duplicates=new Set();
  groups.forEach(g=>{if(seen.has(g)) duplicates.add(g);else seen.add(g)});
  return [...duplicates];
}

// Most Section 1 groups may appear only once. Compare their coded family,
// not the complete value, so 10313 followed by 10312 is still a duplicate.
function duplicateSection1Families(groups){
  const definitions=[
    {pattern:/^1[01]\d{3}$/,title:"Duplicate air-temperature group",name:"1snTTT air-temperature"},
    {pattern:/^2[019]\d{3}$/,title:"Duplicate dew-point or humidity group",name:"2snTdTdTd/29UUU"},
    {pattern:/^3\d{4}$/,title:"Duplicate station-pressure group",name:"3P0P0P0P0 station-pressure"},
    {pattern:/^4\d{4}$/,title:"Duplicate MSLP group",name:"4PPPP mean sea-level pressure"},
    {pattern:/^5[0-8]\d{3}$/,title:"Duplicate pressure-tendency group",name:"5appp pressure-tendency"},
    {pattern:/^7[0-9\/]{4}$/,title:"Duplicate present/past-weather group",name:"7wwW1W2 weather"},
    {pattern:/^8[0-9\/]{4}$/,title:"Duplicate main-cloud group",name:"8NhCLCMCH cloud"}
  ];
  return definitions.flatMap(def=>{
    const matches=groups.filter(group=>def.pattern.test(group));
    return matches.length>1?[{...def,matches}]:[];
  });
}

// Section 1 groups follow indicator order after iRixhVV and Nddff.
function section1OrderRank(group){
  const patterns=[
    /^0\d{4}$/, /^1[01]\d{3}$/, /^2[019]\d{3}$/, /^3\d{4}$/,
    /^4\d{4}$/, /^5[0-8]\d{3}$/, /^6[0-9\/]{4}$/,
    /^7[0-9\/]{4}$/, /^8[0-9\/]{4}$/, /^9[0-9\/]{4}$/
  ];
  return patterns.findIndex(pattern=>pattern.test(group));
}

function extraWindGroupCandidate(group){
  if(!/^[0-9]\d{4}$/.test(group)) return false;
  const direction=Number(group.slice(1,3));
  if(direction>36) return false;
  // If a would-be 1/2 group has an impossible subtype but a valid dd,
  // treat it as an additional Nddff candidate for operational review.
  return (group[0]==="1"&&!/[01]/.test(group[1]))
    ||(group[0]==="2"&&!/[019]/.test(group[1]));
}

function visibilityRangeKm(vv){
  const v=Number(vv); if(!/^\d{2}$/.test(vv)) return null;
  if(v===0) return [0,.1,"less than 0.1 km"];
  if(v<=50){const km=v/10;return [km,km,`${km.toFixed(1)} km`];}
  if(v>=51&&v<=55) return null;
  if(v>=56&&v<=80){const km=v-50;return [km,km,`${km} km`];}
  if(v>=81&&v<=88){const km=35+(v-81)*5;return [km,km,`${km} km`];}
  if(v===89) return [70,Infinity,"more than 70 km"];
  return ({90:[0,.05,"less than 0.05 km"],91:[.05,.05,"0.05 km"],92:[.2,.2,"0.2 km"],93:[.5,.5,"0.5 km"],94:[1,1,"1 km"],95:[2,2,"2 km"],96:[4,4,"4 km"],97:[10,10,"10 km"],98:[20,20,"20 km"],99:[50,Infinity,"50 km or more"]})[v]||null;
}

// Batch 2 — visibility ranges associated with precipitation intensity.
function precipitationVisibility(ww){
  const light=[50,51,56,58,60,61,66,68,70,71,80,83,85,87,89,91,93];
  const moderate=[52,53,62,63,72,73];
  const heavy=[54,55,64,65,74,75,82,97,99];
  const moderateHeavy=[57,59,67,69,81,84,86,88,90,92,94];
  if(light.includes(ww)) return {label:"light precipitation",min:9,max:Infinity,range:"9 km or more"};
  if(moderate.includes(ww)) return {label:"moderate precipitation",min:2,max:9,range:"2 km to less than 9 km"};
  if(heavy.includes(ww)) return {label:"heavy precipitation",min:0,max:2,maxInclusive:true,range:"2 km or less"};
  if(moderateHeavy.includes(ww)) return {label:"moderate or heavy precipitation",min:0,max:9,range:"less than 9 km"};
  if([95,96].includes(ww)) return {label:"slight or moderate thunderstorm precipitation",min:2,max:Infinity,range:"2 km or more"};
  return null;
}

const CLOUD_GENERA=["Cirrus","Cirrocumulus","Cirrostratus","Altocumulus","Altostratus","Nimbostratus","Stratocumulus","Stratus","Cumulus","Cumulonimbus"];
function cloudGenus(code){return CLOUD_GENERA[Number(code)]||`cloud genus code ${code}`}

function section1CloudMeaning(primaryGroup,family){
  const index={low:2,middle:3,high:4}[family],code=primaryGroup?.[index];
  const meanings={
    low:{0:"no low cloud",1:"Cumulus humilis or fractus",2:"Cumulus mediocris or congestus",3:"Cumulonimbus",4:"Stratocumulus formed by spreading Cumulus",5:"Stratocumulus",6:"Stratus",7:"Stratus fractus or Cumulus fractus",8:"Cumulus and Stratocumulus",9:"Cumulonimbus"},
    middle:{0:"no middle cloud",1:"Altostratus translucidus",2:"Altostratus opacus or Nimbostratus",3:"Altocumulus translucidus",4:"Altocumulus lenticularis",5:"Altocumulus in bands",6:"Altocumulus formed by spreading Cumulus",7:"Altocumulus with Altostratus or Nimbostratus",8:"Altocumulus castellanus or floccus",9:"chaotic Altocumulus"},
    high:{0:"no high cloud",1:"Cirrus fibratus or uncinus",2:"dense Cirrus",3:"Cirrus spissatus from Cumulonimbus",4:"Cirrus uncinus or fibratus increasing",5:"Cirrus and Cirrostratus increasing",6:"Cirrus or Cirrostratus covering most of the sky",7:"Cirrostratus covering the sky",8:"Cirrostratus not increasing",9:"Cirrocumulus"}
  };
  if(code==="/"||code===undefined) return `${family}-cloud type not reported`;
  return `${family==="middle"?"CM":family==="low"?"CL":"CH"}=${code} (${meanings[family][Number(code)]||"unrecognized type"})`;
}

function expectedCloudTypes(primaryGroup, layerCode) {
  const cl=Number(primaryGroup[2]), cm=Number(primaryGroup[3]), ch=Number(primaryGroup[4]);
  if(layerCode<=2){
    if(primaryGroup[4]==="/") return null;
    if(ch===0) return [];
    if(ch===9) return [1];
    if([6,7,8].includes(ch)) return [2];
    if([1,2,3,4].includes(ch)) return [0];
    return ch===5?[0,2]:[];
  }
  if(layerCode<=5){
    if(primaryGroup[3]==="/") return null;
    if(cm===0) return [];
    if(cm===1) return [4];
    if(cm===2) return [4,5];
    // CM=7 explicitly contains Altocumulus with Altostratus or Nimbostratus.
    if(cm===7) return [3,4,5];
    return cm>=3&&cm<=9?[3]:[];
  }
  if(primaryGroup[2]==="/") return null;
  if(cl===0) return [];
  // CL=3 or 9 confirms CB, but it does not exclude other low-cloud genera.
  if([3,9].includes(cl)) return [6,7,8,9];
  if([1,2].includes(cl)) return [8];
  // CL=8 explicitly contains both Cumulus and Stratocumulus.
  if(cl===8) return [6,8];
  if([4,5].includes(cl)) return [6];
  if(cl===6) return [7];
  // CL=7 may be Stratus fractus or Cumulus fractus.
  if(cl===7) return [7,8];
  return [];
}

function cloudFamily(code){return code<=2?"high":code<=5?"middle":"low"}

function baseRange(h){
  return ({0:[0,50],1:[50,100],2:[100,200],3:[200,300],4:[300,600],5:[600,1000],6:[1000,1500],7:[1500,2000],8:[2000,2500],9:[2500,99999]})[h]||null;
}

function layerBaseRange(hs){
  const v=Number(hs); if(!Number.isFinite(v)||v<0||v>99) return null;
  if(v===0) return [0,30,"below 30 m"];
  if(v<=50){const m=v*30;return [m,m,`${m} m`];}
  if(v>=51&&v<=55) return null;
  if(v>=56&&v<=80){const m=1800+(v-56)*300;return [m,m,`${m} m`];}
  if(v>=81&&v<=88){const m=10500+(v-81)*1500;return [m,m,`${m} m`];}
  if(v===89) return [21000,99999,"above 21,000 m"];
  return ({90:[0,50,"below 50 m"],91:[50,100,"50-100 m"],92:[100,200,"100-200 m"],93:[200,300,"200-300 m"],94:[300,600,"300-600 m"],95:[600,1000,"600-1,000 m"],96:[1000,1500,"1,000-1,500 m"],97:[1500,2000,"1,500-2,000 m"],98:[2000,2500,"2,000-2,500 m"],99:[2500,99999,"2,500 m or more"]})[v]||null;
}

function cloudLevelMatches(code,range){
  if(!range) return true;
  const [lo,hi]=range;
  const levels=RULES.cloudLevelsMetres;
  if(code<=2) return hi>levels.highLowerExclusive;
  if(code<=5) return hi>=levels.middleLowerInclusive&&lo<=levels.middleUpperInclusive;
  return lo<levels.lowUpperExclusive;
}

function precipitationCloudRule(ww){
  if(ww>=50&&ww<=59) return {label:"drizzle",genera:[7],expected:"Stratus"};
  if(ww>=60&&ww<=65) return {label:"rain",genera:[4,5,6,7],expected:"stratified cloud (Altostratus, Nimbostratus, Stratocumulus, or Stratus)"};
  if(ww>=80&&ww<=82) return {label:"rain shower",genera:[8,9],expected:"cumuliform cloud (Cumulus or Cumulonimbus)"};
  return null;
}

// Evidence used by both the validator and the page's single rainfall box.
// Zero (6000t) and missing (6////) amounts are not definite rainfall.
function rainfallEvidenceFromParsed(p){
  const section1Data=p.sec1.slice(2);
  const evidence=[
    ...section1Data.filter(g=>/^6[0-9\/]{4}$/.test(g)),
    ...p.sec3.filter(g=>/^6[0-9\/]{4}$/.test(g))
  ].filter(g=>!/^6(?:000|\/{3})[0-9\/]$/.test(g));
  const weather7=section1Data.find(g=>/^7[0-9\/]{4}$/.test(g));
  if(!weather7) return evidence;
  const ww=Number(weather7.slice(1,3)),w1=Number(weather7[3]),w2=Number(weather7[4]);
  const liquidPresent=(ww>=20&&ww<=21)||ww===24||ww===25||(ww>=50&&ww<=67)||(ww>=80&&ww<=82)||[91,92,95,96,97,99].includes(ww);
  const liquidPast=[w1,w2].some(w=>[5,6,8,9].includes(w));
  if(liquidPresent||liquidPast) evidence.push(weather7);
  return evidence;
}

// QA2 — WMO 4561 past-weather categories supported by station ww codes.
// These are reported phenomena, not rates inferred from rainfall totals.
// ww 20–29 refer to phenomena in the preceding hour, but are less definitive
// about precise timing; those cases are left for manual review.
function presentWeatherCategory(ww){
 if(!Number.isInteger(ww)||ww<0||ww>99)return null;
 if(ww===17||(ww>=91&&ww<=99))return 9;
 if((ww>=80&&ww<=90))return 8;
 if(ww>=70&&ww<=79)return 7;
 if(ww>=60&&ww<=69)return 6;
 if(ww>=50&&ww<=59)return 5;
 if(ww>=40&&ww<=49)return 4;
 if(ww>=30&&ww<=39)return 3;
 return null;
}
function weatherCategoryLabel(category){
 return ({3:'dust/sand or blowing snow',4:'fog or haze',5:'drizzle',6:'rain',7:'snow or mixed precipitation',8:'showers',9:'thunderstorm'})[category]||`category ${category}`;
}
function assessPastWeather(issues,weather7,history,p,hour){
 if(!/^7\d{4}$/.test(weather7||''))return;
 const ww=Number(weather7.slice(1,3)),w1=Number(weather7[3]),w2=Number(weather7[4]);
 const windowHours=[0,6,12,18].includes(hour)?6:3;
 const timeLabel=`preceding ${windowHours}-hour past-weather period`;
 if(w1<w2){
   addIssue(issues,'error','Past-weather indicators out of order',`${weather7} has W1=${w1}, W2=${w2}. Under WMO past-weather ordering, the higher applicable figure must appear in W1.`,weather7,'Verify the observed past phenomena and enter the higher applicable figure as W1; do not simply swap codes if either was incorrectly observed.');
 }
 // Evidence at intermediate times is a definite snapshot within the past
 // window; a previous record's W1/W2 is eligible only when its OWN past
 // period falls wholly inside the current window (e.g., 21 UTC -> 00 UTC).
 const snapshots=Array.isArray(history.savedWeatherObservations)?history.savedWeatherObservations:[];
 const currentTime=Number.isFinite(history.currentTime)?history.currentTime:null;
 const start=currentTime===null?null:currentTime-windowHours*3600000;
 const observed=new Map();
 function record(cat,entry){if(cat>=3&&cat<=9){if(!observed.has(cat))observed.set(cat,[]);observed.get(cat).push(entry);}}
 for(const e of snapshots){
   if(!e||!Number.isFinite(e.time)||start!==null&&!(e.time>start&&e.time<currentTime))continue;
   const cat=presentWeatherCategory(Number(e.ww));
   if(cat!==null)record(cat,e);
   // Past-weather interval is assumed 3 h at intermediate reports, 6 h at
   // main reports, independent of the current report's rain accumulation.
   const savedHour=new Date(e.time).getUTCHours();
   const prevHours=[0,6,12,18].includes(savedHour)?6:3;
   if(start!==null&&e.time-prevHours*3600000>=start){
     for(const c of [e.w1,e.w2])if(Number.isInteger(c))record(c,e);
   }
 }
 const evidenced=[...observed.keys()].sort((a,b)=>b-a);
 const coded=[w1,w2];
 // Only the two highest *established* categories must be represented.
 // A third, lower category can be legitimately omitted (e.g. 9 + 8 outrank 6).
 const omitted=evidenced.slice(0,2).filter(c=>!coded.includes(c));
 if(omitted.length){
   const strongest=evidenced.slice(0,2),strongestText=strongest.map(c=>`${c} (${weatherCategoryLabel(c)})`).join(' and ');
   const sources=[...new Set(omitted.flatMap(c=>observed.get(c)||[]).map(e=>e.group))].join(', ');
   const expected=strongest.length===2?`${strongest[0]}${strongest[1]}`:strongest.length===1?`${strongest[0]}${strongest[0]}`:null;
   addIssue(issues,'error','Past weather conflicts with saved observations',`${weather7} reports W1W2=${w1}${w2}, but saved observation(s) ${sources} establish ${strongestText} within the ${timeLabel}. The observed significant weather is not represented by W1/W2.`,weather7,`Recheck the observation log and correct W1W2; ${expected?`a candidate based on saved significant-weather categories is ${expected}`:'use the confirmed categories'}, subject to other weather during the period.`);
 }else{
   // The accumulated amount does not distinguish rain from showers or tell
   // WHEN it fell. Ask for verification if W1/W2 exclude all precipitation
   // and the current report indicates a measurable or trace wet period.
   const codedPrecip=w1>=5||w2>=5;
   const hasWet=periodRainfallEvidenceFromParsed(p).length>0||history.savedWet6===true||history.savedWetPeriod===true||history.rainOccurred===true&&history.rain6&&(!history.rain6.invalid)&&(history.rain6.trace||history.rain6.tenths>0)||history.rainOccurred===true&&history.rain3&&(!history.rain3.invalid)&&(history.rain3.trace||history.rain3.tenths>0);
   // Even when present ww indicates rain, it does not substitute for W1/W2;
   // but insufficient time-resolved evidence must not become an ERROR.
   if(!codedPrecip&&hasWet&&evidenced.length===0){
     addIssue(issues,'warning','Rainfall and past weather need verification',`${weather7} reports W1W2=${w1}${w2}; rainfall occurred, but saved weather observations do not establish the weather type and timing over the ${timeLabel}. Present ww=${String(ww).padStart(2,'0')} cannot by itself confirm past-weather coding.`,weather7,'Verify the log for rain, showers and thunderstorms during the past-weather period, then correct W1W2 only if the observations support it.');
   }
 }
}

// Auto-selection uses only the current reporting period, never the 24-hour total.
function periodRainfallEvidenceFromParsed(p){
  const hour=Number(p.yy.slice(2,4));if(!/^\d{5}$/.test(p.yy))return [];
  if(hour===0)return p.sec5.filter(g=>/^2\d{4}$/.test(g)&&Number(g.slice(1))>0);
  const main=[6,12,18].includes(hour),intermediate=[3,9,15,21].includes(hour);
  if(!main&&!intermediate)return [];
  return (main?p.sec1.slice(2):p.sec3).filter(g=>/^6\d{4}$/.test(g)&&g[4]===(main?'1':'7')&&Number(g.slice(1,4))>0);
}

function parseCode(raw) {
  const clean=raw.trim().replace(/\s+/g," ");
  const beforeSig=clean.split("=")[0].trim();
  const tokens=beforeSig.split(" ").filter(Boolean);
  const ax=tokens.indexOf("AAXX");
  if(ax<0) return {clean,tokens,ax,yy:"",station:"",sec1:[],sec3:[],header:tokens};
  const yy=tokens[ax+1]||"", station=tokens[ax+2]||"";
  // Section 3 may begin with plain 333 or the regional 333i7i8 form.
  // The two trailing indicator digits belong to the delimiter, not Section 1.
  const data=tokens.slice(ax+3), s333=data.findIndex(g=>/^333(?:\d{2})?$/.test(g)), s555=data.indexOf("555");
  const dataEnd=s555>=0?s555:data.length;
  const sec1=s333>=0?data.slice(0,s333):data.slice(0,dataEnd);
  const sec3=s333>=0?data.slice(s333+1,dataEnd):[];
  const section3Header=s333>=0?data[s333]:null;
  const sec5=s555>=0?data.slice(s555+1):[];
  return {clean,tokens,ax,yy,station,header:tokens.slice(0,ax),sec1,sec3,sec5,section3Header,has333:s333>=0,has555:s555>=0};
}

// Batch 3 — main validator. It calls the individual rule blocks below.
function validate(raw, history={}) {
  const p=parseCode(raw), issues=[], decoded={};
  const mainHours=RULES.schedule.mainHours, intermediateHours=RULES.schedule.intermediateHours;
  if(!raw.trim()){addIssue(issues,"error","No observation entered","Paste one complete SYNOP observation.");return {issues,decoded,p};}
  if(p.ax<0){addIssue(issues,"error","AAXX identifier missing","A fixed-land-station SYNOP must be identified by AAXX.","","Add AAXX before YYGGiw.");return {issues,decoded,p};}
  if(!raw.includes("=")) addIssue(issues,"warning","End marker missing","The observation does not contain the '=' end marker.","","Add '=' before the observer initials.");
  if(p.header.length>=3){
    if(!/^[A-Z]{4}\d{2}$/.test(p.header[0])) addIssue(issues,"warning","Bulletin heading format","The abbreviated heading should normally be TTAAii.",p.header[0]);
    if(!/^[A-Z]{4}$/.test(p.header[1])) addIssue(issues,"warning","Originator format","CCCC should contain four letters.",p.header[1]);
    if(!/^\d{6}$/.test(p.header[2])) addIssue(issues,"warning","Bulletin date-time format","YYGGgg should contain six digits.",p.header[2]);
  }
  if(!/^\d{5}$/.test(p.yy)) addIssue(issues,"error","Invalid YYGGiw","Expected five digits: day, hour and wind indicator.",p.yy);
  else{
    const day=Number(p.yy.slice(0,2)),hour=Number(p.yy.slice(2,4)),iw=Number(p.yy[4]);
    decoded["Observation time"]=`Day ${String(day).padStart(2,"0")} at ${String(hour).padStart(2,"0")}:00 UTC`;
    decoded["Wind units"]=({0:"m/s, estimated",1:"m/s, anemometer",3:"knots, estimated",4:"knots, anemometer"})[iw]||`code ${iw}`;
    if(day<1||day>31) addIssue(issues,"error","Invalid observation day","YY must be from 01 to 31.",p.yy);
    if(hour<0||hour>23) addIssue(issues,"error","Invalid observation hour","GG must be from 00 to 23.",p.yy);
    if(![0,1,3,4].includes(iw)) addIssue(issues,"error","Invalid wind indicator","iw must be 0, 1, 3 or 4 for the FM 12 wind-unit and measurement combinations.",p.yy);
    const bulletinType=p.header[0]?.slice(0,4);
    if(bulletinType==="SIPH"&&mainHours.includes(hour)) addIssue(issues,"error","Bulletin type mismatches main observation time",`The observation is at ${String(hour).padStart(2,"0")} UTC. Main standard observations use SMPH, not SIPH.`,p.header[0],"Use SMPH for main observations and SIPH for intermediate observations.");
    if(bulletinType==="SMPH"&&intermediateHours.includes(hour)) addIssue(issues,"error","Bulletin type mismatches intermediate observation time",`The observation is at ${String(hour).padStart(2,"0")} UTC. Intermediate observations use SIPH, not SMPH.`,p.header[0],"Use SIPH for intermediate observations and SMPH for main standard observations.");
    if(p.header[2]&&/^\d{6}$/.test(p.header[2])&&(p.header[2].slice(0,4)!==p.yy.slice(0,4))) addIssue(issues,"error","Date-time mismatch","The bulletin YYGG does not match the AAXX YYGGiw group.",`${p.header[2]} / ${p.yy}`);
  }
  if(!/^\d{5}$/.test(p.station)) addIssue(issues,"error","Invalid station identifier","IIiii must contain five digits.",p.station);
  else decoded["Station"] = p.station;
  if(p.sec1.length<2){addIssue(issues,"error","Mandatory Section 1 groups missing","iRixhVV and Nddff must follow the station identifier.");}
  else{
    const g1=p.sec1[0],g2=p.sec1[1];
    if(!/^[0-4][1-7][0-9\/][0-9\/]{2}$/.test(g1)) addIssue(issues,"error","Invalid iRixhVV group","Check precipitation indicator, station type, cloud-base code and visibility.",g1);
    else if(/^\d{2}$/.test(g1.slice(3))&&!visibilityRangeKm(g1.slice(3))) addIssue(issues,"error","Invalid horizontal-visibility code",`VV=${g1.slice(3)} is not assigned in WMO Code table 4377.`,g1);
    if(!/^[0-9\/][0-9\/]{4}$/.test(g2)) addIssue(issues,"error","Invalid Nddff group","Expected total cloud, wind direction and speed.",g2);
    else{
      const N=g2[0],dd=g2.slice(1,3),ff=g2.slice(3);
      if(N!=="/"&&Number(N)>9) addIssue(issues,"error","Invalid cloud amount","N must be 0–9 or '/'.",g2);
      if(dd!=="//"&&Number(dd)>36&&dd!=="99") addIssue(issues,"error","Invalid wind direction","dd must be 00–36 or 99 for variable direction.",g2);
      decoded["Total cloud"] = N==="/"?"not observable":`${N} okta code`;
      decoded["Wind"] = `${dd} / ${ff}`;
    }
  }
  p.sec1.forEach(g=>{if(g.length!==5||!/^[0-9\/]{5}$/.test(g)) addIssue(issues,"error","Invalid Section 1 group format","Each data group must contain five figures or solidi.",g);});
  const section1Data=p.sec1.slice(2);
  duplicateSection1Families(section1Data).forEach(duplicate=>addIssue(issues,"error",duplicate.title,`Section 1 contains more than one ${duplicate.name} group.`,duplicate.matches.join(" "),"Retain the correct observed value and remove the other entry."));
  const rankedSection1=section1Data.map(group=>({group,rank:section1OrderRank(group)})).filter(item=>item.rank>=0);
  for(let i=1;i<rankedSection1.length;i++){
    const previous=rankedSection1[i-1],currentRanked=rankedSection1[i];
    if(currentRanked.rank<previous.rank){
      addIssue(issues,"error","Section 1 groups are out of order",`${currentRanked.group} is coded after ${previous.group}, but Section 1 groups must follow indicator order after iRixhVV and Nddff.`,section1Data.join(" "),`Move ${currentRanked.group} before ${previous.group}, then verify the complete Section 1 sequence.`);
      break;
    }
  }
  section1Data.filter(extraWindGroupCandidate).forEach(group=>addIssue(issues,"error","Additional Nddff group detected",`${group} has a valid Nddff wind direction (${group.slice(1,3)}) but appears after the mandatory Nddff position. Only one Nddff group is permitted.`,`${p.sec1[1]} ${group}`,`Retain the correct Nddff group and remove or correct ${group}.`));
  const tGroup=section1Data.find(g=>/^1[01]\d{3}$/.test(g));
  const tdGroup=section1Data.find(g=>/^2[01]\d{3}$/.test(g));
  const temp=tGroup?signedTemperature(tGroup):null, dew=tdGroup?signedTemperature(tdGroup):null;
  if(temp!==null) decoded["Air temperature"]=`${temp.toFixed(1)} °C`;
  if(dew!==null) decoded["Dew point"]=`${dew.toFixed(1)} °C`;
  if(!tGroup) addIssue(issues,"error","Air-temperature group missing","No valid 1snTTT group was found.","","Include the air-temperature 1-group or verify a mistyped 2-group.");
  if(!tdGroup) addIssue(issues,"error","Dew-point group missing","No valid 2snTdTdTd group was found.","","Include the dew-point 2-group.");
  if(temp!==null&&dew!==null&&Math.round(dew*10)>Math.round(temp*10)) addIssue(issues,"error","2-group temperature exceeds air temperature",`The 2-group reports ${dew.toFixed(1)} °C, which is higher than the air temperature ${temp.toFixed(1)} °C.`,`${tGroup} ${tdGroup}`,"Verify the dry-bulb temperature and the dew-point/wet-bulb value.");
  // Compare same-station 3-hour dry-bulb readings. Integer tenths avoid
  // floating-point boundary errors; exactly 5.0°C does not warn.
  if(temp!==null&&Number.isInteger(history.previousDryBulbTenths)){
    const delta=Math.round(temp*10)-history.previousDryBulbTenths;
    if(Math.abs(delta)>RULES.temperature.threeHourChangeWarningTenths){
      const previousTime=history.previousDryBulbTime;
      const timeText=Number.isFinite(previousTime)?new Date(previousTime).toISOString().slice(5,16).replace('T',' ')+' UTC':'previous 3-hour observation';
      addIssue(issues,"warning","Dry-bulb temperature changed by more than 5°C",`Current ${tGroup} (${temp.toFixed(1)} °C) differs from the ${timeText} saved dry-bulb reading (${(history.previousDryBulbTenths/10).toFixed(1)} °C) by ${(Math.abs(delta)/10).toFixed(1)} °C.`,tGroup,"Verify both station observations and any rapid meteorological change before correcting the code.");
    }
  }
  // Pressure quantities stay separate. Station configuration selects the basis.
  const basis=RULES.pressure.stationBasis[p.station]||"mslp";
  const basisLabel=basis==="stationPressure"?"station pressure":"MSLP";
  const stationGroup=section1Data.find(g=>/^3\d{4}$/.test(g));
  const stationPressure=stationGroup?pressureValue(stationGroup):null;
  const mslpGroup=section1Data.find(g=>/^4\d{4}$/.test(g));
  const mslp=mslpGroup?pressureValue(mslpGroup):null;
  const observationHour=/^\d{5}$/.test(p.yy)?Number(p.yy.slice(2,4)):null;
  if(stationPressure!==null){
    decoded["Current station pressure"]=`${stationPressure.toFixed(1)} hPa`;
    if(stationPressure<RULES.pressure.minimumStationPressure||stationPressure>RULES.pressure.maximumStationPressure) addIssue(issues,"error","Station pressure outside plausible range",`${stationGroup} decodes to ${stationPressure.toFixed(1)} hPa.`,stationGroup,"Check the station-pressure figures and instrument reading.");
    const range=RULES.pressure.stationReviewRanges[p.station];
    if(range&&(stationPressure<range[0]||stationPressure>range[1])) addIssue(issues,"warning","Station pressure needs review",`The value is outside the broad ${range[0]}–${range[1]} hPa review range configured for ${RULES.pressure.stationNames[p.station]}.`,stationGroup,"Confirm the pressure against the station record. These review limits account for elevation.");
  }else addIssue(issues,"error","Station-pressure group missing or unusable","No usable five-character Section 1 3P0P0P0P0 station-pressure group was found. This applies at intermediate as well as main observation times.",section1Data.find(g=>g.startsWith("3"))||"","Check the station pressure reading and supply the correctly encoded five-character 3PPPP group.");
  if(mslp!==null){decoded["Current MSLP"]=`${mslp.toFixed(1)} hPa`;if(mslp<RULES.pressure.minimumMslp||mslp>RULES.pressure.maximumMslp)addIssue(issues,"error","MSLP outside the realistic surface range",`${mslpGroup} decodes to ${mslp.toFixed(1)} hPa.`,mslpGroup,"Check the 4PPPP figures and confirm the reduced MSLP.");}
  else if(basis==="mslp")addIssue(issues,"warning","MSLP group not found","A 4PPPP group is needed for pressure consistency checks.");
  const currentGroup=basis==="stationPressure"?stationGroup:mslpGroup;
  const current=basis==="stationPressure"?stationPressure:mslp;
  decoded["Pressure comparison basis"]=basisLabel;
  // Reference evidence is diagnostic information, not an invented observation.
  // Use the exact station/time and the configured comparison basis for both checks.
  function pressureReference(hours,value){
    const target=Number.isFinite(history.currentTime)?new Date(history.currentTime-hours*3600000).toISOString().replace('T',' ').slice(0,16)+' UTC':`the observation ${hours} hours earlier (confirm UTC observation date)`;
    const amount=Number.isFinite(value)?`${Number(value).toFixed(1)} hPa`:'NOT AVAILABLE';
    return {target,amount,text:`${basisLabel} at ${target}: ${amount}`};
  }
  const reference3=pressureReference(3,history.p3),reference24=pressureReference(24,history.p24);
  decoded['3-hour pressure reference']=reference3.text;
  if(RULES.schedule.pressure24Hours.includes(observationHour))decoded['24-hour pressure reference']=reference24.text;
  const tend=section1Data.find(g=>/^5[0-8]\d{3}$/.test(g));
  if(tend){
    const a=Number(tend[1]),codedTenths=Number(tend.slice(2)),amount=codedTenths/10;
    decoded["3-hour tendency"]=`a=${a}, ppp=${amount.toFixed(1)} hPa`;
    const previous3h = history.p3;
    if(current!==null && previous3h != null && Number.isFinite(previous3h)){
      // Compare integer tenths so a difference of exactly 0.1 hPa is never hidden by floating-point rounding.
      const deltaTenths=Math.round((current-previous3h)*10), delta=deltaTenths/10, expectedTenths=Math.abs(deltaTenths);
      const positive=deltaTenths>0, negative=deltaTenths<0, unchanged=deltaTenths===0;
      const allowedA=positive?[0,1,2,3]:negative?[5,6,7,8]:[0,4,5];
      const signOk=allowedA.includes(a);
      if(codedTenths!==expectedTenths) addIssue(issues,"error","5appp amount does not match pressure history",`Reference: ${reference3.text}. Current ${basisLabel} ${current.toFixed(1)} hPa minus this reference is ${delta>=0?"+":""}${delta.toFixed(1)} hPa, but ppp reports ${amount.toFixed(1)} hPa. The values must match exactly to 0.1 hPa.`,tend,`Use ppp=${String(expectedTenths).padStart(3,"0")}, after confirming the observations.`);
      if(!signOk) addIssue(issues,"error","Pressure-tendency sign conflicts with a",`Reference: ${reference3.text}. The pressure change is ${positive?"positive":negative?"negative":"zero"} (${delta>=0?"+":""}${delta.toFixed(1)} hPa). Code a=${a} is inconsistent with this category.`,tend,`Use an a value from ${allowedA.join(", ")}, selected from the observed pressure trace.`);
    }else addIssue(issues,"warning",`Previous 3-hour ${basisLabel} required`,`Required reference: ${reference3.text}. Enter the actual same-station ${basisLabel} reading from this UTC time to validate 5appp.`,tend);
  }else addIssue(issues,"warning","5appp group not detected","The pressure-tendency group should be included whenever the three-hour tendency is available.");
  const ir=p.sec1[0]?.[0], ix=p.sec1[0]?.[1], rain1=section1Data.filter(g=>/^6[0-9\/]{4}$/.test(g)), rain3=p.sec3.filter(g=>/^6[0-9\/]{4}$/.test(g));
  const hour=/^\d{5}$/.test(p.yy)?Number(p.yy.slice(2,4)):null;
  // Batch 4 — rainfall location, iR and observation-time checks.
  if(mainHours.includes(hour)&&ir==="2") addIssue(issues,"error","iR=2 is invalid at a main observation time",`The observation is at ${String(hour).padStart(2,"0")} UTC. Under the PAGASA schedule, iR=2 is for an intermediate observation, not a main observation.`,p.sec1[0],"Use the iR value and rainfall-group location required for the main observation after checking the reporting schedule.");
  if(intermediateHours.includes(hour)&&ir==="1") addIssue(issues,"error","iR=1 is invalid at an intermediate observation time",`The observation is at ${String(hour).padStart(2,"0")} UTC. Under the PAGASA schedule, iR=1 is for a main observation, not an intermediate observation.`,p.sec1[0],"Use the iR value and rainfall-group location required for the intermediate observation.");
  if(ir==="0"&&(rain1.length===0||rain3.length===0)) addIssue(issues,"error","Rainfall value missing","iR=0 requires a 6RRRtR rainfall group in both Sections 1 and 3.",p.sec1[0]);
  if(ir==="1"&&rain1.length===0) addIssue(issues,"error","No rainfall value found","iR=1 requires 6RRRtR in Section 1.",p.sec1[0]);
  if(ir==="1"&&rain3.length>0) addIssue(issues,"error","Rainfall group in the wrong section","iR=1 requires the rainfall value in Section 1, not Section 3.",`${p.sec1[0]} ${rain3.join(" ")}`);
  if(ir==="2"&&rain3.length===0) addIssue(issues,"error","No rainfall value found","iR=2 requires 6RRRtR in Section 3.",p.sec1[0]);
  if(ir==="2"&&rain1.length>0) addIssue(issues,"error","Rainfall group in the wrong section","iR=2 requires the rainfall value in Section 3, not Section 1.",`${p.sec1[0]} ${rain1.join(" ")}`);
  if(ir&&["3","4"].includes(ir)&&(rain1.length>0||rain3.length>0)) addIssue(issues,"error","Precipitation group conflicts with iR","iR indicates omission from both Sections 1 and 3.",`${p.sec1[0]} ${[...rain1,...rain3].join(" ")}`);
  if(history.rainOccurred===true){
    const reported=periodRainfallEvidenceFromParsed(p).length>0;
    if(!reported) addIssue(issues,"error","Rainfall occurrence is not represented","Rainfall was marked as having occurred during the accumulation period, but no 6RRRtR group reports a measurable or trace amount.",p.sec1[0],"Check iR and include the rainfall group in the required section with the correct RRR and tR values.");
  }

  const weather7=section1Data.find(g=>/^7[0-9\/]{4}$/.test(g));

  // A 6RRRtR group may span longer than six hours. Do not use it to infer the
  // manual previous-six-hour rainfall answer.
  [...rain1,...rain3].forEach(g=>{
    if(!/^6\d{4}$/.test(g)) return;
    const amount=rainfallAmount(g.slice(1,4));
    if(amount) decoded[`Rainfall ${g}`]=`${amount.label}; tR=${g[4]}`;
  });

  const nationalRain=p.sec5.find(g=>/^2\d{4}$/.test(g));
  if(nationalRain&&Number(nationalRain.slice(1))>0&&!weather7) addIssue(issues,"error","Rainfall requires present or past weather",`${nationalRain} reports rainfall during the preceding six hours, but no 7wwW1W2 group is available for the present/past weather cross-check.`,`${p.sec1[0]} 555 ${nationalRain}`,"Correct ix and include 7wwW1W2 with the observed present and past weather.");
  if(["1","4","7"].includes(ix)&&!weather7) addIssue(issues,"error","No significant-weather 7-group","ix indicates that present and past weather are being reported, but no 7wwW1W2 group was found.",p.sec1[0],"Include the required 7-group, or correct ix if no significant weather occurred.");
  if(["2","5"].includes(ix)&&weather7) addIssue(issues,"warning","Check ix against the weather group","ix indicates no significant weather, but a 7-group is present.",`${p.sec1[0]} ${weather7}`);
  if(history.rainOccurred===true&&weather7){
    const ww=Number(weather7.slice(1,3)),w1=Number(weather7[3]),w2=Number(weather7[4]);
    const presentSupportsRain=(ww>=20&&ww<=29)||(ww>=50&&ww<=99);
    const pastSupportsRain=[w1,w2].some(w=>w>=5&&w<=9);
    if(!presentSupportsRain&&!pastSupportsRain) addIssue(issues,"warning","Rainfall is not supported by present or past weather",`Rainfall was marked as having occurred, but ${weather7} does not show precipitation in ww or W1/W2.`,weather7,"Review the rainfall checkbox and the 7wwW1W2 group against the observation.");
  }
  assessPastWeather(issues,weather7,history,p,hour);
  if(history.rainOccurred===true&&!weather7) addIssue(issues,"warning","Rainfall weather cross-check unavailable","Rainfall was marked as having occurred, but no 7wwW1W2 group is available to support it with present or past weather.",p.sec1[0],"Review ix and include the 7-group when required by the observation.");
  if(weather7&&/^\d{5}$/.test(p.sec1[0]||"")){
    const vvCode=p.sec1[0].slice(3), visibility=visibilityRangeKm(vvCode), ww=Number(weather7.slice(1,3));
    if(visibility){
      decoded["Horizontal visibility"]=`VV=${vvCode}: ${visibility[2]}`;
      const expected=precipitationVisibility(ww);
      if(expected&&visibility[1]<expected.min) addIssue(issues,"warning","Visibility lower than the suggested precipitation range",`ww=${ww} indicates ${expected.label}, for which the suggested visibility is ${expected.range}; VV=${vvCode} reports ${visibility[2]}.`,`${p.sec1[0]} ${weather7}`,"Review the reported precipitation intensity and visibility for consistency.");
      const abovePrecipitationMaximum=expected&&Number.isFinite(expected.max)&&(expected.maxInclusive?visibility[0]>expected.max:visibility[0]>=expected.max);
      if(abovePrecipitationMaximum) addIssue(issues,"error","Visibility higher than the permitted precipitation range",`ww=${ww} indicates ${expected.label}, for which the suggested visibility is ${expected.range}; VV=${vvCode} reports ${visibility[2]}.`,`${p.sec1[0]} ${weather7}`,"Correct VV or the present-weather intensity after checking the observation.");
      // MANOBS does not impose an absolute visibility limit for ww 04-06.
      if(ww>=41&&ww<=49&&visibility[0]>=1) addIssue(issues,"error","Visibility too high for fog at the station",`ww=${ww} reports fog or ice fog at the station, for which visibility should be below 1 km; VV=${vvCode} reports ${visibility[2]}.`,`${p.sec1[0]} ${weather7}`);
      if(ww===40&&visibility[0]>2) addIssue(issues,"error","Visibility too high for present weather 40",`ww=40 reports fog at a distance, for which horizontal visibility should be 2 km or less; VV=${vvCode} reports ${visibility[2]}.`,`${p.sec1[0]} ${weather7}`,"Correct VV or the present-weather code after checking the observation.");
      const visibilityReducingWeather=(ww>=4&&ww<=12)||(ww>=20&&ww<=99);
      if(visibility[1]<=RULES.unexplainedVisibilityWarningKm&&!visibilityReducingWeather) addIssue(issues,"warning","Low visibility is not supported by present weather",`VV=${vvCode} reports ${visibility[2]}, but ww=${String(ww).padStart(2,"0")} does not identify precipitation, mist, haze, fog, or another weather phenomenon that explains visibility of ${RULES.unexplainedVisibilityWarningKm} km or less.`,`${p.sec1[0]} ${weather7}`,"Review VV and report the observed visibility-reducing weather when applicable.");
    }
  }

  const expectedTR=RULES.schedule.rainfallDurationCodeByHour[hour] ?? null;
  [...rain1,...rain3].forEach(g=>{
    if(expectedTR!==null&&/^6\d{3}\d$/.test(g)&&Number(g[4])!==expectedTR) addIssue(issues,"error","Incorrect rainfall-duration indicator",`At ${String(hour).padStart(2,"0")} UTC, tR should be ${expectedTR} for the PAGASA reporting period, but ${g} uses tR=${g[4]}.`,g,`Change the final digit to ${expectedTR} after confirming the accumulated rainfall period.`);
  });

  if(!p.has333) addIssue(issues,"info","Section 3 not included","No 333 regional section was detected.");
  p.sec3.forEach(g=>{if(g.length!==5||!/^[0-9\/]{5}$/.test(g)) addIssue(issues,"error","Invalid Section 3 group format","Each group after 333 must contain five figures or solidi.",g);});
  if(p.has555 && p.sec5.length===0) addIssue(issues,"error","Empty Section 5","555 introduces the national section, but no Section 5 data group follows it.","555","Add the applicable national Section 5 group(s), or remove 555 if no Section 5 report is required.");
  p.sec5.forEach(g=>{if(g.length!==5||!/^[0-9\/]{5}$/.test(g)) addIssue(issues,"error","Invalid Section 5 group format","Each national group after 555 must contain five figures or solidi.",g);});
  duplicateGroups(p.sec3).forEach(g=>addIssue(issues,"error","Duplicate Section 3 group",`${g} is reported more than once in Section 3.`,g,"Remove the duplicate after confirming the observation."));
  duplicateGroups(p.sec5).forEach(g=>addIssue(issues,"error","Duplicate Section 5 group",`${g} is reported more than once in Section 5.`,g,"Remove the duplicate after confirming the observation."));
  const primaryCloud=section1Data.find(g=>/^8[0-9\/]{4}$/.test(g));
  // Fundamental cloud-amount hierarchy comes before dependent layer checks.
  // The union of low clouds Nh is a subset of all clouds N, even if layers overlap.
  const codedN=p.sec1[1]?.[0];
  const codedNh=primaryCloud?.[1];
  const cloudAmountConflict=/^[0-8]$/.test(codedN||'')&&/^[0-8]$/.test(codedNh||'')&&Number(codedNh)>Number(codedN);
  if(cloudAmountConflict) addIssue(issues,'error','Low-cloud cover exceeds total cloud cover',
    `N=${codedN} oktas in ${p.sec1[1]} is less than Nh=${codedNh} oktas in ${primaryCloud}. Low-cloud cover cannot exceed total cloud cover.`,
    `${p.sec1[1]} ${primaryCloud}`,'Verify the total cloud amount N and the combined low-cloud amount Nh against the observation; correct the inconsistent group before checking missing upper layers.');
  p.sec3.filter(g=>/^3\d{4}$/.test(g)).forEach(g=>{
    const candidate=`8${g.slice(1)}`, c=Number(candidate[2]), layerRange=layerBaseRange(candidate.slice(3));
    const allowed=primaryCloud?expectedCloudTypes(primaryCloud,c):null;
    const plausible=layerRange&&cloudLevelMatches(c,layerRange)&&(!primaryCloud||allowed===null||allowed.includes(c));
    addIssue(issues,"error","Reportable-cloud group has the wrong indicator",`${g} appears where PAGASA practice expects an 8NsChshs reportable-cloud group.${plausible?` Its cloud amount, genus, and height are consistent with ${candidate}.`:""}`,g,plausible?`Change ${g} to ${candidate}. Verify the observed cloud before retransmission.`:"Check whether the first figure should be 8 and verify Ns, C, and hshs.");
  });
  const orderedSource=p.sec3.filter(g=>!/^3\d{4}$/.test(g));
  const standardSection3=orderedSource.slice(0,orderedSource.indexOf("80000")<0?orderedSource.length:orderedSource.indexOf("80000"));
  for(let i=1;i<standardSection3.length;i++){
    const prior=Number(standardSection3[i-1][0]), currentIndicator=Number(standardSection3[i][0]);
    if(Number.isFinite(prior)&&Number.isFinite(currentIndicator)&&currentIndicator<prior){
      const misplaced=standardSection3[i];
      addIssue(issues,"error","Section 3 groups are out of order",`${misplaced} begins with indicator ${currentIndicator} but follows a group beginning with ${prior}. Standard Section 3 groups must be arranged in indicator order.`,standardSection3.join(" "),`Move ${misplaced} before the first Section 3 group whose indicator is greater than ${currentIndicator}.`);
      break;
    }
  }
  const totalCloud=p.sec1[1]?.[0];
  // An observer can read each field directly; do not infer a correction from
  // an otherwise plausible five-figure cloud group without observations.
  p.sec3.filter(g=>g.startsWith('8')).forEach(g=>{
    if(g.length!==5){
      addIssue(issues,'error','Section 3 cloud group length',`${g} has ${g.length} characters; reportable cloud group 8NsChshs must contain exactly five.`,g,'Confirm the observed amount, genus and height, then enter five figures as 8NsChshs.');
    }else if(!/^8[0-9\/]{4}$/.test(g)){
      addIssue(issues,'error','Section 3 cloud group format',`${g} is not a valid five-character 8NsChshs group.`,g,'Check Ns, C and hshs against the observation.');
    }else if(/^8\d\d\d{2}$/.test(g)){
      const base=layerBaseRange(g.slice(3));
      decoded[`Section 3 cloud ${g}`]=`Ns=${g[1]} okta code; C=${g[2]} (${cloudGenus(Number(g[2]))}); hshs=${g.slice(3)} (${base?base[2]:'height code needs review'}); total cloud N=${totalCloud===undefined?'unknown':totalCloud}`;
    }else{
      decoded[`Section 3 cloud ${g}`]=`Ns=${g[1]}; C=${g[2]}; hshs=${g.slice(3)} (one or more fields unreported); total cloud N=${totalCloud===undefined?'unknown':totalCloud}`;
    }
  });
  p.sec5.filter(g=>/^8[0-9\/]{4}$/.test(g)).forEach(g=>addIssue(issues,'error','Reportable cloud group in Section 5',`${g} has reportable-cloud form 8NsChshs but is after 555, not in Section 3.`,g,'Move 8NsChshs into Section 3 after 333 or 333i7i8, after verifying the observed fields.'));
  const layerClouds=p.sec3.filter(g=>/^8[0-9\/]{4}$/.test(g));

  // PAGASA 1-3-5 rule: first layer >=1 okta, second >=3, third >=5;
  // CB is always reportable as an additional layer, with four groups maximum.
  if(totalCloud==="0"&&primaryCloud) addIssue(issues,"error","Main cloud group conflicts with clear sky","N=0 means the sky is clear, so the Section 1 8NhCLCMCH group must be omitted.",`${p.sec1[1]} ${primaryCloud}`,"Remove the main cloud group, or correct N after checking the observation.");
  if(totalCloud==="0"&&layerClouds.length) addIssue(issues,"error","Reportable clouds conflict with clear sky",`N=0 means the sky is clear, but ${layerClouds.length} reportable-cloud group${layerClouds.length===1?" is":"s are"} present.`,`${p.sec1[1]} ${layerClouds.join(" ")}`,"Remove the Section 3 8-groups, or correct N after checking the observation.");
  if(totalCloud==="/"&&primaryCloud) addIssue(issues,"error","Main cloud group conflicts with unobservable sky","N=/ means cloud amount cannot be observed, so the Section 1 8NhCLCMCH group must be omitted.",`${p.sec1[1]} ${primaryCloud}`,"Remove the main cloud group, or correct N after checking the observation.");
  if(totalCloud==="/"&&layerClouds.length) addIssue(issues,"error","Reportable clouds conflict with unobservable sky","N=/ requires omission of the Section 3 individual cloud groups.",`${p.sec1[1]} ${layerClouds.join(" ")}`,"Remove the Section 3 8-groups, or correct N after checking the observation.");
  if(totalCloud==="9"&&primaryCloud) addIssue(issues,"error","Main cloud group must be omitted for an obscured sky","N=9 means the sky is obscured, so the Section 1 8NhCLCMCH group must be omitted.",`${p.sec1[1]} ${primaryCloud}`,"Remove the main cloud group and report vertical visibility in Section 3 as 89/hshs.");
  if(totalCloud==="9"){
    const obscuredGroups=layerClouds.filter(g=>/^89\/\d{2}$/.test(g));
    const invalidObscured=layerClouds.filter(g=>!/^89\/\d{2}$/.test(g));
    if(!obscuredGroups.length) addIssue(issues,"error","Vertical-visibility group missing for obscured sky","N=9 requires a Section 3 89/hshs group, where hshs is the vertical visibility.",p.sec1[1],"Add 89/hshs using the observed vertical visibility.");
    invalidObscured.forEach(g=>addIssue(issues,"error","Invalid cloud group for obscured sky",`${g} is not the required 89/hshs vertical-visibility form.`,`${p.sec1[1]} ${g}`,"Use 89/hshs with the observed vertical visibility."));
    obscuredGroups.forEach(g=>{
      const vvRange=layerBaseRange(g.slice(3));
      if(!vvRange) addIssue(issues,"error","Invalid vertical-visibility code",`hshs=${g.slice(3)} is not assigned for vertical visibility.`,g,"Use the valid hshs code for the observed vertical visibility.");
      else decoded["Vertical visibility"]=`hshs=${g.slice(3)}: ${vvRange[2]}`;
    });
  }
  if(layerClouds.length>RULES.maximumReportableCloudGroups) addIssue(issues,"error","Too many reportable-cloud groups",`PAGASA practice permits at most ${RULES.maximumReportableCloudGroups} 8NsChshs groups, including an additional CB group.`,layerClouds.join(" "),"Report the layers selected by the 1-3-5 rule and include CB when observed.");

  const cloudLayers=layerClouds.map(g=>({g,ns:Number(g[1]),c:Number(g[2]),range:layerBaseRange(g.slice(3))}));
  if(/^\d$/.test(totalCloud||"")&&totalCloud!=="9"){
    const nTotal=Number(totalCloud);
    cloudLayers.filter(layer=>Number.isFinite(layer.ns)&&layer.ns!==9&&layer.ns>nTotal).forEach(layer=>addIssue(issues,"error","Individual cloud layer exceeds total cloud cover",`${layer.g} reports Ns=${layer.ns}, greater than total cloud cover N=${nTotal}.`,`${p.sec1[1]} ${layer.g}`,"Correct N or the individual layer amount Ns after checking the sky."));
  }
  const numericLowLayers=cloudLayers.filter(layer=>layer.c>=6&&layer.c<=9&&Number.isFinite(layer.ns)&&layer.ns!==9);
  if(primaryCloud&&/^\d$/.test(primaryCloud[1])&&numericLowLayers.length){
    const nh=Number(primaryCloud[1]),tooLarge=numericLowLayers.find(layer=>layer.ns>nh);
    const layerSummary=numericLowLayers.map(layer=>`${cloudGenus(layer.c)} Ns=${layer.ns}`).join("; ");
    decoded["Low-cloud amount check"]=`Nh=${nh}; individual layers: ${layerSummary}`;
    if(tooLarge) addIssue(issues,"error","Individual low-cloud amount exceeds Nh",`${tooLarge.g} reports Ns=${tooLarge.ns}, which is greater than the total low-cloud amount Nh=${nh}.`,`${primaryCloud} ${tooLarge.g}`,"Check Nh and the individual layer amount Ns. Do not require every low-cloud Ns to equal Nh.");
    // Ns is each layer considered independently; overlap means their SUM is
    // not a reliable total. However their union cannot exceed their sum.
    // Warn if even the largest possible combined cover is below Nh.
    const upperBound=Math.min(8,numericLowLayers.reduce((sum,layer)=>sum+layer.ns,0));
    if(nh>upperBound) addIssue(issues,"warning","Nh exceeds reported low-cloud coverage",`Main cloud group ${primaryCloud} reports Nh=${nh} oktas, but the reported low-cloud layer${numericLowLayers.length===1?"":"s"} (${layerSummary}) can account for at most ${upperBound} oktas. Individual layer amounts may overlap and must not be added to assert exact equality.`,`${primaryCloud} ${numericLowLayers.map(layer=>layer.g).join(" ")}`,"Check for an understated Ns, incorrect Nh or an omitted reportable low-cloud layer; verify the observed low-cloud cover.");

  }
  // Review all known low-cloud omissions before interpreting the upper levels.
  // CL=3 or 9 (CB) has its own explicit mandatory-CB finding below.
  if(primaryCloud && !cloudAmountConflict && /^[1-8]$/.test(primaryCloud[1]) &&
     /^[1-9]$/.test(primaryCloud[2]) && ![3,9].includes(Number(primaryCloud[2])) &&
     !cloudLayers.some(layer=>layer.c>=6&&layer.c<=9)){
    addIssue(issues,'error','Reportable low-cloud group missing',
      `Section 1 ${primaryCloud} reports Nh=${primaryCloud[1]} oktas and CL=${primaryCloud[2]} (${section1CloudMeaning(primaryCloud,'low')}), but no Section 3 low-cloud 8NsChshs group (C=6–9) appears. The lowest cloud layer of at least 1 okta must be reported.`,
      `${primaryCloud} ${layerClouds.join(' ')}`.trim(),
      'Confirm the observed low-cloud amount, genus and base; insert the appropriate low-cloud 8NsChshs group in height order, or correct Section 1 from the observation.');
  }

  // Select the minimum for a *missing* higher layer using existing qualifying
  // reported groups in ascending base-height order. A CB group that does not
  // satisfy the ordinary threshold is reportable by exception and does not
  // consume a 1/3/5 selection slot. Never infer a missing layer's Ns from N-Nh.
  function ordinarySelectedCount(){
    let count=0;
    const ascending=[...cloudLayers].filter(layer=>layer.range).sort((a,b)=>a.range[0]-b.range[0]);
    for(const layer of ascending){
      const needed=RULES.cloudLayerMinimumOktas[count];
      if(needed===undefined) break;
      if(Number.isFinite(layer.ns)&&layer.ns!==9&&layer.ns>=needed) count++;
    }
    return count;
  }
  if(primaryCloud && /^[0-8]$/.test(totalCloud||'') && !cloudAmountConflict){
    const nTotal=Number(totalCloud),nh=/^[0-8]$/.test(primaryCloud[1])?Number(primaryCloud[1]):null;
    const outsideLow=nh===null?null:Math.max(0,nTotal-nh);
    const dir=p.sec3.find(g=>/^56\d{3}$/.test(g));
    const middlePresent=/^[1-9]$/.test(primaryCloud[3]);
    const highPresent=/^[1-9]$/.test(primaryCloud[4]);
    const middleReported=cloudLayers.some(layer=>layer.c>=3&&layer.c<=5);
    const highReported=cloudLayers.some(layer=>layer.c>=0&&layer.c<=2);
    const lowReported=cloudLayers.some(layer=>layer.c>=6&&layer.c<=9);
    const nextThreshold=RULES.cloudLayerMinimumOktas[ordinarySelectedCount()];
    const reportablePossible=nextThreshold!==undefined && nTotal>=nextThreshold;
    const common=`N=${nTotal}, Nh=${nh===null?'unknown':nh}, CM=${primaryCloud[3]}, CH=${primaryCloud[4]}. ${dir||''} ${dir?'(movement direction 9 means unknown, not absent clouds).':''}`.trim();
    const groups=`${p.sec1[1]} ${primaryCloud} ${dir||''} ${layerClouds.join(' ')}`.trim();
    // Even when N-Nh is large, an upper family can comprise several
    // individually sub-threshold masses. Do not claim an omitted individual
    // layer is definitely >= the threshold without a measured Ns.
    if(middlePresent&&!middleReported&&reportablePossible) addIssue(issues,'warning','Middle-cloud layer needs review',
      `${common} No reportable middle-cloud layer (C=3–5) appears. The next ordinary selected layer requires at least ${nextThreshold} oktas; the middle-cloud amount is not known from N, Nh or the movement code.${outsideLow!==null?` At least ${outsideLow} oktas lie outside the low-cloud union, but this does not establish any individual middle-layer Ns.`:''}`,
      groups,'Verify the observed middle-cloud Ns, genus and base. Report it only if it meets the next applicable 1-3-5 threshold; otherwise retain the correct Section 1 cloud type.');
    if(highPresent&&!highReported&&reportablePossible) addIssue(issues,'warning','High-cloud layer needs review',
      `${common} No reportable high-cloud layer (C=0–2) appears. The next ordinary selected layer requires at least ${nextThreshold} oktas, but the actual high-layer Ns is unknown.`,
      groups,'Verify high-cloud Ns and base height. Report a qualifying layer under the height-ordered 1-3-5 rule; do not assume the movement code is cloud amount.');
    // Both upper families can exist in sub-threshold amounts. Give one
    // combined review notice only when the total N permits another selection.
    if(middlePresent&&highPresent&&lowReported&&!middleReported&&!highReported&&reportablePossible){
      addIssue(issues,'warning','Three-level cloud coverage needs review',
        `${common} Both middle and high clouds are indicated but only low-cloud groups are reported. The next selected threshold is ${nextThreshold} oktas. Determine the individual amounts and heights before deciding which upper group(s) qualify.`,
        groups,'Check BOTH middle and high clouds; include only reportable cloud layers in ascending base-height order.');
    }
  }
  for(let i=1;i<cloudLayers.length;i++){
    const lower=cloudLayers[i-1],higher=cloudLayers[i];
    if(lower.range&&higher.range&&higher.range[0]<lower.range[0]){
      addIssue(issues,"error","Reportable-cloud layers are out of height order",`${higher.g} is coded lower than the preceding layer ${lower.g}. Reportable layers must be ordered from lower to higher levels.`,layerClouds.join(" "),`Move ${higher.g} before ${lower.g}, after confirming both cloud-base heights.`);
      break;
    }
  }

  let selectedLayerCount=0;
  [...cloudLayers].sort((a,b)=>(a.range?.[0]??Infinity)-(b.range?.[0]??Infinity)).forEach(({g,ns,c})=>{
    if(!Number.isFinite(ns)||ns===9) return;
    const threshold=RULES.cloudLayerMinimumOktas[selectedLayerCount];
    if(threshold===undefined){
      if(c!==9) addIssue(issues,"error","Extra cloud layer does not qualify for reporting",`${g} is beyond the three layers selected by the 1-3-5 rule and is not Cumulonimbus.`,g,"Keep only the three qualifying layers plus CB when observed.");
      return;
    }
    if(ns>=threshold) selectedLayerCount+=1;
    else if(c!==9||selectedLayerCount===0){
      const position=["first","second","third"][selectedLayerCount];
      addIssue(issues,"error","Cloud layer does not meet the 1-3-5 amount rule",`${g} reports Ns=${ns}. The ${position} selected layer requires at least ${threshold} okta${threshold===1?"":"s"}.`,g,"Remove this layer from the reportable groups or correct Ns after checking the observation.");
    }
  });

  if(primaryCloud){
    const hCode=p.sec1[0]?.[2], range=/\d/.test(hCode||"")?baseRange(Number(hCode)):null;
    layerClouds.forEach(g=>{
      if(!/^8\d\d\d{2}$/.test(g)) return;
      const ns=g[1], c=Number(g[2]), family=cloudFamily(c), allowed=expectedCloudTypes(primaryCloud,c);
      if(allowed!==null&&!allowed.includes(c)){
        const expected=section1CloudMeaning(primaryCloud,family),actual=`C=${c} (${cloudGenus(c)})`;
        let correction=allowed.length?`${expected}; use ${allowed.map(code=>`C=${code} (${cloudGenus(code)})`).join(" or ")} as observed, or correct the Section 1 ${family}-cloud code.`:`${expected}, but ${g} reports ${actual}. Remove or correct the reportable ${family}-cloud layer after checking the observation.`;
        if(primaryCloud==="83108"&&g==="87360") correction="CM=0 means no middle cloud, while C=3 means Altocumulus. CH=8 indicates Cirrostratus; if its observed base is 9,000 m (hshs=80), change 87360 to 87280.";
        addIssue(issues,"error",`Section 1 and reportable ${family}-cloud mismatch`,`${expected}, but ${g} reports ${actual}.`,`${primaryCloud} ${g}`,correction);
      }
      // Ns is the amount of this individual layer, so it need not equal Nh.
      // This matters when CB and other low-cloud layers coexist.
      const layerRange=layerBaseRange(g.slice(3));
      if(layerRange&&!cloudLevelMatches(c,layerRange)) addIssue(issues,"error","Cloud type and base-height level conflict",`${cloudFamily(c)[0].toUpperCase()+cloudFamily(c).slice(1)} cloud C=${c} is reported with hshs=${g.slice(3)} (${layerRange[2]}), outside its expected level: low below 2,000 m; middle 2,000-6,000 m; high above 6,000 m.`,g,"Check both cloud genus C and the coded base height hshs.");
    });
    // h describes the base of the lowest cloud only. Higher low-cloud layers
    // must not be compared separately with the same h value.
    const lowestLowLayer=cloudLayers.filter(layer=>layer.c>=6&&layer.c<=9&&layer.range).sort((a,b)=>a.range[0]-b.range[0])[0];
    if(lowestLowLayer&&range&&(lowestLowLayer.range[1]<range[0]||lowestLowLayer.range[0]>range[1])) addIssue(issues,"warning","Lowest cloud-base height needs review",`The lowest-cloud h code ${hCode} and the lowest reported low-cloud base ${lowestLowLayer.g.slice(3)} (${lowestLowLayer.range[2]}) are not in the same height range.`,`${p.sec1[0]} ${lowestLowLayer.g}`);
  }

  const directionGroup=p.sec3.find(g=>/^56\d{3}$/.test(g));
  if(primaryCloud&&directionGroup){
    const labels=["low","middle","high"],typeCodes=[primaryCloud[2],primaryCloud[3],primaryCloud[4]],directions=directionGroup.slice(2).split("");
    labels.forEach((label,i)=>{
      // 0 is ambiguous in the movement table: absent OR stationary.
      // Section 1 type identification resolves it for the observer.
      if(directions[i]==="0") decoded[`Cloud movement (${label})`]=typeCodes[i]==="0"?"0: no reported cloud of this level":/^[1-9]$/.test(typeCodes[i])?"0: stationary cloud (cloud present in Section 1)":"0: stationary or no cloud; cloud presence not established";
      else if(directions[i]==="9") decoded[`Cloud movement (${label})`]="9: movement direction unknown; not evidence of cloud absence";
      if(typeCodes[i]==="0"&&directions[i]!=="0") addIssue(issues,"error",`${label[0].toUpperCase()+label.slice(1)}-cloud direction conflicts with no cloud`,`${section1CloudMeaning(primaryCloud,label)}; therefore ${directionGroup} should use direction indicator 0 for ${label} cloud, not ${directions[i]}.`,`${primaryCloud} ${directionGroup}`,`Use 0 in the ${label}-cloud direction position, or correct the Section 1 cloud type.`);
      if(typeCodes[i]==="/"&&directions[i]!=="9") addIssue(issues,"error",`${label[0].toUpperCase()+label.slice(1)}-cloud direction should be unknown`,`${section1CloudMeaning(primaryCloud,label)}; use direction indicator 9 because the cloud cannot be observed.`,`${primaryCloud} ${directionGroup}`,`Use 9 in the ${label}-cloud direction position.`);
    });
    // CM is a cloud-type code, not an amount. Use the Section 3 Ns figure.
    const highCloudObscured=cloudLayers.some(layer=>layer.ns>=7&&layer.ns<=8&&layer.c>=3&&layer.c<=5);
    if(primaryCloud[4]==="/"&&!highCloudObscured) addIssue(issues,"warning","High-cloud obscuration needs review",`CH=/ means high cloud cannot be observed, but no Section 3 middle-cloud layer reports Ns=7 or 8 oktas. CM=${primaryCloud[3]} identifies the middle-cloud type; it is not the cloud amount.`,`${primaryCloud} ${directionGroup}`,"Confirm the obscuring middle-cloud layer and report it as 8NsChshs with Ns=7 or 8; use high-cloud direction indicator 9.");
  }

  // Cross-check present precipitation against the cloud forms in the supplied PAGASA table.
  if(weather7&&totalCloud!=="9"){
    const ww=Number(weather7.slice(1,3)),rule=precipitationCloudRule(ww);
    if(rule){
      const genera=new Set(layerClouds.map(g=>Number(g[2])));
      const cl=Number(primaryCloud?.[2]),cm=Number(primaryCloud?.[3]);
      const supported=rule.genera.some(c=>genera.has(c))
        ||(rule.label==="rain shower"&&[1,2,3,8,9].includes(cl))
        ||(rule.label==="rain"&&([4,5,6,7].includes(cl)||[1,2,7].includes(cm)))
        ||(rule.label==="drizzle"&&[6,7].includes(cl));
      if(!supported) addIssue(issues,"warning","Precipitation and cloud type need review",`ww=${String(ww).padStart(2,"0")} reports ${rule.label}, but the cloud groups do not show ${rule.expected}.`,`${weather7} ${primaryCloud||""} ${layerClouds.join(" ")}`.trim(),`Check the precipitation type and report the observed ${rule.expected}.`);
    }
  }

  const cbInClouds=(primaryCloud&&[3,9].includes(Number(primaryCloud[2])))||layerClouds.some(g=>g[2]==="9");
  const cbGroups=p.sec3.filter(g=>/^949\d{2}$/.test(g));
  const cbDirections=["overhead/stationary","NE","E","SE","S","SW","W","NW","N","unknown"];
  cbGroups.forEach(g=>{
    const cbCodes=Object.values(RULES.cbNatureCodes);
    const meanings={4:"isolated cumulonimbus",5:"numerous cumulonimbus",6:"isolated cumulus and cumulonimbus",7:"numerous cumulus and cumulonimbus"};
    if(!cbCodes.includes(g[3])) addIssue(issues,"error","Invalid CB nature in 949 group",`${g} must use C=4, 5, 6, or 7 when cumulonimbus is reported.`,g,"Use 4/5 for CB alone or 6/7 for Cumulus and CB, with D=0-9 for direction.");
    else decoded[`CB ${g}`]=`${meanings[g[3]]}, ${cbDirections[Number(g[4])]}`;
  });
  if(cbInClouds&&!cbGroups.some(g=>g.startsWith("949")&&Object.values(RULES.cbNatureCodes).includes(g[3])&&/\d/.test(g[4]))) addIssue(issues,"error","CB direction group missing","Cumulonimbus is reported in the cloud groups, but no valid 949CD group gives its nature and direction.",primaryCloud||layerClouds.find(g=>g[2]==="9"),"Add one or more 949CD groups using C=4, 5, 6, or 7 and D=0-9.");
  if(primaryCloud&&[3,9].includes(Number(primaryCloud[2]))&&!layerClouds.some(g=>g[2]==="9")) addIssue(issues,"error","CB reportable-cloud group missing","CL reports Cumulonimbus, but no 8Ns9hshs group reports the CB layer. Under the 1-3-5 practice, CB is always reported when observed.",primaryCloud,"Add the observed CB as an 8Ns9hshs group. Other low-cloud layers may also be reported when they qualify; CB does not exclude them.");
  if(!cbInClouds&&cbGroups.length) addIssue(issues,"warning","949 CB group conflicts with cloud report","A 949CD group is present, but cumulonimbus was not found in the Section 1 or reportable Section 3 cloud groups.",cbGroups.join(" "));

  const gustStarts=p.sec3.map((g,i)=>({g,i})).filter(x=>/^90[47]\d{2}$/.test(x.g));
  gustStarts.forEach(({g,i})=>{
    const speed=p.sec3[i+1],direction=p.sec3[i+2];
    if(!/^911\d{2}$/.test(speed||"")||!/^915\d{2}$/.test(direction||"")) addIssue(issues,"error","Incomplete gustiness sequence",`${g} must be followed immediately by 911ff and 915dd.`,[g,speed,direction].filter(Boolean).join(" "),`Use ${g} 911ff 915dd with the observed gust speed and direction.`);
    else{
      const dd=Number(direction.slice(3));
      decoded[`Gust ${g}`]=`ff=${speed.slice(3)} m/s, dd=${direction.slice(3)}`;
      if(dd>36&&dd!==99) addIssue(issues,"error","Invalid gust direction",`The dd value in ${direction} must be 00-36 or 99.`,direction);
    }
  });
  p.sec3.forEach((g,i)=>{
    if(/^911\d{2}$/.test(g)&&!(i>0&&/^90[47]\d{2}$/.test(p.sec3[i-1]))) addIssue(issues,"error","Orphan gust-speed group",`${g} must immediately follow 904tt or 907tt.`,g);
    if(/^915\d{2}$/.test(g)&&!(i>1&&/^90[47]\d{2}$/.test(p.sec3[i-2])&&/^911\d{2}$/.test(p.sec3[i-1]))) addIssue(issues,"error","Orphan gust-direction group",`${g} must follow a 904tt/907tt and 911ff pair.`,g);
  });

  const obsDay=/^\d{5}$/.test(p.yy)?Number(p.yy.slice(0,2)):null;
  const nationalSixHour=nationalRain;
  if(nationalSixHour&&obsDay===RULES.schedule.monthlyRainDay&&hour===RULES.schedule.monthlyRainHour) decoded["Section 5 six-hour rainfall"]=`${(Number(nationalSixHour.slice(1))/10).toFixed(1)} mm (18-24 UTC)`;
  const monthlyIndex=p.sec5.indexOf("6////");
  if(monthlyIndex>=0){
    const monthlyTotal=p.sec5[monthlyIndex+1];
    if(obsDay!==RULES.schedule.monthlyRainDay||hour!==RULES.schedule.monthlyRainHour) addIssue(issues,"error","Monthly-rainfall group at the wrong reporting time",`The extended previous-month rainfall group 6//// RRRRR is reported at ${String(RULES.schedule.monthlyRainHour).padStart(2,"0")} UTC on day ${RULES.schedule.monthlyRainDay} of the month.`,`6//// ${monthlyTotal||""}`.trim());
    if(!/^\d{5}$/.test(monthlyTotal||"")) addIssue(issues,"error","Monthly-rainfall total missing","6//// must be followed immediately by a five-digit RRRRR monthly total.","6////","Add the five-digit rainfall total in tenths of a millimetre.");
    else{
      const mm=Number(monthlyTotal)/10;
      decoded["Previous-month rainfall"]=`${mm.toFixed(1)} mm`;
      if(mm<=RULES.extendedMonthlyRainThresholdMm) addIssue(issues,"warning","Check extended monthly-rainfall format",`6//// RRRRR is intended for a monthly total exceeding ${RULES.extendedMonthlyRainThresholdMm} mm, but ${monthlyTotal} decodes to ${mm.toFixed(1)} mm.`,`6//// ${monthlyTotal}`);
    }
  }
  p.sec5.filter(g=>/^6\d{4}$/.test(g)).forEach(g=>{
    if(obsDay!==RULES.schedule.monthlyRainDay||hour!==RULES.schedule.monthlyRainHour) addIssue(issues,"error","Section 5 monthly-rainfall group at the wrong time",`${g} is a monthly-rainfall report and is permitted only at ${String(RULES.schedule.monthlyRainHour).padStart(2,"0")} UTC on day ${RULES.schedule.monthlyRainDay} of the month.`,g,"Remove the group, or report it at the required monthly reporting time.");
  });

  const section3Temps=p.sec3.filter(g=>/^[12][01]\d{3}$/.test(g));
  if(hour===RULES.schedule.minimumTemperatureHour){
    const minimum=section3Temps.find(g=>g[0]==="2"),wrong=section3Temps.find(g=>g[0]==="1");
    if(!minimum) addIssue(issues,"error",`Minimum-temperature group missing at ${String(hour).padStart(2,"0")} UTC`,`PAGASA practice requires a Section 3 2snTnTnTn minimum-temperature group at ${String(hour).padStart(2,"0")} UTC.`,"333","Include the observed minimum temperature in a 2-group.");
    if(wrong) addIssue(issues,"error",`Maximum temperature reported at ${String(hour).padStart(2,"0")} UTC`,`PAGASA practice requires the minimum-temperature 2-group at ${String(hour).padStart(2,"0")} UTC, but ${wrong} is a maximum-temperature 1-group.`,wrong,"Use 2snTnTnTn with the observed minimum temperature.");
    if(minimum&&temp!==null){const value=signedTemperature(minimum);if(Math.round(value*10)>Math.round(temp*10)) addIssue(issues,"error","Minimum temperature exceeds current air temperature",`${minimum} reports ${value.toFixed(1)} °C, higher than the current air temperature ${temp.toFixed(1)} °C.`,`${tGroup} ${minimum}`,"Correct the minimum or current air temperature after checking the observation.");}
    if(minimum&&Array.isArray(history.minimumPeriodDryBulbs)){
      const minimumTenths=Math.round(signedTemperature(minimum)*10);
      // Check all available same-station dry-bulb readings from previous 00
      // through current 00 UTC. The minimum must not exceed any reading.
      // Missing archived observations never imply that the minimum is correct.
      const readings=[...history.minimumPeriodDryBulbs];
      if(temp!==null) readings.push({time:history.currentTime,tenths:Math.round(temp*10),group:tGroup});
      const lower=readings.filter(r=>Number.isInteger(r.tenths)&&r.tenths<minimumTenths).sort((a,b)=>a.tenths-b.tenths)[0];
      if(lower){
        const when=Number.isFinite(lower.time)?new Date(lower.time).toISOString().slice(5,16).replace('T',' ')+' UTC':'the reporting period';
        addIssue(issues,"error","Minimum temperature above saved dry-bulb reading",`${minimum} reports ${signedTemperature(minimum).toFixed(1)} °C, but ${when} dry-bulb temperature was ${(lower.tenths/10).toFixed(1)} °C. A minimum temperature cannot exceed a recorded air temperature in the previous 00–00 UTC period.`,minimum,"Review the minimum thermometer reading and saved dry-bulb observation; do not change a confirmed measurement automatically.");
      }
    }
  }
  if(hour===RULES.schedule.maximumTemperatureHour){
    const maximum=section3Temps.find(g=>g[0]==="1"),wrong=section3Temps.find(g=>g[0]==="2");
    if(!maximum) addIssue(issues,"error",`Maximum-temperature group missing at ${String(hour).padStart(2,"0")} UTC`,`PAGASA practice requires a Section 3 1snTxTxTx maximum-temperature group at ${String(hour).padStart(2,"0")} UTC.`,"333","Include the observed maximum temperature in a 1-group.");
    if(wrong) addIssue(issues,"error",`Minimum temperature reported at ${String(hour).padStart(2,"0")} UTC`,`PAGASA practice requires the maximum-temperature 1-group at ${String(hour).padStart(2,"0")} UTC, but ${wrong} is a minimum-temperature 2-group.`,wrong,"Use 1snTxTxTx with the observed maximum temperature.");
    if(maximum&&temp!==null){const value=signedTemperature(maximum);if(Math.round(value*10)<Math.round(temp*10)) addIssue(issues,"error","Maximum temperature is below current air temperature",`${maximum} reports ${value.toFixed(1)} °C, lower than the current air temperature ${temp.toFixed(1)} °C.`,`${tGroup} ${maximum}`,"Correct the maximum or current air temperature after checking the observation.");}
    if(maximum&&Array.isArray(history.dayDryBulbs)){
      const maximumTenths=Math.round(signedTemperature(maximum)*10);
      // Include known 00/03/06/09 observations and the present 12 UTC value.
      const readings=[...history.dayDryBulbs];
      if(temp!==null) readings.push({time:history.currentTime,tenths:Math.round(temp*10),group:tGroup});
      const higher=readings.filter(r=>Number.isInteger(r.tenths)&&r.tenths>maximumTenths).sort((a,b)=>b.tenths-a.tenths)[0];
      if(higher){
        const when=Number.isFinite(higher.time)?new Date(higher.time).toISOString().slice(5,16).replace('T',' ')+' UTC':'today';
        addIssue(issues,"error","Maximum temperature below saved dry-bulb reading",`${maximum} reports ${signedTemperature(maximum).toFixed(1)} °C, but ${when} dry-bulb temperature was ${(higher.tenths/10).toFixed(1)} °C. The reported maximum cannot be below an observed dry-bulb temperature in its period.`,maximum,"Review the maximum thermometer reading and the saved dry-bulb observation; do not replace a confirmed measurement automatically.");
      }
    }

  }

  const h24=p.sec3.find(g=>/^5[89]\d{3}$/.test(g));
  if(h24==="59000") addIssue(issues,"error","Zero 24-hour pressure change must use 58",`59000 uses the negative-change indicator for a zero change. Zero belongs in the 58 group.`,h24,"Change 59000 to 58000 after confirming the two pressure values are equal.");
  if(RULES.schedule.pressure24Hours.includes(hour)){
    const previous24h = history.p24;
    if(previous24h == null || !Number.isFinite(previous24h)) addIssue(issues,"warning",`24-hour ${basisLabel} required`,`Required reference: ${reference24.text}. Enter the actual same-station ${basisLabel} reading at this UTC time to check the ${h24?h24:"58/59"} pressure-change group.` ,h24||"");
    else if(current!==null&&h24){
      // The 58/59 group is coded in tenths; require an exact signed match at that precision.
      const deltaTenths=Math.round((current-previous24h)*10), encodedTenths=(h24[1]==="8"?1:-1)*Number(h24.slice(2));
      const delta=deltaTenths/10, encoded=encodedTenths/10;
      if(deltaTenths!==encodedTenths) addIssue(issues,"error","24-hour pressure change mismatch",`Reference: ${reference24.text}. Current ${basisLabel} ${current.toFixed(1)} hPa minus this reference is ${delta>=0?"+":""}${delta.toFixed(1)} hPa, but ${h24} reports ${encoded>=0?"+":""}${encoded.toFixed(1)} hPa. The values must match exactly to 0.1 hPa.`,h24,`Use ${deltaTenths>=0?"58":"59"}${String(Math.abs(deltaTenths)).padStart(3,"0")}, after confirming both pressures.`);
    }else if(!h24) addIssue(issues,"warning","24-hour pressure-change group not found","A 58p24p24p24 or 59p24p24p24 group was not detected in Section 3.");
  }

  // History evidence checks the matching period without changing the checkbox.
  function occurrenceCheck(wet,group,label,tenths=false){if(!wet)return;if(group&&(/^6\d{4}$/.test(group)||tenths&&/^\d{5}$/.test(group))&&Number(tenths?group.slice(1):group.slice(1,4))===0)addIssue(issues,"error",`Saved rainfall conflicts with ${label} dry report`,"Saved records confirm measurable or trace rainfall within this accumulation period, but the report encodes zero.",group,"Review saved periods and report the observed rainfall amount or Trace.");else if(!group)addIssue(issues,"warning",`Saved ${label} rainfall needs review`,"Saved rainfall evidence exists, but no matching rainfall amount is available for comparison.",p.sec1[0],"Open Review rainfall and confirm the accumulation period and reporting group.");}
  if([0,6,12,18].includes(hour))occurrenceCheck(history.savedWet6,hour===0?p.sec5.find(g=>/^2[\d/]{4}$/.test(g)):rain1.find(g=>/^6[\d/]{3}1$/.test(g)),"six-hour",hour===0);
  if(hour===0){occurrenceCheck(history.savedWet24,rain1.find(g=>/^6[\d/]{3}4$/.test(g)),"24-hour");occurrenceCheck(history.savedWet24,p.sec3.find(g=>/^7[\d/]{4}$/.test(g)),"exact 24-hour",true);}
  // Exact observer-entered rainfall is independent of the weather checkbox.
  const exact3=history.rain3,exact6=history.rain6,exact24=history.rain24;
  function checkExact(value,group,label,tenthsGroup=false){
    if(!value||value.invalid||!group)return;
    let expected;
    if(tenthsGroup)expected=value.trace?"9999":String(Math.min(value.tenths,9998)).padStart(4,"0");
    else expected=value.trace?"990":value.tenths<10?(value.tenths===0?"000":String(990+value.tenths)):String(Math.min(989,Math.round(value.tenths/10))).padStart(3,"0");
    const actual=tenthsGroup?group.slice(1):group.slice(1,4);
    // 989 in RRR denotes 989 mm or more. R24=9998 denotes 999.8 mm or more.
    if(actual!==expected)addIssue(issues,"error",`${label} rainfall does not match exact entry`,`${group} differs from the confirmed ${value.trace?"trace":(value.tenths/10).toFixed(1)+" mm"} amount.`,group,`Expected ${tenthsGroup?group[0]+expected:"6"+expected+group[4]}, after confirming the measured amount.`);
  }
  // Compare exact amounts only: whole-millimetre SYNOP rounding is not a
  // valid basis for rejecting a smaller coded numeral. Corrections stay possible.
  if(mainHours.includes(hour)&&exact6&&!exact6.invalid){
    const prior=(Array.isArray(history.savedRain3)?history.savedRain3:[]).filter(v=>v&&Number.isInteger(v.tenths)&&v.tenths>0&&Number.isFinite(v.time)).sort((a,b)=>b.tenths-a.tenths)[0];
    if(prior&&(exact6.trace||(Number.isInteger(exact6.tenths)&&exact6.tenths<prior.tenths))){
      const d=new Date(prior.time),end=`${d.toLocaleDateString('en-US',{timeZone:'UTC',month:'long',day:'numeric'})}, ${String(d.getUTCHours()).padStart(2,'0')}00 UTC`,group=hour===0?p.sec5.find(g=>/^2\d{4}$/.test(g)):rain1.find(g=>/^6\d{3}1$/.test(g));
      addIssue(issues,"warning","Six-hour rainfall is lower than saved three-hour rainfall",`The exact six-hour amount (${exact6.trace?'Trace':(exact6.tenths/10).toFixed(1)+' mm'}) is lower than the saved three-hour amount of ${(prior.tenths/10).toFixed(1)} mm ending ${end}, within this six-hour period.`,group||'',"Review both exact rainfall entries. Correct the saved intermediate observation or the current six-hour amount if needed; do not add the three-hour amount again.");
    }
  }
  // Missing-group findings identify both the required code family and an
  // existing insertion anchor. The app can focus the insertion boundary without
  // fabricating/highlighting a token which is not present in the observation.
  function flagMissingRainGroup(title,detail,group,suggestion,before=null,after=null){
    const issue=addIssue(issues,"error",title,detail,group,suggestion);
    if(before)issue.insertBefore=before;
    if(after)issue.insertAfter=after;
  }
  if(exact6){
    if(hour===0){
      const g=p.sec5.find(g=>/^2\d{4}$/.test(g));
      if(g)checkExact(exact6,g,"Six-hour",true);
      else if(!exact6.invalid&&(exact6.trace||exact6.tenths>0)){
        const placeholder=p.sec5.find(g=>/^2\/{4}$/.test(g));
        const anchor=placeholder|| (p.has555?"555":p.sec3.at(-1)||p.section3Header||p.sec1.at(-1));
        flagMissingRainGroup("Section 5 six-hour rainfall group missing",
          `At 00 UTC, confirmed ${exact6.trace?"Trace":(exact6.tenths/10).toFixed(1)+" mm"} rainfall for 18–24 UTC requires Section 5 2RRRR; no usable group was found.`,
          anchor,placeholder?"Replace 2//// with the measured six-hour 2RRRR value in Section 5.":p.has555?"Insert 2RRRR after 555, using the confirmed 18–24 UTC amount (Trace must use its approved rainfall encoding).":"Add the 555 national-section marker followed by 2RRRR for the confirmed 18–24 UTC rainfall.",
          placeholder||null,placeholder?null:anchor);
      }
    }
    else if([6,12,18].includes(hour)){const g=rain1.find(g=>/^6\d{3}1$/.test(g));if(g)checkExact(exact6,g,"Six-hour");else if(exact6.trace||exact6.tenths>0)addIssue(issues,"error","Six-hour rainfall group missing","Measured six-hour rain needs its scheduled rainfall group.",p.sec1[0]);}
  }
  if(exact3&&intermediateHours.includes(hour)){
    const group=rain3.find(g=>/^6\d{3}7$/.test(g));
    if(group)checkExact(exact3,group,"Three-hour");
    else if(!exact3.invalid&&(exact3.trace||exact3.tenths>0))addIssue(issues,"error","Three-hour rainfall group missing","Measured rainfall during an intermediate observation's preceding three hours needs its Section 3 6RRR7 group.",p.sec1[0],"Confirm the exact amount and report it in Section 3 with tR=7.");
  }
  const sum24=history.rain24Sum;
  if(hour===0&&exact24&&!exact24.invalid&&sum24&&(exact24.trace!==sum24.trace||exact24.tenths!==sum24.tenths))addIssue(issues,"error","Measured 24-hour total differs from six-hour sum","The entered 24-hour total and the four complete six-hour periods do not agree.","","Review the measured total and the four exact six-hour entries.");
  if(hour===0&&exact24){
    decoded["Confirmed 24-hour rainfall"]=exact24.trace?"Trace":`${(exact24.tenths/10).toFixed(1)} mm`;
    const g=rain1.find(g=>/^6\d{3}4$/.test(g));if(g)checkExact(exact24,g,"24-hour");else if(exact24.trace||exact24.tenths>0)addIssue(issues,"error","24-hour rainfall group missing","A confirmed wet 24-hour period needs the scheduled 6RRR4 group.",p.sec1[0]);
    const r24=p.sec3.find(g=>/^7\d{4}$/.test(g));
    if(r24)checkExact(exact24,r24,"24-hour",true);
    else if(!exact24.invalid&&(exact24.trace||exact24.tenths>0)){
      const placeholder=p.sec3.find(g=>/^7\/{4}$/.test(g));
      const before=placeholder||p.sec3.find(g=>/^8[0-9\/]{4}$/.test(g))||(p.has555?"555":null);
      const after=before?null:p.sec3.at(-1)||p.section3Header||p.sec1.at(-1);
      flagMissingRainGroup("Section 3 exact 24-hour rainfall group missing",
        `At 00 UTC, confirmed ${exact24.trace?"Trace":(exact24.tenths/10).toFixed(1)+" mm"} in the preceding 24 hours requires Section 3 7R24R24R24R24.`,
        placeholder||before||after||"",placeholder?"Replace 7//// with the confirmed 24-hour rainfall code.":"Insert 7R24R24R24R24 in Section 3, after preceding rainfall/pressure groups and before Section 3 cloud groups (8NsChshs) or 555. Use the confirmed 24-hour total, including the prescribed Trace code.",
        before,after);
    }
  }
  // If there is dependable wet evidence but no exact amount to encode,
  // still identify the *specific* missing scheduled group as a warning. Do
  // not manufacture a rainfall value or mistake unknown evidence for zero.
  if(hour===0){
    const r24=p.sec3.some(g=>/^7\d{4}$/.test(g));
    const wet24=Boolean(history.savedWet24||rain1.some(g=>/^6\d{3}4$/.test(g)&&Number(g.slice(1,4))>0));
    if(!r24&&!exact24&&wet24){
      const before=p.sec3.find(g=>/^8[0-9\/]{4}$/.test(g))||(p.has555?"555":null);
      const after=before?null:p.sec3.at(-1)||p.section3Header||p.sec1.at(-1);
      const issue=addIssue(issues,"warning","Section 3 exact 24-hour rainfall group needs confirmation","Rainfall evidence exists for the preceding 24 hours, but Section 3 7R24R24R24R24 is missing and no confirmed exact total is available.",before||after||"","Confirm the exact 24-hour amount (including Trace) and insert 7R24R24R24R24 in Section 3 before cloud groups or 555.");
      if(before)issue.insertBefore=before;else if(after)issue.insertAfter=after;
    }
    const r6=p.sec5.some(g=>/^2\d{4}$/.test(g));
    if(!r6&&!exact6&&history.savedWet6){
      const anchor=p.has555?"555":p.sec3.at(-1)||p.section3Header||p.sec1.at(-1);
      const issue=addIssue(issues,"warning","Section 5 six-hour rainfall group needs confirmation","Saved rainfall evidence exists for 18–24 UTC, but Section 5 2RRRR is missing and the exact six-hour amount is unavailable.",anchor,"Confirm the 18–24 UTC exact rainfall amount and add Section 5 2RRRR after 555 (add 555 if absent).");
      if(anchor)issue.insertAfter=anchor;
    }
  }
  // Section 3 regional header indicators: only check explicitly confirmed
  // meanings. Bare 333 has no such indicators and must remain valid.
  if(/^333\d{2}$/.test(p.section3Header||"")){
    const i7=Number(p.section3Header[3]), i8=Number(p.section3Header[4]);
    decoded["Section 3 header"]=`${p.section3Header} (i7=${i7}; i8=${i8})`;
    // i8 counts actual reported individual-cloud 8NsChshs groups (not Nh,
    // individual oktas, or the Section 1 cloud group). Four is the local cap.
    if(i8<=RULES.maximumReportableCloudGroups){
      const reportable=p.sec3.filter(g=>/^8[0-9\/]{4}$/.test(g));
      decoded["Reported cloud groups"]=`${reportable.length} (i8=${i8})`;
      if(reportable.length!==i8)addIssue(issues,"warning","i8 reportable-cloud count mismatch",`${p.section3Header} specifies i8=${i8}, but Section 3 contains ${reportable.length} 8NsChshs reportable-cloud group${reportable.length===1?"":"s"}.`,`${p.section3Header} ${reportable.join(" ")}`.trim(),"Verify the cloud groups and the i8 indicator. Count cloud groups, not their Ns amounts.");
    }
    // The supplied station example explicitly confirms i7=1 for rainfall
    // occurrence in the preceding 24 hours. Do not infer meanings of other
    // i7 values without the relevant regional coding table.
    if(i7===1){
      const coded24=p.sec3.find(g=>/^7\d{4}$/.test(g));
      const codedRain=p.sec1.slice(2).find(g=>/^6\d{3}4$/.test(g));
      const exact=history.rain24;
      const recordedWet=Boolean(history.savedWet24 || (exact&&!exact.invalid&&(exact.trace||exact.tenths>0)));
      const codedWet=(coded24&&Number(coded24.slice(1))>0)||(codedRain&&Number(codedRain.slice(1,4))>0);
      const codedDry=(coded24&&coded24.slice(1)==="0000")||(codedRain&&codedRain.slice(1,4)==="000");
      decoded["24-hour rainfall indicator"]="i7=1: rainfall occurrence reported";
      if(codedDry&&!codedWet&&!recordedWet)addIssue(issues,"error","i7 rainfall occurrence conflicts with dry 24-hour report",`${p.section3Header} indicates rainfall occurred during the preceding 24 hours, but the available 24-hour rainfall group encodes zero.`,`${p.section3Header} ${coded24||codedRain}`,"Verify the 24-hour rain amount and the i7 indicator.");
      else if(!codedWet&&!recordedWet)addIssue(issues,"warning","i7 24-hour rainfall needs confirmation",`${p.section3Header} indicates rainfall during the preceding 24 hours, but no positive or trace 24-hour rainfall evidence was available to confirm this.`,p.section3Header,"Check the 24-hour rainfall total, 7R24R24R24R24/6RRR4 and station history. Missing data are not zero.");
    }
  }
  if(!issues.some(x=>x.severity==="error"||x.severity==="warning")) addIssue(issues,"ok","No coded errors detected",`The observation passed the checks currently implemented in ruleset ${RULES.version}.`);
  const priority=issue=>issue.title==='Low-cloud cover exceeds total cloud cover'?-1:issue.severity==='error'?0:issue.severity==='warning'?1:2;
  issues.sort((a,b)=>priority(a)-priority(b));
  return {issues,decoded,p};
}

// Only these public functions are exposed to the page.
window.SynopRuleset = Object.freeze({
  version: RULES.version,
  parseCode,
  validate,
  periodRainfallEvidence(code){return periodRainfallEvidenceFromParsed(parseCode(code));},
  rainfallEvidence(code){return rainfallEvidenceFromParsed(parseCode(code));}
});
