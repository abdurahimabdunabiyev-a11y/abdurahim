import shutil, sys
from gradio_client import Client
from concurrent.futures import ThreadPoolExecutor
NEG=", no text, no letters, no signs, no logos, no watermark, photorealistic, shot on Sony A7R V, natural color grading, high dynamic range, ultra sharp, luxury travel magazine editorial"
P={
"s1":"cinematic night photograph of a futuristic Chinese megacity skyline across a wide river, glowing skyscrapers reflected in calm water, deep blue hour sky with warm city lights",
"s2":"view from an airplane window seat above golden sunrise clouds, wing visible, warm soft light, first class travel mood",
"s3":"wide interior of an ultra modern clean solar panel manufacturing factory, long automated production line with robotic arms assembling dark blue photovoltaic modules, bright white lighting, workers in white uniforms far away",
"s4":"luxurious five star hotel room at night with floor to ceiling window overlooking glowing city skyline, king size bed with white linen, warm ambient lamps",
"s5":"top down view of a round Chinese banquet table with a glass lazy susan full of many colorful Chinese dishes, peking duck, dumplings, tea cups, warm restaurant lighting",
"s6":"breathtaking misty karst mountains and a calm river in southern China at sunrise, bamboo raft, golden light, epic landscape",
}
c=Client("https://black-forest-labs-flux-1-schnell.hf.space")
def g(k):
    for s in (11,23,41):
        try:
            r=c.predict(prompt=P[k]+NEG,seed=s,randomize_seed=False,width=1088,height=1360,num_inference_steps=4,api_name="/infer")
            shutil.copy(r[0],f"kar/{k}.webp"); return k+" ok"
        except Exception as e: err=str(e)[:120]
    return k+" ERR "+err
for k in sys.argv[1:]: print(g(k),flush=True)
