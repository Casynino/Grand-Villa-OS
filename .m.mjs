import sharp from "sharp"; const S="/private/tmp/claude-501/s/292874987500/scratchpad/shots/"; const [out,w,...n]=process.argv.slice(2); const W=+w; const b=[];let x=0,H=0;
for(const f of n){const r=await sharp(S+f+".png").resize({width:W}).toBuffer({resolveWithObject:true});b.push({input:r.data,left:x,top:0});x+=W+12;H=Math.max(H,r.info.height)}
await sharp({create:{width:x,height:H,channels:3,background:"#888"}}).composite(b).jpeg({quality:80}).toFile(S+out+".jpg");
