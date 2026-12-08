const {test}=require('node:test');const assert=require('node:assert/strict');
for (const modulePath of ['../plugins/pre-pr-qa-toolkit/skills/pre-pr-feature-audit/scripts/csv.cjs','../plugins/feature-walkthrough/skills/feature-walkthrough/scripts/csv.cjs']) {
const {parseCSV}=require(modulePath);
test('quoted exact cents is accepted; genuine rounding differs',()=>{
 const good=parseCSV('Name,Amount\r\n"Paper, ""A""",47.35\r\n');
 const bad=parseCSV('Name,Amount\n"Paper, ""A""",47\n');
 assert.deepEqual(good,[['Name','Amount'],['Paper, "A"','47.35']]);
 assert.equal(good[1][1],'47.35');assert.notEqual(bad[1][1],'47.35');
});
test('multiline, BOM, empty cells, trailing delimiter and final newline',()=>{
 assert.deepEqual(parseCSV('\uFEFFName,Amount\n"line 1\nline 2",0.05\n,\n'),[['Name','Amount'],['line 1\nline 2','0.05'],['','']]);
 assert.deepEqual(parseCSV('a,'),[['a','']]);assert.deepEqual(parseCSV(''),[]);
 assert.deepEqual(parseCSV('""'),[['']]);assert.deepEqual(parseCSV('001,0.00'),[['001','0.00']]);
});
test('reject malformed CSV rather than accepting a guessed value',()=>{
 for(const x of ['"unfinished','un"quoted','"done"junk','"done" "more"'])assert.throws(()=>parseCSV(x),/Malformed CSV/);
});

}
