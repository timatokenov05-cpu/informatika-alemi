"""Python есептерінің шарты мен тексеруі дұрыс па: үлгі шешімдер өтуі, ал бастапқы (қателі не бос) код өтпеуі керек.
Іске қосу: python3 tests/pytasks.py"""
import io, json, re, subprocess, sys
from contextlib import redirect_stdout
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
js = "const vm=require('vm'),fs=require('fs'),w={};w.window=w;vm.createContext(w);vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),w);console.log(JSON.stringify(w.PYTASKS))"
T = json.loads(subprocess.run(['node', '-e', js, str(ROOT / 'data/pytasks.js')], capture_output=True, text=True, check=True).stdout)
S = {
 'hello': 'print(f"Сәлем, {aty}!")', 'sum2': 'print(a+b)', 'rect': 'print(a*b)\nprint(2*(a+b))', 'last': 'print(n%10)', 'hhmm': 'print(m//60, m%60)', 'avg3': 'print(round((a+b+c)/3,1))',
 'even': 'if n%2==0:\n    print("жұп")\nelse:\n    print("тақ")', 'max2': 'print(a if a>b else b)', 'cnt': 'for i in range(1,n+1):\n    print(i,end=" ")', 'back': 'while n>0:\n    print(n)\n    n-=1\nprint("Старт!")',
 'grade': 'if u>=85: print(5)\nelif u>=65: print(4)\nelif u>=40: print(3)\nelse: print(2)', 'leap': 'print("иә" if y%4==0 and y%100!=0 or y%400==0 else "жоқ")', 'sumn': 'for i in range(1,n+1): s+=i\nprint(s)',
 'table': 'for i in range(1,6): print(f"{n} x {i} = {n*i}")', 'digits': 's=0\nwhile n>0:\n    s+=n%10\n    n//=10\nprint(s)', 'fact': 'p=1\nfor i in range(2,n+1): p*=i\nprint(p)', 'maxl': 'm=0\nfor i in range(len(a)):\n    if a[i]>a[m]: m=i\nprint(a[m],m+1)',
 'evens': 'b=[x for x in a if x%2==0]\nprint(*b) if b else print("жоқ")', 'vowels': 'print(s.lower().count("а"))', 'rev': 's=s.lower()\nprint("иә" if s==s[::-1] else "жоқ")',
 'prime': 'k=n>1\nfor d in range(2,int(n**0.5)+1):\n    if n%d==0: k=False\nprint("жай" if k else "жай емес")', 'fib': 'a,b=1,1\nfor i in range(n):\n    print(a,end=" ")\n    a,b=b,a+b', 'gcd': 'while b: a,b=b,a%b\nprint(a)',
 'bubble': 'for i in range(len(a)):\n    for j in range(len(a)-1-i):\n        if a[j]>a[j+1]: a[j],a[j+1]=a[j+1],a[j]\nprint(*a)', 'words': 'd={}\nfor x in soz: d[x]=d.get(x,0)+1\nb=soz[0]\nfor x in d:\n    if d[x]>d[b]: b=x\nprint(b,d[b])',
 'caesar': 'print("".join(chr((ord(c)-65+k)%26+65) for c in s))', 'binary': 's="" if n else "0"\nwhile n:\n    s=str(n%2)+s\n    n//=2\nprint(s)', 'matrix': 'for i in range(n): print(sum(map(int,input().split())))',
 'b1': '=a = int(input())\nb = int(input())\nprint(a + b)', 'b2': '=n=int(input())\nif n>10:\n    print("үлкен")\nelse:\n    print("кіші не тең")', 'b3': '=n=int(input())\ns=0\nfor i in range(1,n+1):\n    s+=i\nprint(s)', 'b4': '=n=int(input())\nk=0\nwhile n%2==0:\n    k+=1\n    n//=2\nprint(k)',
 'b5': '=a=list(map(int,input().split()))\nm=a[0]\nfor x in a:\n    if x>m: m=x\nprint(m)', 'b6': '=a=list(map(int,input().split()))\nfor i in range(len(a)-1):\n    print(a[i+1]-a[i],end=" ")', 'b7': '=def audan(r):\n    return 3.14*r**2\nr=float(input())\nprint(round(audan(r),2))', 'b8': '=a=list(map(int,input().split()))\nprint(*[x for x in a if x])',
}
class Slow(Exception): pass
def run(code, inp):
    lines, buf, n = iter(inp.split('\n')), io.StringIO(), [0]
    def tr(*a):
        n[0] += 1
        if n[0] > 20000: raise Slow()
        return tr
    try:
        with redirect_stdout(buf):
            sys.settrace(tr); exec(compile(code, 'x', 'exec'), {'__name__': '__main__', 'input': lambda p='': next(lines)})
    except BaseException as e: return None
    finally: sys.settrace(None)
    return buf.getvalue().lower().split()
bad = 0
for t in T:
    ref = S[t['id']]; code = ref[1:] if ref[0] == '=' else t['c'] + ref; ok = lambda c: all(run(c, i) == o.lower().split() for i, o in t['x'])
    if not ok(code): bad += 1; print('үлгі шешім өтпеді:', t['id'])
    if ok(t['c']): bad += 1; print('бастапқы код өтіп кетті:', t['id'])
    if t.get('must') and not re.search(t['must'][0], code): bad += 1; print('must үлгі шешімге сай емес:', t['id'])
print(f"{len(T)} есеп, қате: {bad}"); sys.exit(bool(bad or len(T) != len(S)))
