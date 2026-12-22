#!/usr/bin/env bash
# STL + STEP + print-ready 3MF. Run check.sh first.
SC=${SOLIDCRAFT:-solidcraft-cli}; mkdir -p build/stl
node -e '
const fs=require("fs"),d=process.cwd().replace(/\\/g,"/"),P=["Lower frame","Upper frame","Lid","Door","Switch insert","Pi insert"],s=n=>({command:"file.export",params:{path:d+"/build/stl/"+n.replace(/ /g,"_")+".stl",bodies:[n]}});
fs.writeFileSync("build/x-rack.json",JSON.stringify({commands:[...P.map(s),{command:"file.export",params:{path:d+"/duorack.step",bodies:P}}]}));fs.writeFileSync("build/x-coupon.json",JSON.stringify({commands:["Test peg","Test pocket","Test keystone","Blank insert"].map(s)}))'
for n in rack coupon; do "$SC" run build/x-$n.json --in build/$n.sc >build/x-$n.txt 2>&1 || tail -c 500 build/x-$n.txt & done; wait
"$SC" exec --in build/rack.sc file.export '{"path":"../docs/duorack.glb"}' >/dev/null
"$SC" exec --in build/coupon.sc file.export '{"path":"build/coupon.glb"}' >/dev/null  # used by manual/build.mjs
node package.mjs
