import base64
from pathlib import Path
root=Path(__file__).parent / "src"
def read(n):return (root/n).read_text("utf-8-sig")
def audio(name):return base64.b64encode((root/(name+".wav")).read_bytes()).decode()
lib='/*'+read('three.license')+'*/\n!'+read('three.min.js').split('\n',1)[1]
game=read('index.html').replace('/*THREE*/',lib).replace('/*GAME*/',read('game.js')).replace('@pop',audio("pop")).replace('@duck',audio("duck"))
(root.parent/'index.html').write_text(game,encoding='utf8')
