// for tests that don't look at the picture: the page runs as usual, only the graphics card's draw calls do nothing. Software drawing is so slow
// that loading and timed checks ran out of time. usage: await page.addInitScript(require('./nodraw.js'))
module.exports=()=>{const p=WebGL2RenderingContext.prototype;for(const k of['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','drawRangeElements'])p[k]=()=>{}};
