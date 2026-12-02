import re
s=open('bhavya-home-v1.html',encoding='utf-8').read()
fn=s[s.index('  function pillPath'):s.index('  function render(')]
stack=s[s.index('const STACK=['):s.index('];',s.index('const STACK=['))+2]
css='\n'.join(l for l in s.split('\n') if l.startswith('.tool') or l.startswith('.tools'))
filt=s[s.index('<svg width="0" height="0" style="position:absolute"'):s.index('</svg>',s.index('<filter id="paintFx"'))+6]
html=f'''<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Patrick+Hand&family=DM+Sans:wght@400;600&display=swap">
<style>:root{{--ease:cubic-bezier(.65,.05,0,1);--body:"DM Sans",sans-serif}} body{{margin:0;font-family:var(--body)}} .row{{padding:22px 30px}} {css}</style>
<script src="https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js"></script>
{filt}<div id="out"></div>
<script>
{stack}
let tools;
{fn}
const out=document.getElementById('out');
document.fonts.ready.then(()=>{{
STACK.forEach((c,i)=>{{const row=document.createElement('div');row.className='row';row.style.background=c.c;row.style.color=c.f||'#17181d';
 const t=document.createElement('div');t.className='tools';
 t.innerHTML=c.items.map(([n,ic],k)=>`<span class="tool"><span style="--rot:${{((k*37)%7-3)*.45}}deg"><i data-lucide="${{ic}}"></i>${{n}}</span></span>`).join('');
 row.appendChild(t);out.appendChild(row);}});
lucide.createIcons({{attrs:{{'stroke-width':2}}}});
[...out.children].forEach((row,i)=>{{tools=row.querySelector('.tools');sketchChips(STACK[i].f||'#17181d',i,STACK[i].c);}});
}});
</script>'''
open('test-chips.html','w',encoding='utf-8').write(html); print('ok')
