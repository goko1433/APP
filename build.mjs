import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const bundle=await build({stdin:{contents:'import {createRoot} from "react-dom/client";import Home from "./app/page";createRoot(document.getElementById("root")).render(<Home local={true}/>);',loader:'jsx',resolveDir:process.cwd()},write:false,bundle:true,jsx:'automatic',minify:true,charset:'utf8',target:['safari16','chrome109'],define:{'process.env.NODE_ENV':'"production"'},legalComments:'inline'})
const js=bundle.outputFiles[0].text.replaceAll('</script','<\\/script')
const css=readFileSync('app/globals.css','utf8')
const icon=readFileSync('favicon.svg','base64')
const html=`<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>Luma · Gece ASMR</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#090c20"><meta name="description" content="Kum, cam ve su sesleriyle 385 bölümlük bir gece oyunu."><link rel="icon" href="data:image/svg+xml;base64,${icon}"><style>${css}</style></head><body><div id="root"></div><script>${js}</script></body></html>`
writeFileSync('index.html',html)
