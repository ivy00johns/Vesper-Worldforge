const fs=require('fs'),build=require('esbuild').buildSync
const file=(path)=>fs.readFileSync(path,'utf8')
const data=(path,mime)=>'data:'+mime+';base64,'+fs.readFileSync(path).toString('base64')
const js=build({entryPoints:['src/client/vault.js'],format:'esm',platform:'browser',target:'es2022',bundle:true,minify:true,write:false}).outputFiles[0].text
const style=file('src/client/vault.css').replace(/url\(\/(node_modules[^)]+)\)/g,(m,f)=>'url('+data(f,'font/woff2')+')')
const html=file('src/client/vault.html').replace(/<link rel="stylesheet".*?>/,()=>'<style>'+style+'</style>').replace(/<script type="importmap">.*?<\/script>/,'').replace(/<script src=.*?<\/script>/,()=>'<script>'+file('node_modules/lucide/dist/umd/lucide.min.js').replace(/<\/script/gi,'<\\/script')+'</script>').replace(/<script type="module".*?<\/script>/,()=>'<script>globalThis.gateAsset="'+data('assets/models/threshold.glb','model/gltf-binary')+'"</script><script type="module">'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/Play offline.html',html)
