"""Exercise the public learning UI in a fresh browser profile."""
import json
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

def run():
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=os.environ.get('ATLAS_TEST_URL',f'http://127.0.0.1:{server.server_port}/')
    shots=Path(os.environ.get('BRAIN_ATLAS_ARTIFACT_DIR','.'))
    shots.mkdir(exist_ok=True,parents=True)
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(headless=True,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
            page=browser.new_page(viewport={'width':1480,'height':960})
            errors=[]
            page.on('pageerror',lambda error:errors.append(str(error)))
            page.goto(url,wait_until='domcontentloaded',timeout=90000)
            page.wait_for_function('window.atlasReady===true',timeout=90000)
            def show(id):
                page.locator('#search3').fill(id)
            def focused(ids):
                page.wait_for_function('ids=>JSON.stringify(brainAtlas.getHighlightedModelIds().sort())===JSON.stringify(ids)',arg=sorted(ids),timeout=45000)
            show('下丘脑')
            page.locator('#regionItems [data-group=hypothalamus]').click()
            expect(page.locator('#atlasSelect')).to_have_value('nsd2020')
            page.wait_for_function('brainAtlas.getHighlightedModelIds().length===28',timeout=45000)
            expect(page.locator('.subregion-jumps button')).to_have_count(14)
            page.wait_for_function("brainAtlas.getVisibleModelIds().length>400")
            assert not page.evaluate("brainAtlas.getRenderState().isolated")
            initial=page.evaluate("brainAtlas.getRenderState().cameraDistance")
            assert initial>=300
            page.screenshot(path=str(shots/'hypothalamus.png'))
            page.locator('.subregion-jumps [data-group=hyp_arc]').click()
            focused(['nsd2020-L-30','nsd2020-R-29'])
            assert abs(page.evaluate("brainAtlas.getRenderState().cameraDistance")-initial)<.1
            expect(page.locator('.brain-locator:not(.partner)')).to_contain_text('弓状核')
            page.locator('[data-compare=hyp_pvn]').click()
            expect(page.locator('.brain-locator.partner span')).to_be_visible()
            expect(page.locator('.brain-link')).to_be_visible()
            assert page.evaluate("brainAtlas.getSelections()")==[]
            page.screenshot(path=str(shots/'arc-pvn.png'))
            primary=page.locator('.brain-locator:not(.partner)')
            before=primary.evaluate('el=>el.style.transform')
            page.locator('#viewControls [data-view=left]').click()
            page.wait_for_function("old=>document.querySelector('.brain-locator:not(.partner)').style.transform!==old",arg=before)
            expect(page.locator('.brain-link')).to_be_visible()
            expect(page.locator('.brain-locator.partner span')).to_be_visible()
            assert page.evaluate("brainAtlas.getRenderState().comparison")=='hyp_pvn'
            page.locator('#viewControls [data-view=oblique]').click()
            page.locator('[data-compare=hyp_pvn]').click()
            page.locator('#hemiControls [data-hemi="R"]').click()
            focused(['nsd2020-R-29'])
            page.locator('#regionItems [data-id="nsd2020-R-29"]').click()
            page.locator('#focusSelected').click()
            assert page.evaluate('brainAtlas.getVisibleModelIds()')==['nsd2020-R-29']
            page.locator('#isolate3').uncheck()
            assert page.evaluate('brainAtlas.getRenderState().cameraDistance')>=300
            page.locator('#markLearned').click()
            expect(page.locator('#structureNotes')).to_have_attribute('data-key','parcel:nsd2020-R-29')
            page.locator('#clipAxis').select_option('x')
            show('SCN')
            page.locator('#regionItems [data-group=hyp_scn]').click()
            expect(page.locator('#clipAxis')).to_have_value('none')
            focused(['nsd2020-L-48','nsd2020-R-47'])
            assert page.evaluate('brainAtlas.getSelections()')==['nsd2020-R-29']
            page.locator('#focusSelections').click()
            focused(['nsd2020-R-29'])
            page.locator('#clearSelections').click()
            page.locator('#solidMode').click()
            page.evaluate("brainAtlas.selectGroup('hypothalamus')")
            page.locator('#atlasSelect').select_option('allen2020')
            page.wait_for_function("brainAtlas.getGroup()==='hypothalamus'&&brainAtlas.getHighlightedModelIds().length===8",timeout=45000)
            page.locator('#subgroupFilters [data-group=hyp_tuberal]').click()
            page.locator('#subgroupFilters [data-group=hyp_vmh]').click()
            focused(['nsd2020-L-28','nsd2020-R-27'])
            page.evaluate("brainAtlas.selectGroup('lateral_habenula')")
            focused([])
            expect(page.locator('#addGroupSelection')).to_be_disabled()
            page.locator('#solidMode').click()
            # Search remains independent of source, group, previous pins and hemisphere.
            for node,label in [('superior_colliculus',12292),('inferior_colliculus',12305),('pontine_tegmentum',12416),('hippocampus_tail',12174),('olfactory_bulb',10307),('amygdala_medial',10376),('precuneus',12137)]:
                page.evaluate('id=>brainAtlas.selectGroup(id)',node)
                focused([f'allen2020-L-{label}',f'allen2020-R-{label}'])
            page.evaluate("brainAtlas.selectGroup('hypothalamus')")
            page.wait_for_function('brainAtlas.getHighlightedModelIds().length===28')
            rect=page.locator('#brainCanvas').bounding_box()
            for x,y in [(0.5,0.5),(0.47,0.5),(0.52,0.55),(0.44,0.56),(0.51,0.60)]:
                page.mouse.click(rect['x']+rect['width']*x,rect['y']+rect['height']*y)
                if page.locator('[data-depth]').count()>1:
                    break
                page.evaluate("brainAtlas.clearSelections();brainAtlas.selectGroup('hypothalamus')")
            choice=page.locator('[data-depth]').nth(1)
            target=choice.get_attribute('data-depth',timeout=3000)
            choice.click()
            assert page.evaluate('brainAtlas.getSelection()')==target
            assert target in page.evaluate('brainAtlas.getHighlightedModelIds()')
            assert not page.evaluate('brainAtlas.getRenderState().isolated')
            page.locator('#clearSelections').click()
            page.set_viewport_size({'width':390,'height':844})
            show('左侧室旁核')
            page.locator('#regionItems [data-id="nsd2020-L-22"]').click()
            focused(['nsd2020-L-22'])
            assert len(page.evaluate('brainAtlas.getRenderState().visibleShells'))==2
            expect(page.locator('#detail3 h2')).to_contain_text('下丘脑室旁核')
            assert page.locator('#detail3').evaluate('el=>el.scrollWidth<=el.clientWidth')
            assert page.evaluate('window.scrollY')<10
            canvas=page.locator('#brainCanvas').bounding_box()
            assert page.locator('#detail3').bounding_box()['y']>=canvas['y']+canvas['height']
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.screenshot(path=str(shots/'pvn-mobile.png'))
            page.reload(wait_until='domcontentloaded')
            page.wait_for_function('window.atlasReady===true',timeout=60000)
            assert 'nsd2020-R-29' in page.evaluate('brainAtlas.getKnown()')
            assert 'nsd2020-L-22' in page.evaluate('brainAtlas.getSelections()')
            assert not errors,errors
            print('Subregions passed: 14 quick links, 28 NSD and 8 Allen models, side, hierarchy, prior pins, clips, stacked canvas hits, other brain regions, mobile and persistence.')
            browser.close()
    finally:
        server.shutdown()
        server.server_close()

if __name__=='__main__':
    run()

