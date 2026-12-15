import json,sys,re,urllib.request
ids=sys.argv[1:]
sys.argv=['x','none']
exec(open('yt.py').read().split("cmd=sys.argv[1]")[0])
for vid in ids:
    r=api('captions?part=snippet&videoId='+vid)
    if 'error' in r: print(vid,'ERR',r);continue
    its=[c for c in r['items']]
    if not its: print(vid,'NOCAP');open(f'subs/{vid}.txt','w').write('');continue
    c=its[0]
    req=urllib.request.Request('https://www.googleapis.com/youtube/v3/captions/'+c['id']+'?tfmt=vtt',headers={'Authorization':'Bearer '+AT})
    try: t=urllib.request.urlopen(req).read().decode()
    except Exception as e: print(vid,'DLERR',e);continue
    lines=[l for l in t.split('\n') if l and '-->' not in l and not l.startswith(('WEBVTT','Kind','Language')) and not re.match(r'^\d+$',l)]
    txt=' '.join(dict.fromkeys(re.sub('<[^>]+>','',l).strip() for l in lines))
    open(f'subs/{vid}.txt','w').write(txt)
    print('==',vid,c['snippet']['language'],c['snippet']['trackKind'],'|',txt[:700])
