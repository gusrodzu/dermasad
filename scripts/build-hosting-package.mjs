// Genera una copia estática mínima para subir a la raíz del dominio en cPanel.
// node scripts/build-hosting-package.mjs
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const output=path.join(root,'hosting-dist');
const files=['index.html','styles.css','design-system.css','script.js'];
const read=(name)=>fs.readFileSync(path.join(root,name),'utf8');
const html=read('index.html');

if(html.includes('noindex'))throw new Error('No se empaquetará una página marcada noindex para producción');
if(!html.includes('https://doctorcarlosjavierassad.com/'))throw new Error('Falta el dominio canonical correcto');
for(const name of files.slice(1)){
  if(!html.includes('./'+name))throw new Error('Falta referencia del recurso '+name);
}
const sources=files.map(read).join('\n');
const assets=new Set();
const matcher=/(?:\.\/)?assets\/([A-Za-z0-9_.-]+\.(?:jpe?g|png|webp|svg))/gi;
for(const hit of sources.matchAll(matcher))assets.add(hit[1]);
if(assets.size<10)throw new Error('La cantidad de imágenes parece incompleta: '+assets.size);
fs.rmSync(output,{force:true,recursive:true});
fs.mkdirSync(path.join(output,'assets'),{recursive:true});
for(const file of files){
  fs.copyFileSync(path.join(root,file),path.join(output,file));
}
let total=0;
for(const name of [...assets].sort()){
  const from=path.join(root,'assets',name);
  if(!fs.existsSync(from))throw new Error('Falta fotografía necesaria: '+name);
  fs.copyFileSync(from,path.join(output,'assets',name));
  total+=fs.statSync(from).size;
}
console.log('Sitio listo en hosting-dist/: '+files.length+' archivos base, '+assets.size+' imágenes ('+(total/1024/1024).toFixed(2)+' MB)');
console.log('Los archivos index.html, styles.css, design-system.css, script.js y assets deben quedar directamente en la raíz del dominio.');
