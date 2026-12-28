"""Compare WebGL work under a repeatable burst of pointer events."""

import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 1440, "height": 950})
    page.add_init_script("""
    window.triangles = 0
    const gl = WebGL2RenderingContext.prototype
    for(const name of ["drawArrays","drawElements","drawElementsInstanced","drawArraysInstanced"]){
      const original = gl[name]
      gl[name] = function(...args){
        if(args[0] === this.TRIANGLES) {
          const count = args[name.includes("Arrays") ? 2 : 1]
          triangles += count * (name.endsWith("Instanced") ? args.at(-1) : 1) / 3
        }
        return original.apply(this,args)
      }
    }
    """)
    page.goto(sys.argv[1])
    page.wait_for_selector('#world[data-ready][data-mode="webgl"]')
    print(page.evaluate("""async () => {
      const c=document.querySelector('#world'), b=c.getBoundingClientRect()
      const send=(type,x)=>c.dispatchEvent(new PointerEvent(type,{
        isPrimary:true,clientX:b.x+b.width*x,clientY:b.y+b.height*.13
      }))
      await new Promise(requestAnimationFrame)
      triangles=0
      send('pointerdown',.355)
      for(let i=0;i<30;i++){
        for(let j=0;j<4;j++)send('pointermove',.355+.15*Math.sin((4*i+j)*Math.PI/60))
        await new Promise(requestAnimationFrame)
      }
      send('pointerup',.355)
      if(!document.querySelector("#message").textContent.includes("Rain")) throw Error("Missed cloud")
      return {moves:120,frames:30,triangles}
    }"""))
