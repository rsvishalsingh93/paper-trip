import { defineConfig } from 'vite';
export default defineConfig({
 base:'./',
 server:{port:5273,host:'127.0.0.1',open:false},
 preview:{port:4273,host:'127.0.0.1',open:false},
 build:{target:'es2022',outDir:'dist',minify:false,cssMinify:false,assetsInlineLimit:0,
  rollupOptions:{external:['three'],output:{paths:{three:'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js'},entryFileNames:'app.js',assetFileNames:asset=>asset.names?.some(n=>n.endsWith('.css'))?'app.css':'assets/[name][extname]'}}}
});
