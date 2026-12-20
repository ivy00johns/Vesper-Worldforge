const fs=require('fs'),build=require('esbuild').buildSync
const file=(path)=>fs.readFileSync(path,'utf8')
const data=(path,mime)=>'data:'+mime+';base64,'+fs.readFileSync(path).toString('base64')
const rev=process.argv[2]
const js=build({entryPoints:['vault-v'+rev+'.js'],format:'esm',platform:'browser',target:'es2022',bundle:true,minify:true,write:false}).outputFiles[0].text
const style=file('vault-v'+rev+'.css').replace(/url\(\/(node_modules[^)]+)\)/g,(m,f)=>'url('+data(f,'font/woff2')+')')
const html=file('vault-v'+rev+'.html').replace(/<link rel="stylesheet".*?>/,()=>'<style>'+style+'</style>').replace(/<script type="importmap">.*?<\/script>/,'').replace(/<script src=.*?<\/script>/,()=>'<script>'+file('node_modules/lucide/dist/umd/lucide.min.js').replace(/<\/script/gi,'<\\/script')+'</script>').replace(/<script type="module".*?<\/script>/,()=>'<script>globalThis.gateAsset="'+data('threshold-v55.glb','model/gltf-binary')+'"</script><script type="module">'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
fs.writeFileSync('../Vesper-Worldforge-v'+rev+'.html',html,{flag:'wx'})
