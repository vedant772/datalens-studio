import test from "node:test";
import assert from "node:assert/strict";
import {parseCSV,profile,aggregate,filterRows,stringifyCSV} from "../src/model.mjs";
import {sample} from "../src/sample.mjs";
test("quoted fields and multiline values parse",()=>{
  assert.deepEqual(parseCSV('Name,Note\r\n"A, B","hello ""world""\nnext"').rows,[["A, B",'hello "world"\nnext']]);
});
test("invalid CSV is rejected",()=>{
  assert.throws(()=>parseCSV("A,A\n1,2"));assert.throws(()=>parseCSV('A\n"bad'));assert.throws(()=>parseCSV("A,B\n1"));
});
test("profiles numeric values and missing cells",()=>{
  const p=profile(["Name","Value"],[["A","2"],["B",""],["A","4"]]);
  assert.equal(p[0].unique,2);assert.equal(p[1].sum,6);assert.equal(p[1].missing,1);assert.equal(p[1].type,"Number");
});
test("aggregation and combined filters",()=>{
  const rows=[["A","10"],["B","3"],["A","4"]];
  assert.deepEqual(aggregate(rows,0,1),[{label:"A",value:14},{label:"B",value:3}]);
  assert.equal(filterRows(rows,"4",0,"A").length,1);
});
test("CSV round trip preserves sample",()=>{
  const s=sample();assert.deepEqual(parseCSV(stringifyCSV(s.headers,s.rows)),s);
});
