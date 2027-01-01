# Pakai: python scripts/maskot-hoodie.py <3d-toy-01-coding.png dari MaskotPortofolioIT> <folder hasil>. Warna hoodie: MINT dan GELAP.
# Mengganti kemeja flannel pada render 3D dengan hoodie, lalu memecah gambar jadi lapisan kepala dan badan.
import sys, numpy as np, scipy.sparse as sp
from scipy.sparse.linalg import spsolve
from scipy.ndimage import gaussian_filter as G, binary_opening, label, distance_transform_edt as edt
from PIL import Image, ImageDraw, ImageFilter
SRC, OUT = sys.argv[1:3]; N = 1024
A = np.asarray(Image.open(SRC).convert('RGBA')).astype(float)/255; Y, X = np.mgrid[:N,:N].astype(float)

def kurva(P, tutup=True, n=14):
    P = np.array(P, float); m = len(P); t = np.linspace(0,1,n,endpoint=False)[:,None]; o=[]
    for i in range(m if tutup else m-1):
        a,b,c,d = [P[(i+k)%m] if tutup else P[min(max(i+k,0),m-1)] for k in (-1,0,1,2)]
        o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t**2+(3*b-a-3*c+d)*t**3))
    return np.vstack(o+([] if tutup else [P[-1:]]))
def isi(P, halus=True):
    q = kurva(P) if halus else np.array(P,float); im = Image.new('L',(N*4,N*4)); ImageDraw.Draw(im).polygon([tuple(v*4) for v in q],fill=255)
    return np.asarray(im.resize((N,N),Image.BOX)).astype(float)/255
def garis(P, w):
    q = kurva(P,False); im = Image.new('L',(N*4,N*4)); d = ImageDraw.Draw(im); d.line([tuple(v*4) for v in q],fill=255,width=int(w*4),joint='curve')
    for v in (q[0],q[-1]): d.ellipse([*(v*4-w*2),*(v*4+w*2)],fill=255)
    return np.asarray(im.resize((N,N),Image.BOX)).astype(float)/255
def jarak(P):  # jarak ke garis, untuk lipatan
    return G(edt(garis(P,1.5)<.3),1.5)
