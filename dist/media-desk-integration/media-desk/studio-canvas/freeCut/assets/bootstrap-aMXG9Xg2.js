import{Cn as e}from"./app-shell-DXvJKa8F.js";import{Ag as t,Bg as n,Cg as r,Dg as i,Fg as a,Lg as o,Mg as s,Og as c,Pg as l,Rg as u,Sg as d,Ug as f,bg as p,jg as m,kg as h,wg as g,xg as _,yg as v,zg as y}from"./feature-editing-core-BLujS0ph.js";var b=e(`WorkspaceV2Migrator`),x=`filmstrips`,S=`waveform-bin`,C=`preview-audio`,w=`proxies`,T=`thumbnail.meta.json`,E=`thumbnail.jpg`;async function D(e){let t=performance.now(),r={ran:!1,fromVersion:null,toVersion:`2.0`,filmstripMediaMoved:0,waveformBinMoved:0,previewAudioMoved:0,proxiesMoved:0,thumbnailMetaRemoved:0,projectThumbnailsFixed:0,errors:[],durationMs:0},i=await o(e,[p]);if(!i||(r.fromVersion=i.schemaVersion,i.schemaVersion===`2.0`))return r.durationMs=performance.now()-t,r;r.ran=!0,b.info(`Migrating workspace ${i.schemaVersion} → 2.0`);let a=await O(e);try{r.filmstripMediaMoved=await k(e,r.errors)}catch(e){r.errors.push(`filmstrips: ${L(e)}`)}try{r.waveformBinMoved=await A(e,r.errors)}catch(e){r.errors.push(`waveform-bin: ${L(e)}`)}try{r.previewAudioMoved=await j(e,r.errors)}catch(e){r.errors.push(`preview-audio: ${L(e)}`)}try{r.proxiesMoved=await M(e,r.errors)}catch(e){r.errors.push(`proxies: ${L(e)}`)}try{r.thumbnailMetaRemoved=await N(e,r.errors)}catch(e){r.errors.push(`thumbnail-meta: ${L(e)}`)}try{r.projectThumbnailsFixed=await P(e,a,r.errors)}catch(e){r.errors.push(`project-thumbnails: ${L(e)}`)}if(r.errors.length===0){let t={...i,schemaVersion:`2.0`};await n(e,[p],t),b.info(`Workspace migrated to v2`,r)}else b.warn(`Workspace migration completed with errors; marker left at v1 for retry`,{errorCount:r.errors.length});return r.durationMs=performance.now()-t,r}async function O(e){let t=await l(e,[d]),n=new Set;for(let e of t)e.kind===`directory`&&n.add(e.name);return n}async function k(e,t){let n=await l(e,[x]),r=0;for(let i of n){if(i.kind!==`directory`)continue;let n=i.name;try{await f(`migrate-v2:filmstrip:${n}`,async()=>{let t=await l(e,[x,n]);for(let r of t){if(r.kind!==`file`)continue;let t=await a(e,[x,n,r.name]);t&&await y(e,[...g(n),r.name],t)}await u(e,[x,n],{recursive:!0})}),r++}catch(e){t.push(`filmstrip ${n}: ${L(e)}`)}}return r>0&&await F(e,x),r}async function A(e,t){let n=await l(e,[S]),r=0;for(let i of n){if(i.kind!==`file`||!i.name.endsWith(`.bin`))continue;let n=i.name.slice(0,-4);try{await f(`migrate-v2:waveform-bin:${n}`,async()=>{let t=await a(e,[S,i.name]);t&&(await y(e,m(n),t),await u(e,[S,i.name]))}),r++}catch(e){t.push(`waveform-bin ${n}: ${L(e)}`)}}return r>0&&await F(e,S),r}async function j(e,t){let n=await l(e,[C]),r=0;for(let i of n){if(i.kind!==`directory`)continue;let n=await l(e,[C,i.name]);for(let o of n){if(o.kind!==`directory`)continue;let n=await l(e,[C,i.name,o.name]);for(let s of n){if(s.kind!==`file`||!s.name.endsWith(`.wav`))continue;let n=s.name.slice(0,-4);try{await f(`migrate-v2:preview-audio:${n}`,async()=>{let t=await a(e,[C,i.name,o.name,s.name]);t&&(await y(e,c(n),t),await u(e,[C,i.name,o.name,s.name]))}),r++}catch(e){t.push(`preview-audio ${n}: ${L(e)}`)}}await I(e,[C,i.name,o.name])}await I(e,[C,i.name])}return r>0&&await F(e,C),r}async function M(e,n){let r=await l(e,[w]),i=0;for(let o of r){if(o.kind!==`directory`)continue;let r=o.name;try{await f(`migrate-v2:proxy:${r}`,async()=>{let n=await l(e,[w,r]);for(let i of n){if(i.kind!==`file`)continue;let n=await a(e,[w,r,i.name]);n&&await y(e,[...t(),r,i.name],n)}await u(e,[w,r],{recursive:!0})}),i++}catch(e){n.push(`proxy ${r}: ${L(e)}`)}}return i>0&&await F(e,w),i}async function N(e,t){let n=await l(e,[_]),r=0;for(let a of n){if(a.kind!==`directory`)continue;let n=a.name,o=[...i(n),T];try{if(!await s(e,o))continue;await u(e,o),r++}catch(e){t.push(`thumbnail.meta ${n}: ${L(e)}`)}}return r}async function P(e,t,n){let r=await l(e,[_]),o=0;for(let s of r){if(s.kind!==`directory`||!t.has(s.name))continue;let r=s.name;try{let t=await l(e,i(r));if(t.some(e=>e.kind===`file`&&e.name===`metadata.json`))continue;let n=await a(e,[...i(r),E]);if(!n||(await y(e,h(r),n),t.some(e=>e.kind!==`file`||e.name!==E)))continue;await u(e,i(r),{recursive:!0}),o++}catch(e){n.push(`project-thumbnail ${r}: ${L(e)}`)}}return o}async function F(e,t){await I(e,[t])}async function I(e,t){if(!((await l(e,t)).length>0))try{await u(e,t)}catch(e){b.debug(`removeDirIfEmpty skipped`,{segments:t,error:e})}}function L(e){return e instanceof Error?e.message:String(e)}var R=`# FreeCut Workspace

This folder is your FreeCut project workspace - the app's source of truth
for everything: projects, media metadata, thumbnails, waveforms, caches.

Everything here is **plain files** you can \`cat\`, \`grep\`, and diff with
normal tools. AI coding agents can read them directly without a browser.

## Layout

\`\`\`
./
|-- README.md                  <- this file
|-- .freecut-workspace.json    <- marker + schema version
|-- index.json                 <- fast project list
|-- projects/
|   \`-- <projectId>/
|       |-- project.json       <- timeline, settings, keyframes, markers, transitions
|       |-- thumbnail.jpg
|       \`-- media-links.json   <- which media this project uses
|-- media/
|   \`-- <mediaId>/
|       |-- metadata.json      <- codec, duration, resolution, etc.
|       |-- source.<ext>       <- inline source file
|       |-- source.link.json   <- OR a link descriptor to an external file
|       |-- thumbnail.jpg
|       \`-- cache/
|           |-- filmstrip/     <- timeline frame thumbnails (0.jpg, 1.jpg, ...)
|           |-- waveform/      <- audio peaks (binned binary + multi-res.bin)
|           |-- gif-frames/    <- pre-extracted GIF frames
|           |-- decoded-audio/ <- chunked PCM for preview playback
|           |-- preview-audio.wav  <- conformed WAV for non-browser codecs
|           \`-- ai/            <- transcripts, captions, scene cuts, ...
\`-- content/
    |-- <hash[0:2]>/<hash>/    <- content-addressable source dedup (reserved)
    |   |-- refs.json
    |   \`-- data.<ext>
    \`-- proxies/<proxyKey>/    <- shared proxies (keyed by content fingerprint)
        |-- proxy.mp4
        \`-- meta.json
\`\`\`

## Safe to edit?

Everything except media source bytes is safe to inspect. Editing
\`project.json\` externally works; FreeCut picks up changes on next load.

Binary caches (waveforms, decoded audio, filmstrips) are regeneratable -
delete them and the app will rebuild them on demand.

## Moving the workspace

You can move this folder to a new location - the app just needs you to
re-pick it via the "Reconnect" prompt on next launch.
`,z=e(`WorkspaceBootstrap`);async function B(e,t){let n=0;async function r(e){let t=[];for await(let n of e.values())t.push({name:n.name,kind:n.kind});for(let i of t){if(i.kind===`directory`){try{await r(await e.getDirectoryHandle(i.name,{create:!1}))}catch(e){z.debug(`sweepStrandedTmpFiles: subdir skipped`,{name:i.name,error:e})}continue}if(i.name.endsWith(`.tmp`))try{await e.removeEntry(i.name),n++}catch(e){z.debug(`sweepStrandedTmpFiles: remove failed`,{name:i.name,error:e})}}}for(let n of t)try{await r(await e.getDirectoryHandle(n,{create:!1}))}catch{}return n}var V=/^[hof]-/;async function H(e){let n=await l(e,t()),r=0;for(let i of n){if(i.kind!==`directory`||!V.test(i.name))continue;let n=i.name,o=n.slice(2),c=[...t(),n],d=[...t(),o];try{if(await s(e,d)){await u(e,c,{recursive:!0}),r++;continue}let t=await l(e,c),i=[],o=!0;for(let n of t){if(n.kind!==`file`)continue;let t=await a(e,[...c,n.name]).catch(()=>null);if(!t){o=!1;break}i.push({name:n.name,blob:t})}if(!o){z.warn(`stripProxyKeyPrefixes: aborting ${n} — unreadable file, leaving source intact`);continue}let f=!0,p=[];for(let t of i)try{await y(e,[...d,t.name],t.blob),p.push(t.name)}catch(e){z.warn(`stripProxyKeyPrefixes: write failed for ${n}/${t.name}`,e),f=!1;break}if(!f){for(let t of p)await u(e,[...d,t],{recursive:!1}).catch(()=>void 0);continue}await u(e,c,{recursive:!0}),r++}catch(e){z.warn(`stripProxyKeyPrefixes: failed to rename ${n}`,e)}}return r}async function U(e){if(!await s(e,[`README.md`]))try{await y(e,[r],R)}catch(e){z.warn(`Failed to write README.md`,e)}if(await s(e,[`.freecut-workspace.json`]))try{let t=await D(e);t.ran&&z.info(`Workspace migration finished`,{from:t.fromVersion,to:t.toVersion,filmstrips:t.filmstripMediaMoved,waveforms:t.waveformBinMoved,previewAudio:t.previewAudioMoved,proxies:t.proxiesMoved,thumbnailMetaRemoved:t.thumbnailMetaRemoved,projectThumbnailsFixed:t.projectThumbnailsFixed,errors:t.errors.length,durationMs:Math.round(t.durationMs)})}catch(e){z.warn(`Workspace migration failed`,e)}else{let t={schemaVersion:`2.0`,createdAt:Date.now()};try{await n(e,[p],t)}catch(e){z.warn(`Failed to write workspace marker`,e)}}try{let t=await H(e);t>0&&z.info(`Stripped source-type prefix from ${t} proxy folder(s)`)}catch(e){z.warn(`stripProxyKeyPrefixes failed`,e)}try{let t=await B(e,[d,_,v]);t>0&&z.info(`Swept ${t} stranded .tmp file(s) from prior crash`)}catch(e){z.warn(`sweepStrandedTmpFiles failed`,e)}}export{U as bootstrapWorkspace};