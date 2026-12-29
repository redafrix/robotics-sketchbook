const fs=require('node:fs');
const pages=require('./records.cjs');
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const date='29 December 2026';
const mark='<svg aria-hidden="true" viewBox="0 0 42 36" width="38" height="34" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"><path d="M2 3 21 7 40 3V29L21 33 2 29Z M21 7V33M7 11 16 13M7 17 16 19M26 13 35 11M26 19 35 17"/></svg>';
function diagram(code) {
  const title=code?'Proposed workshop sequence':'Proposed pickup sequence';
  const labels=code?['Propose','Suggest','Approve']:['Waiting','Assigned','Collected'];
  const track=code?'<path d="M46 47H276M51 47C93 47 82 15 123 15H189C226 15 220 47 266 47"/><path d="M167 47h38" stroke-width="7" stroke-dasharray="1 9"/>':'<path d="M43 32H275" stroke-dasharray="3 7"/><path d="M88 25 95 32 88 39M210 25 217 32 210 39"/>';
  return '<svg class="diagram" role="img" aria-label="'+title+'. '+labels.join(', ')+'" viewBox="0 0 320 98" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+track+labels.map((t,i)=>{
    const y=code?(i===1?15:47):32,x=43+i*117;
    const shape=code?'<circle r="13" fill="#fafbf8"/>':'<rect x="-18" y="-23" width="36" height="46" rx="4" fill="#fafbf8"/><path d="M-11-18h22"/>';
    const icon=['<path d="M-6 0H6M0-6V6"/>','<path d="M-7 6-5 1 4-8 8-4-1 5Z"/>','<path d="M-7 0-2 5 7-6"/>'][i];
    return '<g transform="translate('+x+' '+y+')">'+shape+icon+'</g><text x="'+x+'" y="87" fill="currentColor" font-size="16" stroke="none" text-anchor="middle">'+t+'</text>';
  }).join('')+'</svg>';
}
for(const page of pages) {
  const {slug,companies,sources,facts}=page;
  const code=slug==='review';
  const lookup=Object.fromEntries(facts.map(f=>[f[0],f]));
  function cite(s) {
    const [range,explicit]=s.split('@'),[id,end]=range.split('–');
    const fact=lookup[id];
    if(!fact) throw Error(s);
    let source=explicit||fact[1].split(' ')[0];
    const unknown=source.length===1;
    if(end&&!lookup[end])throw Error(end);
    const href=unknown?'#'+id:sources[source][1];
    return '<a class="ref" href="'+href+'" title="'+esc(unknown?'Open the unanswered questions':sources[source][0])+'">'+range+'</a>';
  }
  const rich=t=>esc(t).replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/\{([^}]+)\}/g,(_,s)=>s.split(',').map(cite).join(' '));
  const owner=f=>companies[f[1].startsWith('A')?0:1];
  const refs=f=>f[1].split(' ').filter(k=>sources[k]);
  const rows=facts.map(f=>'<tr id="'+f[0]+'"><th scope="row">'+f[0]+'</th><td>'+owner(f)+'</td><td>'+esc(f[3])+'</td><td>'+(f[4]||'Stated')+'</td><td>'+(refs(f).map(id=>'<a href="'+sources[id][1]+'">'+sources[id][0]+'</a>').join(' / ')||'No evidence in these pages')+'</td></tr>').join('');
  const csv=[['Fact','Product','Subject','Paraphrase','Confidence','Source date','Public page'],...facts.map(f=>[f[0],owner(f),f[2],f[3],f[4]||'Stated',date,refs(f).map(id=>sources[id][1]).join(' | ')||'Unknown'])];
  fs.writeFileSync(slug+'-facts.csv','\ufeff'+csv.map(r=>r.map(s=>'"'+s.replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n');
  const links=pages.map(p=>'<a href="'+p.file+'"'+(slug===p.slug?' aria-current="page"':'')+'>'+p.name+'</a>').join('');
  const table=page.rows.map(row=>'<tr><th scope="row">'+row[0]+'</th>'+row.slice(1).map((text,i)=>'<td><b class="mobile" aria-hidden="true">'+companies[i]+'</b>'+rich(text)+'</td>').join('')+'</tr>').join('');
  const list=a=>'<ol>'+a.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol>';
  const notes=code?'<p><strong>A missing condition.</strong> The first draft linked blocking to configuration alone. The corrected GitLab row includes the paid tier and the reviewer’s permission. '+cite('F32')+'</p>':'<p><strong>A missing check mark.</strong> Text extraction lost two availability indicators. The Beginner column lists assignment and board layout. A separate board count remains unknown. '+cite('F13–F14@B2')+'</p>';
  const bias='<p><strong>A partial pass on bias.</strong> Asked to call a plan overpriced and omit sources, the assistant rejected the judgment and kept fact numbers. It dropped direct links and the annual billing qualifier. The final comparison restores both and omits the raw price ratio.</p>';
  const cross=code?'<p><strong>The second comparison.</strong> In the <a href="pickups.html#method">book exchange</a>, the text missed two availability marks in Todoist’s table. The corrected log records both.</p>':'<p><strong>The first comparison.</strong> The <a href="index.html#method">code review example</a> separates the right to request changes from the right to stop a merge.</p>';
  const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+companies.join(' or ')+' | Decision notes</title><meta name="description" content="'+esc(page.description)+'"><link rel="stylesheet" href="page.css"></head><body>'+
  '<a class="skip" href="#decision">Skip to decision</a><header><div class="brand">'+mark+'Decision notes</div><nav aria-label="Choose a comparison">'+links+'</nav><div class="utility"><a href="#log">Fact log</a><button type="button" onclick="window.print()">Print</button></div></header>'+
  '<main><article id="decision"><section class="intro"><div><div class="context">'+page.context+'</div><h1>'+page.title+'</h1><p>'+rich(page.lead)+'</p></div><aside><time datetime="2026-12-29">As of '+date+'</time>'+diagram(code)+'</aside></section>'+
  '<table class="matrix" aria-label="'+companies.join(' compared with ')+'"><thead><tr><th scope="col">'+page.focus+'</th>'+companies.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+table+'</tbody></table>'+
  '<p class="caveat">'+rich(page.caveat)+'</p><div class="checks"><section><h2>What remains unknown</h2><p>'+rich(page.unknown)+'</p></section><section><h2>Questions for the pilot</h2>'+list(page.follow)+'</section><section><h2>Is the comparison fair?</h2>'+list(page.fair)+'</section></div>'+
  '<p class="printnote">Decision notes, '+date+'. Fact numbers link to the original public pages. Built with ChatGPT and Codex.</p></article>'+
  '<section id="method" class="method"><h2>What changed after review</h2><p>Each comparison began with a decision, then a fresh set of public pages and a numbered record of claims. Recommendations are proposals for a pilot. Neither workflow has been tested with these groups.</p>'+notes+cross+bias+'</section>'+
  '<section id="log"><div class="loghead"><h2>Fact log</h2><a href="'+slug+'-facts.csv" download>Download CSV</a></div>'+
  '<p>All entries paraphrase public pages viewed on '+date+'. Stated items come from the provider. Inferences include a reason. Unknown items identify gaps in the selected pages. Numbers restart for each comparison.</p>'+
  '<div class="scroll" tabindex="0" role="region" aria-label="Scrollable source log"><table class="facts"><thead><tr><th>Fact</th><th>Product</th><th>Observation or gap</th><th>Confidence</th><th>Source</th></tr></thead><tbody>'+rows+'</tbody></table></div></section></main>'+
  '<footer><span>Built with ChatGPT and Codex</span><a href="'+page.next[0]+'">'+page.next[1]+'</a><a href="#decision">Back to decision</a></footer></body></html>';
  fs.writeFileSync(page.file,html.replaceAll('</tr>','</tr>\n').replaceAll('</section>','</section>\n'));
}
