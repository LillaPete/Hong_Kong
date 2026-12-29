"""Build ranked evidence tables and check agreement with the public checklist."""
import csv,json,re,os,collections
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
modes=['live','soft','proposed','combined','rarity','balancedLive','balanced']
D={m:json.loads(Path(m+'.json').read_text()) for m in modes}
live=D['live']
def save(name,header,rows):
 with open(name,'w',encoding='utf-8-sig',newline='') as out:
  f=csv.writer(out,lineterminator='\n')
  f.writerow(header)
  f.writerows(rows)
def metrics(x):
 return [x['n']]+[round(100*x[k]/x['n'],2) for k in ['first','three','five','display5','missing','tied']]+[round(x['rank']/x['n'],2)]
labels=['Trials','Top 1 %','Top 3 %','Top 5 %','Shown top 5 %','Excluded %','Tied %','Mean rank']
save('results.csv',['Model','Test']+labels,([m,k]+metrics(x) for m,d in D.items() for group in ['stats','advice'] for k,x in d.get(group,{}).items()))
save('photos.csv',['Target','Guide','Live first','Live rank','Live tie size','Live midrank']+modes[1:]+['Different or unrecorded settings (observed → profile)','Biggest rank gain when omitted','All observed settings'],
 ([x['target'],x['url'],x['winner'],x['display'],x['tie'],x['rank']]+[D[m]['photos'][i]['display'] for m in modes[1:]]+
 [' | '.join(r['label']+' '+r['observed']+' → '+r['expected'] for r in x['rows'] if r['level'] in ['different','unseen']),
  ' / '.join(v['name']+' '+str(-v['change']) for v in x['deltas'] if v['change']<0 and v['change']==min(t['change'] for t in x['deltas'])),
  ' | '.join(r['label']+' '+r['observed'] for r in x['rows'])] for i,x in enumerate(live['photos'])))
def errorrow(k,x):
 dif=[v for y in live['photos'] for v in y['deltas'] if v['name']==k]
 return [k]+metrics(x)+[len(dif),sum(v['change']<0 for v in dif),sum(v['change']>0 for v in dif),live['asked'].get(k,0)]
save('settings.csv',['Wrong setting']+labels+['Photos observed','Rank improved without setting','Rank worsened without setting','Suggested next count'],[errorrow(k,x) for k,x in sorted(live['loss'].items(),key=lambda z:z[1]['five']/z[1]['n'])])
# Cross-check the data actually loaded by the app, including all multi-colour slots.
field=json.loads(Path('../field.js').read_text().split('=',1)[1])
with open('../Hong-Kong-February-Field-Guide.csv',encoding='utf-8-sig') as file:
 rows=list(csv.DictReader(file))
keys=list(rows[0])
code=Path('../data.js').read_text()
opts=[s.split('|') for s in re.findall(r":'([^']+)'",code.split('const zones')[0])]
palette=dict(zip(re.search("const key='(.*?)'",code)[1],re.findall(r"(\w+):'#",code)))
assert len(opts)==12 and len(palette)==13 and len(rows)==len(field)==442
groups=[collections.defaultdict(list) for i in range(3)]
issues=collections.defaultdict(list)
for i,lo,hi,t,c,tip,check,url,photo,credit,source in field:
 r=rows[i]
 assert len(t)==12 and len(c.split())==11 and lo<=hi and r['guide_url']==url
 expected=[o[int(v,16)] if v!='-' else '' for v,o in zip(t,opts)]+['/'.join(palette[ch] for ch in v if ch!='-') for v in c.split()]
 for k,v in zip(keys[33:],expected):
  if r[k]!=v:issues[i].append(k)
 for k,v in [('length_min_cm',lo),('length_max_cm',hi)]:
  if float(r[k])!=v:issues[i].append(k)
 for k,v in [('field_marks',tip),('comparison',check),('thumbnail_url',photo)]:
  if r[k]!=v:issues[i].append(k)
 for g,v in zip(groups,[t,c,(t,c)]):g[v].append(i)
