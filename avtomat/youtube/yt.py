# YouTube komment yordamchisi. Kalitlar ~/.premiumsolar/yt_client_id, yt_client_secret, yt_refresh_token fayllarida
# (ularni Sheet Avtomat!B14,B15,B16 dan yozing). Ishlatish: python3 yt.py list 30 | reply <threadId> "matn" | video <id>
import json,urllib.request,urllib.parse,sys,os
H=os.path.expanduser('~/.premiumsolar/')
def tok():
    d=urllib.parse.urlencode(dict(refresh_token=open(H+'yt_refresh_token').read().strip(),client_id=open(H+'yt_client_id').read().strip(),client_secret=open(H+'yt_client_secret').read().strip(),grant_type='refresh_token')).encode()
    return json.load(urllib.request.urlopen('https://oauth2.googleapis.com/token',d))['access_token']
AT=tok()
def api(path,body=None,method=None):
    req=urllib.request.Request('https://www.googleapis.com/youtube/v3/'+path,data=json.dumps(body).encode() if body else None,headers={'Authorization':'Bearer '+AT,'Content-Type':'application/json'},method=method)
    try:
        r=urllib.request.urlopen(req).read(); return json.loads(r) if r else {}
    except urllib.error.HTTPError as e: return {'error':e.code,'body':e.read().decode()[:500]}
CH='UCFkUBv_oYd77r3haywTEkug'
cmd=sys.argv[1]
if cmd=='list':
    r=api('commentThreads?part=snippet,replies&allThreadsRelatedToChannelId=%s&maxResults=%s&order=time&textFormat=plainText'%(CH,sys.argv[2] if len(sys.argv)>2 else 30))
    if 'error' in r: print(r); sys.exit()
    for t in r['items']:
        s=t['snippet']['topLevelComment']['snippet']
        reps=t.get('replies',{}).get('comments',[])
        own=any(x['snippet'].get('authorChannelId',{}).get('value')==CH for x in reps)
        print(json.dumps(dict(id=t['id'],video=s.get('videoId'),at=s['publishedAt'][:16],who=s['authorDisplayName'],text=s['textDisplay'][:300],replies=t['snippet']['totalReplyCount'],we_replied=own,rep=[(x['snippet']['authorDisplayName'],x['snippet']['textDisplay'][:150]) for x in reps]),ensure_ascii=False))
elif cmd=='reply':  # reply <parentId> <text>
    print(api('comments?part=snippet',{'snippet':{'parentId':sys.argv[2],'textOriginal':sys.argv[3]}}).get('id'))
elif cmd=='video':
    print(json.dumps(api('videos?part=snippet&id='+sys.argv[2])['items'][0]['snippet']['title'],ensure_ascii=False))
