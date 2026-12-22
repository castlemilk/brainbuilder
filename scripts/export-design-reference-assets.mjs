import fs from "node:fs";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const out=path.join(root,"packages/design-system/assets/reference-v1");
const tokens=JSON.parse(fs.readFileSync(path.join(root,"packages/design-system/src/tokens.json"),"utf8"));
fs.mkdirSync(out,{recursive:true});
const escape=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
const fonts=[['Display','Fraunces-Variable.ttf'],['Body','Outfit-Variable.ttf']].map(([name,file])=>`@font-face{font-family:${name};src:url(data:font/ttf;base64,${fs.readFileSync(path.join(root,'apps/web/public/fonts',file)).toString('base64')})}`).join('');
const text=(x,y,s,size=24,fill=tokens.color.light.ink,family="Body",weight=400)=>`<text x="${x}" y="${y}" fill="${fill}" font-family="${family}" font-size="${size}" font-weight="${weight}">${escape(s)}</text>`;
const rect=(x,y,w,h,fill,r=0,stroke="none")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
const fontLicenses=["Fraunces-OFL.txt","Outfit-OFL.txt"].map(file=>fs.readFileSync(path.join(root,"apps/web/public/fonts",file),"utf8")).join("\n\n");
const svg=(title,body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="1680" height="1200" viewBox="0 0 1680 1200" role="img" aria-labelledby="title"><title id="title">${escape(title)}</title><metadata id="font-licenses">${escape(fontLicenses)}</metadata><style>${fonts}</style>${body}</svg>`;

let body=rect(0,0,1680,1200,tokens.color.light.canvas)+text(64,92,"Type, space and semantic color",46,tokens.color.light.ink,"Display",600)+text(64,136,"Brainbuilder · Reference sheet · Existing shared tokens",23,tokens.color.light.muted);
for(const [index,mode] of ['light','dark'].entries()){
 const t=tokens.color[mode],x=64+index*792;
 body+=rect(x,184,760,950,t.canvas,16,t.divider)+text(x+32,238,mode==='light'?'Paper and sage':'Evergreen after dark',32,t.ink,"Display",600);
 body+=text(x+32,295,"Make room for the idea.",42,t.ink,"Display",600)+text(x+32,340,"Readable explanations. Quiet, deliberate controls.",23,t.muted);
 for(const [i,key] of ['canvas','surface','ink','muted','boundary','selection','action','onAction','success','successSurface','danger','dangerSurface'].entries()){
  const col=i%3,row=Math.floor(i/3),sx=x+32+col*232,sy=380+row*112;
  body+=rect(sx,sy,208,46,t[key],4,t.boundary)+text(sx,sy+75,key,19,t.ink)+text(sx,sy+99,t[key],17,t.muted);
 }
 body+=text(x+32,892,"Space: 4 / 8 / 12 / 16 / 24 / 32 / 48",23,t.ink);
 body+=text(x+32,938,"Controls: 48 minimum / 52 primary",23,t.ink);
 body+=text(x+32,984,"Corners: 4 details / 12 controls / 16 task surfaces",23,t.ink);
 body+=text(x+32,1030,"Motion: 160ms feedback / 240ms settling",23,t.ink);
 body+=text(x+32,1080,"Native: retain growing text and system appearance.",21,t.muted);
}
fs.writeFileSync(path.join(out,"style-foundations.svg"),svg("Brainbuilder type, spacing and semantic color reference",body));

body=rect(0,0,1680,1200,tokens.color.light.canvas)+text(64,92,"Answer states with a reason",46,tokens.color.light.ink,"Display",600)+text(64,136,"Static component references · Selection is separate from assessment",23,tokens.color.light.muted);
for(const [index,mode] of ['light','dark'].entries()){
 const t=tokens.color[mode],x=64+index*792;
 body+=rect(x,184,760,950,t.canvas,16,t.divider)+text(x+32,238,mode==='light'?'Daylight':'Dark appearance',32,t.ink,"Display",600);
 const states=[['Available',false,false],['Selected',true,false],['Unavailable',false,true]];
 for(const [i,[label,selected,disabled]] of states.entries()){
  const y=278+i*152,ink=disabled?t.muted:t.ink;
  body+=text(x+32,y,label,22,t.muted)+rect(x+32,y+18,696,102,selected?t.selection:t.surface,12,selected?t.action:t.boundary);
  body+=`<circle cx="${x+62}" cy="${y+53}" r="12" fill="none" stroke="${t.boundary}" stroke-width="2"/>`;
  if(selected)body+=`<circle cx="${x+62}" cy="${y+53}" r="6" fill="${t.action}"/>`;
  body+=text(x+88,y+58,"2, 4, 6 and 8",25,ink,"Body",600)+text(x+88,y+94,"The midpoint and every value before it.",21,disabled?t.muted:t.muted);
 }
 for(const [i,[title,detail,kind]] of [['That’s the half to exclude','Every value through 8 is smaller than target 14.','success'],['Keep the target in the window','Discarding the upper half would remove 14 itself.','danger']].entries()){
  const y=774+i*140;body+=rect(x+32,y,696,116,t[kind+'Surface'],12)+text(x+52,y+42,title,26,t[kind],"Body",600)+text(x+52,y+83,detail,22,t[kind]);
 }
 body+=text(x+32,1100,"Assessment follows an explicit Check answer action.",21,t.muted);
}
fs.writeFileSync(path.join(out,"component-states.svg"),svg("Brainbuilder answer selection and feedback states",body));
for(const file of ["Fraunces-OFL.txt","Outfit-OFL.txt"])fs.copyFileSync(path.join(root,"apps/web/public/fonts",file),path.join(out,file));
const descriptions={
 "README.md":{role:"asset usage and platform guidance"},
 "Fraunces-OFL.txt":{role:"embedded display font license"},
 "Outfit-OFL.txt":{role:"embedded body font license"},
 "composition-reference.png":{role:"imagegen direction study",alpha:false},
 "learning-folio.png":{role:"editorial artwork; focus metaphor",alpha:true},
 "connected-study.png":{role:"editorial artwork; sequence metaphor",alpha:true},
 "component-states.svg":{role:"deterministic static answer-state reference"},
 "style-foundations.svg":{role:"deterministic token reference"},
 "prompts.json":{role:"exact built-in imagegen prompts and refinement prompts"},
};
const assets=Object.entries(descriptions).map(([file,metadata])=>{
 const bytes=fs.readFileSync(path.join(out,file));
 return {file,...metadata,bytes:bytes.length,sha256:crypto.createHash("sha256").update(bytes).digest("hex"),...(file.endsWith(".png")?{width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20)}:{})};
});
fs.writeFileSync(path.join(out,"manifest.json"),JSON.stringify({version:1,source:"packages/design-system/assets/reference-v1",scope:"reference assets; no learner records",assets},null,2)+"\n");
const publicDir=path.join(root,"apps/web/public/design-assets/reference-v1");fs.mkdirSync(publicDir,{recursive:true});
for(const file of [...Object.keys(descriptions),"manifest.json"])fs.copyFileSync(path.join(out,file),path.join(publicDir,file));
const zipPath=path.join(root,"apps/web/public/design-assets/brainbuilder-reference-v1.zip");fs.rmSync(zipPath,{force:true});execFileSync("/usr/bin/zip",["-q","-X",zipPath,...Object.keys(descriptions),"manifest.json"],{cwd:out});
console.log("Exported two portable SVGs, synchronized the shared asset pack and built its ZIP.");
