# Lossless KDM1 -> KDM2 transcoder (decoded by decodeKDM2 in js/game/04b-models.js). Usage: python3 tools/kdm2.py <dir-of-kdm1> <out-dir>
import sys, json, struct, gzip, os, array
def read(path):
    b=open(path,'rb').read(); assert b[:4]==b'KDM1'
    hl=struct.unpack('<I',b[4:8])[0]; h=json.loads(b[8:8+hl]); o=8+hl; n=h['n']; t=h['t']; big=n>65535
    al=lambda o:(o+3)&~3
    idx=list(array.array('I' if big else 'H', b[o:o+t*3*(4 if big else 2)])); o=al(o+t*3*(4 if big else 2))
    q=list(array.array('h', b[o:o+n*6])); o=al(o+n*6)
    uv=None
    if h.get('uv'): uv=list(array.array('H', b[o:o+n*4])); o=al(o+n*4)
    nq=list(array.array('b', b[o:o+n*3])); o=al(o+n*3)
    cq=list(b[o:o+n*3]); o=al(o+n*3)
    sk=None
    if h.get('sk'): sk=(list(b[o:o+n*4]), list(b[o+n*4:o+n*8]), list(b[o+n*8:o+n*9]))
    return h,idx,q,uv,nq,cq,sk
def varint(v,out):
    while True:
        x=v&0x7f; v>>=7
        if v: out.append(x|0x80)
        else: out.append(x); return
def encode(path,outpath):
    h,idx,q,uv,nq,cq,sk=read(path); n=h['n']
    order=[]; seen=[-1]*n
    for i in idx:
        if seen[i]<0: seen[i]=len(order); order.append(i)
    for i in range(n):
        if seen[i]<0: seen[i]=len(order); order.append(i)
    nidx=[seen[i] for i in idx]
    codes=bytearray(); hw=0
    for i in nidx:
        varint(hw-i,codes)   # 0 = a vertex never seen before
        if i==hw: hw+=1
    def streams(src,comp,signed_bits):
        out=bytearray(); mask=(1<<signed_bits)-1
        for k in range(comp):
            prev=0; s=[]
            for v in order:
                x=src[v*comp+k]; d=(x-prev)&mask; prev=x; s.append(d)
            out+=struct.pack('<%d%s'%(len(s),'H' if signed_bits==16 else 'B'),*s)
        return out
    body=bytearray()
    def pad():
        while len(body)%4: body.append(0)
    body+=codes; pad()
    body+=streams(q,3,16); pad()
    if uv is not None: body+=streams(uv,2,16); pad()
    body+=streams([x&0xff for x in nq],3,8); pad()
    body+=streams(cq,3,8); pad()
    if sk:
        si,sw,rg=sk
        body+=bytes(si[v*4+k] for v in order for k in range(4))
        body+=bytes(sw[v*4+k] for v in order for k in range(4))
        body+=bytes(rg[v] for v in order)
    h=dict(h); h['ib']=len(codes)
    hj=json.dumps(h,separators=(',',':')).encode(); hj+=b' '*(-len(hj)%4)
    data=b'KDM2'+struct.pack('<I',len(hj))+hj+bytes(body)
    open(outpath,'wb').write(data); return data
if __name__=='__main__':
    src,dst=sys.argv[1],sys.argv[2]; tot=[0,0,0,0]
    for f in sorted(os.listdir(src)):
        if not f.endswith('.kdm'): continue
        a=open(os.path.join(src,f),'rb').read(); b=encode(os.path.join(src,f),os.path.join(dst,f))
        ga,gb=len(gzip.compress(a,6)),len(gzip.compress(b,6)); tot[0]+=len(a);tot[1]+=ga;tot[2]+=len(b);tot[3]+=gb
        print(f"{f:14} raw {len(a)//1024:4}K gz {ga//1024:4}K  ->  raw {len(b)//1024:4}K gz {gb//1024:4}K  ({100*gb//ga}%)")
    print('TOTAL raw %dK gz %dK -> raw %dK gz %dK'%(tot[0]//1024,tot[1]//1024,tot[2]//1024,tot[3]//1024))
