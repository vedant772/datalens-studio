export function sample(){
  const regions=["North","South","East","West"],products=["Analytics Pro","Starter","Enterprise","Team"];
  const rows=[];
  for(let i=0;i<96;i++){
    const month=String(1+Math.floor(i/8)).padStart(2,"0");
    const region=regions[(i*3+Math.floor(i/8))%4],product=products[(i+Math.floor(i/8)*2)%4];
    const revenue=850+((i*137+Math.floor(i/8)*97)%4200);
    rows.push(["2026-"+month+"-"+String(1+i%8).padStart(2,"0"),region,product,String(1+i%12),String(revenue)]);
  }
  return {headers:["Date","Region","Product","Units","Revenue"],rows};
}
