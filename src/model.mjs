export function parseCSV(text){
  const rows=[];let row=[],cell="",quoted=false,closed=false;
  text=text.replace(/^\uFEFF/,"");
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(quoted){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else cell+=c;continue;}
    if(c==='"'){if(cell||closed)throw new Error("Unexpected quote in CSV");quoted=true;}
    else if(c===","){row.push(cell);cell="";closed=false;}
    else if(c==="\n"||c==="\r"){if(c==="\r"&&text[i+1]==="\n")i++;row.push(cell);rows.push(row);row=[];cell="";closed=false;}
    else{if(closed)throw new Error("Unexpected text after quoted field");cell+=c;}
  }
  if(quoted)throw new Error("Unclosed quoted field");
  if(cell||row.length||closed){row.push(cell);rows.push(row);}
  const clean=rows.filter(r=>r.some(c=>c.trim()!==""));
  if(!clean.length)throw new Error("CSV is empty");
  const headers=clean.shift().map((h,i)=>h.trim()||"Column "+(i+1));
  if(new Set(headers).size!==headers.length)throw new Error("Column names must be unique");
  if(clean.some(r=>r.length!==headers.length))throw new Error("Rows must have the same number of columns");
  return {headers,rows:clean};
}
export function isNumeric(s){return typeof s==="string"&&s.trim()!==""&&Number.isFinite(Number(s));}
export function profile(headers,rows){
  return headers.map((name,i)=>{
    const vals=rows.map(r=>r[i]).filter(v=>v.trim()!=="");
    const numeric=vals.length>0&&vals.every(isNumeric);
    const counts=new Map();for(const v of vals)counts.set(v,(counts.get(v)||0)+1);
    const nums=numeric?vals.map(Number):[];
    return {name,index:i,type:numeric?"Number":"Text",unique:counts.size,missing:rows.length-vals.length,
      sum:numeric?nums.reduce((a,b)=>a+b,0):null,
      min:numeric&&nums.length?nums.reduce((a,b)=>Math.min(a,b),Infinity):null,
      max:numeric&&nums.length?nums.reduce((a,b)=>Math.max(a,b),-Infinity):null};
  });
}
export function aggregate(rows,category,metric){
  const groups=new Map();
  for(const row of rows){const key=row[category].trim()||"(blank)";const value=isNumeric(row[metric])?Number(row[metric]):0;groups.set(key,(groups.get(key)||0)+value);}
  return [...groups].map(([label,value])=>({label,value})).sort((a,b)=>b.value-a.value);
}
export function filterRows(rows,query="",category=-1,value=""){
  const q=query.trim().toLowerCase();
  return rows.filter(r=>(category<0||(r[category].trim()||"(blank)")===value)&&(!q||r.some(v=>v.toLowerCase().includes(q))));
}
export function stringifyCSV(headers,rows){
  const quote=v=>{let s=String(v);if(/^\s*[=+@-]/.test(s)&&!isNumeric(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
  return [headers,...rows].map(r=>r.map(quote).join(",")).join("\r\n");
}