dups=[{i:group for group in g.values() for i in group} for g in groups]
def audit(i,r):
 name=r['hong_kong_english_name']
 return [name,r['guide_url'],r['length_basis'],r['bill_relative_to_head'],r['mark'] or 'Unrecorded',', '.join(issues.get(i,[])),len(dups[0][i]),len(dups[1][i]),' / '.join(rows[j]['hong_kong_english_name'] for j in dups[2][i] if j!=i)]+metrics(live['perBird'][name])
save('profiles.csv',['Species','Guide','Length source','Bill vs head','Mark','CSV discrepancies','Same 12 traits incl self','Same 11 patches incl self','Identical except length']+labels,[audit(i,r) for i,r in enumerate(rows)])
print('CSV discrepancies',len(issues),list(issues.items())[:4])
print('Duplicate counts',[sum(len(v)>1 for v in g.values()) for g in dups])
lines=[]
def table(headers,records):
 lines.append('| '+' | '.join(headers)+' |')
 lines.append('| '+' | '.join(['---']*len(headers))+' |')
 for record in records:lines.append('| '+' | '.join(map(str,record))+' |')
 lines.append('')
def pct(x,key='five'):return f"{100*x[key]/x['n']:.1f}%"
lines.append('''# Bird Identifier test results

The live model is the baseline. The other six versions run only in the test harness. [Methods and rerun instructions](README.md).

## Photo observations without a size estimate

These are the guide’s own photos with names hidden. Each of the 50 observations was recorded once before running the models. Positions in the displayed list include the alphabetical tie-break. The percentages below split ties equally.
''')
table(['Model','Shown in first five','Top 1','Top 3','Top 5','Mean rank'],([m,str(x['display5'])+' / 50',pct(x,'first'),pct(x,'three'),pct(x),round(x['rank']/x['n'],1)] for m in modes for x in [D[m]['stats']['Photos']]))
lines.append('## Current scoring across 442 species\n')
table(['Scenario','Trials','Top 1','Top 3','Top 5','Mean rank'],([k,x['n'],pct(x,'first'),pct(x,'three'),pct(x),round(x['rank']/x['n'],2)] for k,x in live['stats'].items()))
lines.append('## Top-five rate by scoring rule\n')
table(['Test']+modes,([k]+[pct(D[m]['stats'][k]) for m in modes] for k in live['stats']))
lines.append('## Which observation to ask for next\n')
table(['Scenario','Trials','Top 1','Top 3','Top 5'],([k,x['n'],pct(x,'first'),pct(x,'three'),pct(x)] for k,x in live['advice'].items()))
lines.append('## Settings most sensitive to an error\n\nEach trial has seven correct clues and one incorrect clue. The error type and sample size vary between settings.\n')
table(['Incorrect clue','Trials','Top 1','Top 3','Top 5'],([k,x['n'],pct(x,'first'),pct(x,'three'),pct(x)] for k,x in sorted(live['loss'].items(),key=lambda z:z[1]['five']/z[1]['n'])))
lines.append('## Frequent wrong first choices\n\nThirty trials per bird across the three, five and eight clue tests and both error tests. A tie for first splits the count. Ties including the correct bird are excluded.\n')
table(['Target → suggested bird','Weighted count'],([k,round(x,2)] for k,x in live['pairs']))
lines.append('## Data checks\n')
lines.append(f"Compared {len(rows)} CSV records against the app. Found {len(issues)} records with discrepancies. {sum(not r['mark'] for r in rows)} lack a structured mark and {sum(r['length_basis']=='Field estimate' for r in rows)} use estimated lengths.\n")
table(['Shared settings','Birds with at least one duplicate'],([k,sum(len(v)>1 for v in g.values())] for k,g in zip(['12 traits','11 colour patches','Both, ignoring size'],dups)))
lines.append('## Individual photo tests\n\nNames link to the source accounts. Ranks are actual card positions. [View settings and discrepancies](photos.csv).\n')
table(['Target','First suggestion','Live rank','Balanced rank','Rarity rank'],([f"[{x['target']}]({x['url']})",x['winner'],x['display'],D['balanced']['photos'][i]['display'],D['rarity']['photos'][i]['display']] for i,x in enumerate(live['photos'])))
Path('results.md').write_text('\n'.join(lines)+'\n')
