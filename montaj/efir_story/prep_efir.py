import json
A=[w for s in json.load(open('umid/IMG_7445.json')) for w in s['w'] if w[0]<22.7]
B=[w for s in json.load(open('umid/IMG_7446.json')) for w in s['w'] if w[0]>=5.0]
OFF_B=22.9-5.07  # b.mov starts at orig 4.9+0.17=5.07
SH=0.12
clean={0:"Hurmatli",1:"Premium",2:"Solar",3:"mijozlari!",4:"Xudo xohlasa,",6:"ertaga,",7:"ya’ni",8:"25-dekabr",10:"soat 18:00",12:"gacha",13:"bo‘lgan",14:"vaqt",15:"ichida",
 17:"bizga",18:"murojaat",19:"qilib,",20:"bitta",22:"bo‘lsa ham",23:"quyosh paneli",24:"sotib olsangiz,",25:"sizning",26:"ismingiz",27:"va",28:"telefon",29:"raqamingiz",30:"bilan",31:"yozilib,",
 33:"mana shu",34:"barabanning",35:"ichiga",36:"solinadi.",37:"Va",38:"o‘sha",39:"kunning",40:"o‘zidayoq,",41:"soat",42:"20:00",44:"da",45:"Instagramdagi",46:"jonli",47:"efirda",48:"biz",49:"g‘oliblarni",50:"aniqlaymiz."}
cleanB=["Sizning","telefon","raqamingiz","chiqadigan","bo‘lsa,","yanvar","oyining","boshida","Xitoyga","biz bilan","birga","ketsangiz","bo‘ladi."]
wa={i:round(A[i][0]+SH,2) for i in clean}
wb=[round(w[0]+OFF_B+SH,2) for w in B]
assert len(wb)==len(cleanB),(len(wb),[w[2] for w in B])
def wd(ids): return [{"t":clean[i],"at":wa[i]} for i in ids]
def wdb(ids): return [{"t":cleanB[i],"at":wb[i]} for i in ids]
caps=[
 {"l1":wd([6,7]),"l2":wd([4])},
 {"l1":wd([8,10,12]),"l2":wd([13,14,15])},
 {"l1":wd([20,22]),"l2":wd([17,18,19,23,24])},
 {"l1":wd([26,27,29]),"l2":wd([25,28,30,31])},
 {"l1":wd([33,34]),"l2":wd([35,36])},
 {"l1":wd([38,39,40]),"l2":wd([37,41,42,44])},
 {"l1":wd([46,47]),"l2":wd([45,48,49,50])},
 {"l1":wdb([2,3,4]),"l2":wdb([0,1])},
 {"l1":wdb([8,9,10]),"l2":wdb([5,6,7,11,12])},
]
for c in caps:
    ts=[w["at"] for w in c["l1"]+c["l2"]]; c["start"]=min(ts)-0.05
for i,c in enumerate(caps): c["end"]=caps[i+1]["start"] if i+1<len(caps) else 29.3
# l1/l2 'at' relative to start
for c in caps:
    for w in c["l1"]+c["l2"]: w["at"]=round(w["at"]-c["start"],2)
# zoom keyframes: alternate in/out at phrase starts
cuts=[0]+[round(c["start"],2) for c in caps]
d={"total":29.3,"caps":caps,"zcuts":cuts,
   "cut":[{"src":"speaker.mp4","trim":14.6,"start":22.4,"end":23.85,"show":True},
          {"src":"sh.mp4","trim":1.0,"start":wb[5]-0.1,"end":wb[8]-0.05},
          {"src":"pl.mp4","trim":2.5,"start":wb[8]-0.05,"end":29.3}],
   "hook":{"small":"HURMATLI MIJOZLAR","big":"ERTAGA — JONLI EFIR","end":round(wa[6]-0.05,2)},
   "label":{"t":"20:00 — JONLI EFIR","start":wa[42]-0.1,"end":caps[7]["start"]},
   "badge":wb[11]}
json.dump(d,open('efir/src/data.json','w'),ensure_ascii=False,indent=1)
print(cuts, d["cut"], d["hook"], d["label"])
