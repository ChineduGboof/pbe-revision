"""Rebuild data/questions.json from data/questions.original.json + data/corrections.json, then verify."""
import json,sys,os
here=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data')
orig=json.load(open(os.path.join(here,'questions.original.json')))
corr=json.load(open(os.path.join(here,'corrections.json')))
byid={}
for c in corr: byid.setdefault(c['id'],[]).append(c)
out=json.loads(json.dumps(orig)); n=0
for q in out['questions']:
    for c in byid.get(q['id'],[]):
        f=c['field']; assert q[f].count(c['original'])==1,(q['id'],'original text not found once')
        q[f]=q[f].replace(c['original'],c['corrected']); n+=1
assert n==len(corr)
out['meta']['note']='Question and answer wording is the English text as on the slides. Obvious typing errors listed in data/corrections.json were corrected; the untouched extraction is in data/questions.original.json.'
json.dump(out,open(os.path.join(here,'questions.json'),'w'),ensure_ascii=False,indent=1)
print('applied',n)
