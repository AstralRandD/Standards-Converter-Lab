from playwright.sync_api import sync_playwright
from pathlib import Path
import os
p=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox','--allow-file-access-from-files'])
 page=b.new_page(viewport={'width':1366,'height':768}); errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
 
 from bs4 import BeautifulSoup
 import base64
 soup=BeautifulSoup((p/'index.html').read_text(),'html.parser')
 for link in soup.select('link[rel=stylesheet]'):
  t=soup.new_tag('style');t.string=(p/link['href']).read_text();link.replace_with(t)
 for script in soup.select('script[src]'):
  script.string=(p/script['src']).read_text();del script['src']
 for img in soup.select('img[src]'):
  img['src']='data:image/png;base64,'+base64.b64encode((p/img['src']).read_bytes()).decode()
 page.set_content(str(soup));print('initial',page.locator('#output-rows').inner_text(),errs)
 assert page.locator('#output-rows').inner_text()=='384'
 for k,n in [(1,288),(2,384),(3,432),(4,461)]:
  page.locator(f'input[name=ratio][value="{k}"]').check();assert page.locator('#output-rows').inner_text()==str(n)
 page.select_option('#pattern','detail');page.locator('input[name=ratio][value="1"]').check()
 def pix():return page.evaluate("document.querySelector('#output-screen').getContext('2d').getImageData(0,0,1,1).data[0]")
 assert pix()==25;page.select_option('#phase','1');assert pix()==230
 page.check('#average');assert pix()==128;assert page.locator('#phase').is_disabled();page.uncheck('#average')
 for m in ['normal','raw','scan']:
  page.select_option('#display-mode',m)
  print('mode',m,page.locator('#output-screen').evaluate('(e)=>e.style.height'))
 page.select_option('#display-mode','raw');assert page.locator('#output-screen').evaluate('(e)=>e.style.height')=='50%'
 page.select_option('#pattern','card');page.check('#show-reference');assert page.locator('#reference-circle').is_visible()
 page.select_option('#display-mode','normal')
 for scene in ['railway','noir']:
  page.select_option('#pattern',scene);assert not page.locator('#reference-circle').is_visible()
  assert page.evaluate("new Set(document.querySelector('#input-screen').getContext('2d').getImageData(0,0,768,576).data.filter((v,i)=>i%4===0)).size")>100
  # verify the actual output pixels against source image for odd discard phase
  assert page.evaluate("""()=>{const a=document.querySelector('#input-screen').getContext('2d').getImageData(0,0,768,576).data;const o=document.querySelector('#output-screen').getContext('2d').getImageData(0,0,768,288).data;for(let y=0;y<288;y++)for(let x=0;x<768;x++)if(o[(y*768+x)*4]!==a[((2*y+1)*768+x)*4])return false;return true;}""")
 for size in [(1366,768),(1920,1080),(1280,720)]:
  page.set_viewport_size({'width':size[0],'height':size[1]})
  for tab in ['results','mapping','magnifier','sampling','brightness','pixel','theory']:
   page.click('#tab-'+tab);assert page.locator('#page-'+tab).is_visible();assert page.locator('.instrument-page:visible').count()==1
   dims=page.evaluate('({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight})');print(size,tab,dims)
  if size==(1366,768):
   page.click('#tab-brightness');page.click('#input-screen',position={'x':100,'y':100});assert page.locator('#input-cursor').is_visible();page.check('#join-points');assert page.locator('#brightness-plot polyline').count()==2
   # Screenshot optional; no files written during tests.
 # V06: actual byte values in the rendered output, not just row counts.
 page.set_viewport_size({'width':1366,'height':768})
 page.select_option('#pattern','detail')
 page.click('[data-experiment="2"]');assert page.locator('#output-rows').inner_text()=='378'
 for n in [288,378,384,432,460,576]:
  page.select_option('#target-rows',str(n));assert page.locator('#output-rows').inner_text()==str(n)
  assert page.evaluate("""()=>{const a=document.querySelector('#input-screen'),o=document.querySelector('#output-screen'),src=a.getContext('2d').getImageData(0,0,a.width,a.height).data,dst=o.getContext('2d').getImageData(0,0,o.width,o.height).data;for(let j=0;j<o.height;j++){let n=Math.floor((j+.5)*a.height/o.height);for(let x=0;x<o.width;x++)if(dst[(j*o.width+x)*4]!==src[(n*a.width+x)*4])return false;}return true;}""")
 page.select_option('#target-rows','288');assert pix()==230
 page.click('[data-experiment="3"]');assert pix()==128
 for n in [288,378,384,432,460,576]:
  page.select_option('#target-rows',str(n));assert page.locator('#output-rows').inner_text()==str(n)
  assert page.evaluate("""()=>{const a=document.querySelector('#input-screen'),o=document.querySelector('#output-screen'),src=a.getContext('2d').getImageData(0,0,a.width,a.height).data,dst=o.getContext('2d').getImageData(0,0,o.width,o.height).data;for(let j=0;j<o.height;j++){let s=(j+.5)*a.height/o.height-.5,k=Math.floor(s),t=s-k,b=Math.min(k+1,a.height-1);for(let x=0;x<o.width;x++){let v=Math.floor(src[(k*a.width+x)*4]*(1-t)+src[(b*a.width+x)*4]*t+.5+1e-10);if(dst[(j*o.width+x)*4]!==v)return false;}}return true;}""")
 page.select_option('#target-rows','378');page.click('#tab-pixel')
 page.fill('#pixel-x','32');page.fill('#pixel-out-y','1');page.locator('#pixel-out-y').press('Tab')
 assert 'Output (32, 1)' in page.locator('#pixel-values').inner_text()
 assert '0.7381' in page.locator('#pixel-contribution').inner_text()
 assert '79' in page.locator('#pixel-values').inner_text()
 page.fill('#pixel-out-y','378');page.locator('#pixel-out-y').press('Tab');assert 'Output (32, 378)' in page.locator('#pixel-values').inner_text()
 for exp in [2,3]:
  page.click(f'[data-experiment="{exp}"]')
  for pat in ['card','diagonal','detail','railway','noir']:
   page.select_option('#pattern',pat);assert page.locator('#output-rows').inner_text()=='378'
  for size in [(1366,768),(1280,720),(1920,1080)]:
   page.set_viewport_size({'width':size[0],'height':size[1]})
   for tab in ['results','mapping','magnifier','sampling','brightness','pixel','theory']:
    page.click('#tab-'+tab);assert page.locator('#page-'+tab).is_visible()
    dims=page.evaluate('({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight})');assert dims['w']<=size[0] and dims['h']<=size[1],(exp,size,tab,dims)
 page.set_viewport_size({'width':1366,'height':768})
 page.select_option('#pattern','railway');page.click('#tab-pixel');page.fill('#pixel-x','384');page.fill('#pixel-out-y','190');page.locator('#pixel-out-y').press('Tab')
 if os.environ.get('AVL_PREVIEW'):page.screenshot(path=os.environ['AVL_PREVIEW'])
 page.click('[data-experiment="2"]');page.click('#tab-sampling')
 if os.environ.get('AVL_SAMPLING_PREVIEW'):page.screenshot(path=os.environ['AVL_SAMPLING_PREVIEW'])
 page.click('[data-experiment="1"]');assert page.locator('#output-rows').inner_text()=='288';assert page.locator('#phase').input_value()=='1'
 print('PASS V06 all six target heights, every rendered pixel, all five pictures, all instruments, experiment switching and desktop layout')
 assert not errs,errs
 print('PASS inlined local assets, all controls and pixel checks',errs)
 # V07: all test pictures and comparison selections, both new filters and FPGA estimates.
 page.set_viewport_size({'width':1366,'height':768})
 page.click('[data-experiment="4"]');page.select_option('#target-rows','378')
 for exp in [4,5]:
  page.select_option("#left-method","0")
  page.click(f'[data-experiment="{exp}"]')
  for n in [288,378,384,432,460,576]:
   page.select_option('#target-rows',str(n));assert page.locator('#output-rows').inner_text()==str(n)
   if exp==5:page.select_option('#centre-weight','6')
   assert page.evaluate("""(exp)=>{const a=document.querySelector('#input-screen'),o=document.querySelector('#output-screen'),src=a.getContext('2d').getImageData(0,0,a.width,a.height).data,dst=o.getContext('2d').getImageData(0,0,o.width,o.height).data,H=a.height,N=o.height,W=a.width;for(let j=0;j<N;j++){let g=[],w=[],den;if(exp===4){den=H;for(let r=Math.floor(j*H/N);r<Math.ceil((j+1)*H/N);r++){let v=Math.min((j+1)*H,(r+1)*N)-Math.max(j*H,r*N);if(v>0){g.push(r);w.push(v);}}}else{let c=Math.floor((j+.5)*H/N);g=[Math.max(0,c-1),c,Math.min(H-1,c+1)];w=[1,6,1];den=8;}for(let x=0;x<W;x++){let s=0;for(let k=0;k<g.length;k++)s+=src[(g[k]*W+x)*4]*w[k];if(dst[(j*W+x)*4]!==Math.round(s/den))return false;}}return true;}""",exp)
  page.select_option('#target-rows','378')
  for pat in ['card','diagonal','detail','railway','noir','street','newspaper','sweep','zone']:
   page.select_option('#pattern',pat);assert page.locator('#output-rows').inner_text()=='378'
  for lm in ['0','1','2','3','4','5']:
   page.select_option('#left-method',lm);assert page.locator('#left-aspect').inner_text()==('576 rows' if lm=='0' else '288 rows' if lm=='1' else '378 rows')
  for size in [(1366,768),(1280,720),(1920,1080)]:
   page.set_viewport_size({'width':size[0],'height':size[1]})
   for tab in ['results','mapping','magnifier','sampling','brightness','pixel','theory','fpga']:
    page.click('#tab-'+tab);assert page.locator('#page-'+tab).is_visible()
    dims=page.evaluate('({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight})');assert dims['w']<=size[0] and dims['h']<=size[1],(exp,size,tab,dims)
 page.set_viewport_size({'width':1366,'height':768});page.click('[data-experiment="4"]');page.select_option('#left-method','2');page.select_option('#pattern','zone');page.click('#tab-magnifier');page.click('#output-screen',position={'x':190,'y':35});page.screenshot(path=os.environ.get('AVL_V07_PREVIEW','/mnt/data/AVL_V07_Preview.png'))
 page.click('#tab-fpga');assert '11.059 MB/s' in page.locator('#fpga-values').inner_text();page.screenshot(path='/mnt/data/AVL_V07_FPGA.png');page.select_option('#fps','50');assert '22.118 MB/s' in page.locator('#fpga-values').inner_text()
 page.select_option('#pattern','newspaper');page.click('#tab-pixel');page.fill('#pixel-out-y','378');page.locator('#pixel-out-y').press('Tab');assert '378)' in page.locator('#pixel-values').inner_text()
 page.click('[data-experiment="5"]');page.select_option('#centre-weight','1');page.click('#tab-brightness');assert page.locator('#brightness-plot path').count()>0
 assert not errs,errs
 print('PASS V07 every rendered pixel at six heights, nine pictures, comparison selections, eight instruments, FPGA estimates and three desktop layouts')
 b.close()
