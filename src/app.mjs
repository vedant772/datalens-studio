import {parseCSV,profile,aggregate,filterRows,stringifyCSV} from "./model.mjs";
import {sample} from "./sample.mjs";
const $=id=>document.getElementById(id);
let dataset=sample(),schema=[],filename="Sales sample",page=0,view="overview";
const size=12,fmt=n=>new Intl.NumberFormat("en",{maximumFractionDigits:2}).format(n);
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;}
function option(select,label,value){select.add(new Option(label,value));}
function changeView(v){view=v;for(const name of ["overview","data","profile"])$(name).hidden=name!==v;
  document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("active",b.dataset.view===v));
  $("crumb").textContent="Workspace / "+({overview:"Overview",data:"Data explorer",profile:"Column profile"}[v]);
  if(v==="data")drawTable();if(v==="profile")drawProfile();
}
document.querySelectorAll(".nav").forEach(b=>b.onclick=()=>changeView(b.dataset.view));
function init(){
  schema=profile(dataset.headers,dataset.rows);page=0;
  $("filename").textContent=filename;$("dimensions").textContent=fmt(dataset.rows.length)+" rows · "+schema.length+" columns";
  for(const id of ["group","metric","filter"])$(id).replaceChildren();
  const texts=schema.filter(c=>c.type==="Text"),nums=schema.filter(c=>c.type==="Number");
  for(const c of texts)option($("group"),c.name,c.index);
  for(const c of nums)option($("metric"),c.name,c.index);
  if(texts.some(c=>c.name==="Region"))$("group").value=texts.find(c=>c.name==="Region").index;
  if(nums.some(c=>c.name==="Revenue"))$("metric").value=nums.find(c=>c.name==="Revenue").index;
  $("group").disabled=!texts.length;$("metric").disabled=!nums.length;
  option($("filter"),"All records","");for(const c of texts)option($("filter"),c.name,c.index);
  $("search").value="";$("filter").value="";
  drawMetrics();drawChart();drawTable();drawProfile();changeView(view);
}
function drawMetrics(){
  const nums=schema.filter(c=>c.type==="Number"),missing=schema.reduce((s,c)=>s+c.missing,0);
  const preferred=nums.find(c=>c.name==="Revenue")||nums[0];
  const entries=[["▤","Records",fmt(dataset.rows.length),"Rows in dataset"],["◫","Columns",schema.length,"Detected fields"],
    ["∑",preferred?"Total "+preferred.name:"Numeric fields",preferred?fmt(preferred.sum):0,"Numeric aggregation"],
    ["✓","Completeness",dataset.rows.length&&schema.length?fmt(100*(1-missing/(dataset.rows.length*schema.length)))+"%":"—","Non-empty cells"]];
  $("metrics").replaceChildren();for(const [icon,label,value,note] of entries){
    const c=el("article","metric");c.append(el("span","metric-icon",icon),el("small","muted",label),el("strong","",value),el("small","muted",note));$("metrics").append(c);
  }
}
function drawChart(){
  const root=$("chart");root.replaceChildren();
  if($("group").disabled||$("metric").disabled){root.append(el("p","muted","A text column and a numeric column are needed for this chart."));return;}
  const items=aggregate(dataset.rows,Number($("group").value),Number($("metric").value)).slice(0,12);
  const max=Math.max(1,...items.map(i=>Math.abs(i.value)));
  for(const item of items){
    const row=el("div","chart-row"),track=el("div","track"),bar=el("div","bar");
    bar.style.width=(Math.abs(item.value)/max*100)+"%";if(item.value<0)bar.classList.add("negative");
    track.append(bar);row.append(el("span","category",item.label),track,el("b","",fmt(item.value)));root.append(row);
  }
  if(aggregate(dataset.rows,Number($("group").value),Number($("metric").value)).length>12)root.append(el("small","muted","Showing top 12 categories by total."));
}
function filtered(){
  const f=$("filter").value;
  return filterRows(dataset.rows,$("search").value,f===""?-1:Number(f),$("filterValue").value);
}
function refreshValues(){
  const select=$("filterValue");select.replaceChildren();
  const f=$("filter").value;select.hidden=f==="";if(f!==""){
    for(const v of [...new Set(dataset.rows.map(r=>r[Number(f)].trim()||"(blank)"))].sort())option(select,v,v);
  }
}
function drawTable(){
  const rows=filtered(),pages=Math.max(1,Math.ceil(rows.length/size));page=Math.min(page,pages-1);
  const tr=el("tr");for(const h of dataset.headers)tr.append(el("th","",h));$("thead").replaceChildren(tr);$("tbody").replaceChildren();
  for(const r of rows.slice(page*size,(page+1)*size)){const t=el("tr");for(const v of r)t.append(el("td","",v));$("tbody").append(t);}
  $("count").textContent=fmt(rows.length)+" records · Page "+(page+1)+" of "+pages;
  $("prev").disabled=page===0;$("next").disabled=page>=pages-1;
}
function drawProfile(){
  $("profiles").replaceChildren();
  for(const c of schema){const row=el("article","profile-row");row.append(el("b","",c.name),el("span","pill",c.type),el("span","muted",c.unique+" unique"),el("span","muted",c.missing+" missing"));
    if(c.type==="Number")row.append(el("small","muted","Range "+fmt(c.min)+" – "+fmt(c.max)));$("profiles").append(row);}
}
$("group").onchange=drawChart;$("metric").onchange=drawChart;
$("filter").onchange=()=>{refreshValues();page=0;drawTable();};
$("filterValue").onchange=()=>{page=0;drawTable();};
$("search").oninput=()=>{page=0;drawTable();};
$("prev").onclick=()=>{page--;drawTable();};$("next").onclick=()=>{page++;drawTable();};
$("export").onclick=()=>{
  const blob=new Blob([stringifyCSV(dataset.headers,filtered())],{type:"text/csv;charset=utf-8"});
  const url=URL.createObjectURL(blob),a=el("a");a.href=url;a.download="datalens-export.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$("file").onchange=async()=>{
  const file=$("file").files[0];if(!file)return;
  try{
    if(file.size>10*1024*1024)throw new Error("File exceeds 10 MB.");
    const parsed=parseCSV(await file.text());if(!parsed.rows.length)throw new Error("CSV needs at least one data row.");
    if(parsed.rows.length>50000||parsed.headers.length>100)throw new Error("Limit is 50,000 rows and 100 columns.");
    dataset=parsed;filename=file.name;$("message").textContent="Imported "+file.name;init();refreshValues();
  }catch(e){$("message").textContent="Import failed: "+e.message;}
  $("file").value="";
};
$("reset").onclick=()=>{dataset=sample();filename="Sales sample";$("message").textContent="Sample loaded.";init();refreshValues();};
init();refreshValues();