def kembung(m):  # dihitung setengah ukuran supaya cepat
    M = np.asarray(Image.fromarray((m*255).astype('uint8')).resize((N//2,N//2),Image.BOX))>127; idx = -np.ones(M.shape,int); idx[M] = np.arange(M.sum()); ys,xs = np.nonzero(M); n = len(ys); r=[];c=[]
    for dy,dx in ((0,1),(1,0),(0,-1),(-1,0)):
        j = idx[ys+dy,xs+dx]; k = j>=0; r.append(np.nonzero(k)[0]); c.append(j[k])
    r=np.concatenate(r);c=np.concatenate(c); L = sp.csc_matrix((-np.ones(len(r)),(r,c)),(n,n))+4*sp.eye(n,format='csc')
    h = np.zeros(M.shape); h[M] = np.sqrt(np.maximum(spsolve(L,np.ones(n)),0)*2); return np.asarray(Image.fromarray(h.astype('float32')).resize((N,N),Image.BICUBIC)).astype(float)*2

MINT = np.array([.47,.93,.75]); GELAP = np.array([.05,.30,.36]); rng = np.random.default_rng(3)
rajut = G(rng.normal(size=(N,N)),.6); rajut /= rajut.std()
def sorot(h, warna=MINT, gelap=GELAP, datar=.62, lipat=0):
    h = G(h,2.2)*datar + lipat; gy,gx = np.gradient(h); n = np.dstack([-gx,-gy,np.ones_like(h)]); n /= np.linalg.norm(n,axis=2,keepdims=True)
    l = np.array([-.42,-.62,.66]); l/=np.linalg.norm(l); d = np.clip(n@l*.80+.22,0,1)
    k = np.clip(d+rajut*.008,0,1)[...,None]; c = gelap*(1-k)**1.15+warna*k
    s = np.clip(n@(np.array([-.3,-.5,.81])),0,1)**14; c = c+s[...,None]*.07
    return c+(np.clip(1-n[...,2],0.0,1.4)**3*.12)[...,None]*np.array([.5,.45,1.])   # pantulan ungu dari latar

C = np.zeros((N,N,3)); a = np.zeros((N,N))
def tumpuk(m, warna, bayang=.45, geser=(9,-2), sebar=9):
    global C,a
    b = np.roll(G(m,sebar),geser,(0,1))*bayang*(1-m) if bayang else 0
    C = C*(1-np.asarray(b)[...,None]*np.array([1,.8,.72])) if bayang else C
    C = C*(1-m[...,None])+warna*m[...,None]; a = a+m-a*m
def lipatan(*L): return sum(k*np.exp(-(jarak(P)/w)**2) for P,k,w in L)

badan = isi([(330,474),(285,500),(245,524),(262,600),(280,700),(285,800),(300,850),(440,860),(580,850),(612,760),(618,640),(606,560),(590,524),(552,496),(515,474),(430,470)])
tumpuk(badan, sorot(kembung(badan),lipat=lipatan(([(300,640),(345,668),(400,676)],4.0,15.9),([(296,690),(350,722),(410,726)],4.8,17.4),([(590,590),(560,625),(540,640)],4.0,14.5),([(590,640),(555,690),(530,705)],4.0,17.4),([(390,690),(440,735),(500,742)],3.2,20.3))),0)
kanan = isi([(560,500),(592,524),(614,566),(634,610),(655,652),(668,710),(612,712),(594,650),(585,600),(570,550)])
tumpuk(kanan, sorot(kembung(kanan),lipat=lipatan(([(640,600),(615,625),(600,628)],2.4,10.2),([(652,640),(625,655),(605,650)],2.4,10.2))),.4,(4,-7))
atas = isi([(292,499),(252,513),(222,536),(205,568),(194,612),(184,662),(175,712),(173,760),(220,790),(285,760),(296,700),(299,650),(295,604),(284,560),(276,522)])
tumpuk(atas, sorot(kembung(atas),lipat=lipatan(([(196,690),(232,672),(262,676)],4.0,14.5),([(292,650),(262,640),(238,646)],3.2,13.0),([(205,590),(240,606),(270,602)],2.4,15.9))),.5,(5,9))
lengan = isi([(172,744),(196,716),(240,706),(292,714),(345,730),(394,750),(384,778),(374,806),(378,834),(300,842),(235,832),(196,818),(172,790)])
tumpuk(lengan, sorot(kembung(lengan),lipat=lipatan(([(205,735),(232,762),(238,792)],4.0,13.0),([(252,722),(272,752),(276,786)],4.0,13.0),([(312,732),(318,762),(314,800)],3.2,11.6))),.55,(-9,3),8)
manset = isi([(354,729),(378,736),(402,751),(390,778),(379,800),(372,826),(352,830),(345,806),(346,764)])
u = (X-Y*-.28)  # rusuk manset sejajar lengan
rusuk = 1.1*np.sin((Y+X*-.42)*.95)
tumpuk(manset, sorot(kembung(manset),lipat=rusuk,warna=MINT*.97),.4,(0,-5),5)
# tudung di pundak
def tudung(P,lip): m = isi(P); tumpuk(m, sorot(kembung(m),lipat=lip,datar=.7),.55,(11,0),9)
tudung([(508,474),(534,484),(552,508),(550,540),(526,572),(492,594),(452,606),(436,590),(462,566),(482,540),(490,510),(488,488)], 0)
tudung([(364,430),(338,440),(316,468),(308,504),(322,540),(356,572),(404,596),(448,608),(470,594),(458,572),(424,556),(394,532),(376,500),(366,466)], 0)
TALI = np.array([.98,.95,.89])
for P in ([(424,590),(420,625),(425,660),(421,694)],[(484,590),(490,622),(486,652),(491,676)]):
    m = garis(P,7.5); e = garis([P[0],(P[0][0],P[0][1]+.5)],13); tumpuk(e, sorot(kembung(e),warna=np.array([.9,.88,1.]),gelap=np.array([.2,.15,.4])),.3,(2,1),3)
    tumpuk(m, sorot(kembung(m),warna=TALI,gelap=np.array([.45,.38,.5])),.5,(4,3),4)
    x,y = P[-1]; u = garis([(x,y),(x-1,y+15)],10.5); tumpuk(u, sorot(kembung(u),warna=np.array([1,.5,.36]),gelap=np.array([.5,.1,.15])),.45,(4,3),4)
C = np.clip(C,0,1)

# piksel asli yang dipertahankan: semua kecuali kemeja, dan kaus hanya di dalam leher tudung
r,g,b,al = A[...,0],A[...,1],A[...,2],A[...,3]
kawasan = isi([(150,420),(359,420),(361,446),(374,490),(398,520),(420,538),(420,580),(486,580),(489,530),(484,494),(516,481),(660,480),(660,650),(584,657),(572,668),(562,690),(549,750),(540,790),(530,860),(150,860)],False)>.5
kulit = (r-b>.17)&(r>g*1.08)&(r>.2)
biru = (b-r>.055)&(b>r*1.5)
kaus = np.zeros((N,N),bool)
buang = kawasan&~kulit&(biru|kaus|(Y<745))
buang &= ~((Y>795)&~biru)
L,nl = label(~buang); uk = np.bincount(L.ravel()); buang |= (uk[L]<400)&~(L==0)
L,nl = label(buang); uk = np.bincount(L.ravel()); buang &= uk[L]>400
dalam = isi([(376,488),(396,520),(424,548),(452,560),(474,546),(487,520),(489,490),(430,470)]); buang &= dalam<.5; buang |= ((isi([(396,521),(424,549),(452,561),(474,547),(488,520),(505,560),(545,735),(535,790),(440,790),(405,700),(400,560)],False)>.5)&~kulit&(dalam<.5)&(Y<780))
kotak = (X>352)&(X<402)&(Y>800)&(Y<845)&(b>r*1.35)&(b-r>.04); A[...,:3] = np.where(kotak[...,None],np.array([.085,.095,.14]),A[...,:3]); buang &= ~kotak; bintik = (X>410)&(X<440)&(Y>735)&(Y<757)&~kulit&(r-b<.1); buang |= bintik
simpan = al*np.clip(1-G(np.pad(buang,0).astype(float),1.1)*1.9,0,1)

# garis putih sisa potongan di tepi meja
putih = (X<275)&(Y>850)&(A[...,:3].min(2)>.42)&(r-b<.1); putih = G(putih.astype(float),1)>.15
A[...,:3] = np.where(putih[...,None],np.array([.17,.19,.25]),A[...,:3])

def susun(atas,aa,bawah,ab): o = aa+ab*(1-aa); return (atas*aa[...,None]+bawah*(ab*(1-aa))[...,None])/np.maximum(o,1e-4)[...,None],o
rahang = [(334,417),(350,425),(363,441),(382,456),(402,468),(430,482),(458,490),(483,490.5),(500,489),(517,481)]
k = isi([*kurva(rahang,False),(600,440),(700,300),(700,0),(200,0),(200,417)],False)
kepala = (A[...,:3], al*k)
# leher diteruskan ke bawah dagu, terlihat sedikit saat kepala menoleh
leher = A[...,:3].copy(); q = kurva(rahang,False)
for x in range(362,486):
    y = int(np.interp(x,q[:,0],q[:,1]))+5; leher[y-45:y,x] = leher[y:y+4,x].mean(0)
la = np.maximum(simpan*(1-k)*~((X<364)&(Y<440)), isi([(364,436),(372,425),(480,455),(484,500),(440,520),(375,490)],False)*np.clip(1-(1-k)*0,0,1)*(X>363)*(G(k,1)>.02))
leher = np.where((k>.02)[...,None], G(leher,(3,3,0)), leher)
badanL = susun(leher, la, C, a)
utuh = susun(*kepala,*badanL)
img = lambda c,a: Image.fromarray((np.dstack([np.clip(c,0,1),a])*255).round().astype('uint8'))
img(*utuh).save(OUT+'/maskot-utuh.png')
# tutup laptop dikosongkan, lambangnya digambar oleh website
c,o = badanL; ys,xs = slice(725,796),slice(655,742); w = np.linspace(0,1,xs.stop-xs.start)[None,:,None]
c[ys,xs] = c[ys,xs.start-3:xs.start].mean(1,keepdims=True)*(1-w)+c[ys,xs.stop:xs.stop+3].mean(1,keepdims=True)*w
Q = 1; petak = Image.new('RGBA',(824,1024))  # ukuran penuh, supaya tajam di layar HP
def premul(c,o,kotak):
    x0,y0,x1,y1 = kotak; p = np.dstack([c*o[...,None],o])[y0:y1,x0:x1]; u = (int((x1-x0)*Q),int((y1-y0)*Q))
    p = np.dstack([np.asarray(Image.fromarray(p[...,i].astype('float32')).resize(u,Image.LANCZOS)) for i in range(4)]); return img(p[...,:3]/np.maximum(p[...,3:],1e-3),np.clip(p[...,3],0,1))
petak.paste(premul(*kepala,(236,40,660,500)),(4,4)); petak.paste(premul(c,o,(104,420,920,976)),(4,466))
r_,g_,b_,a_ = petak.split(); petak = Image.merge('RGBA',(*Image.merge('RGB',(r_,g_,b_)).filter(ImageFilter.UnsharpMask(1.2,60,2)).split(),a_))
petak.save(OUT+'/maskot.webp',quality=86,method=6,alpha_quality=90)
ik = Image.new('RGBA',(460,460),(255,117,82,255)); ik.alpha_composite(img(*utuh).crop((214,40,674,500)))
ik.resize((128,128),Image.LANCZOS).convert('RGB').save(OUT+'/ikon.webp',quality=82,method=6)
