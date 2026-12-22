#!/usr/bin/env bash
# Builds the rack in nine situations ("plugs" = every cable plugged in, "slots" = the blank insert in all five slots) plus the coupon, and looks for bodies that overlap. Needs solidcraft-cli.
SC=${SOLIDCRAFT:-solidcraft-cli}; mkdir -p build
node rack.mjs; node rack.mjs name=lift lift=1.6; node rack.mjs name=liftout lift=1.6 out=60; node rack.mjs name=tall tall=1; node rack.mjs name=liftswitch liftswitch=1.7; node rack.mjs name=plugs plugs=1; node rack.mjs name=slots slots=1; node rack.mjs name=slotslift slots=1 liftswitch=1.7
for n in rack coupon lift liftout tall liftswitch plugs slots slotslift; do mv $n.json build/; ( cd build; "$SC" run $n.json --save $n.sc >$n.txt 2>&1 || { echo "FAIL $n $(tail -c 600 $n.txt)"; exit 1; }
  "$SC" exec --in $n.sc inspect.interference '{"budget_s":100}' >i-$n.json 2>/dev/null
  case $n in rack|coupon) "$SC" eval $n.sc >e-$n.json 2>/dev/null;; esac ) & done; wait
node -e '
const fs=require("fs"),j=f=>{const d=JSON.parse(fs.readFileSync("build/"+f));return d.result||d};
for(const n of ["rack","coupon","lift","liftout","tall","liftswitch","plugs","slots","slotslift"]){const r=j("i-"+n+".json");console.log(n.padEnd(10),"overlaps",r.count,"unchecked",(r.unchecked||[]).length,"truncated",r.truncated);for(const x of r.interferences.slice(0,12))console.log("   ",x.a?.name??x.a,"|",x.b?.name??x.b,(x.volume_mm3??0).toFixed(1),"mm3")}
for(const n of ["rack","coupon"])for(const x of j("e-"+n+".json").bodies.filter(x=>!/^(REF|M4)/.test(x.name)))console.log(x.name.padEnd(16),(x.volume_mm3/1000).toFixed(1).padStart(6),"cm3 closed",x.closed,"shells",x.kernel.shells,x.bbox.max.map((v,i)=>(v-x.bbox.min[i]).toFixed(1)).join(" x "))'
