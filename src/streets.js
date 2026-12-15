// The SVG and the route finder share the same intersections, in map units.
export const origin = [120, 192]
export const initial = [480, 144]
const vertices = []
const edges = []
const cell = (x,y) => vertices.findIndex(([a,b]) => a===x && b===y)
for(let y=0; y<=384; y+=48){
  for(let x=0; x<=600; x+=60){
    if(x===300) continue
    vertices.push([x,y])
    edges.push([])
  }
}
function street(x,y,dx,dy){
  const a=cell(x,y), b=cell(x+dx,y+dy)
  if(a<0 || b<0)return
  const length=Math.hypot(dx,dy)
  edges[a].push([b,length])
  edges[b].push([a,length])
}
for(const [x,y] of vertices){
  street(x,y,60,0)
  street(x,y,0,48)
  if(x===240 && [48,192,336].includes(y))street(x,y,120,0)
  if((x<=180 && y===384-x*.8)||(x>=360 && y===528-x*.8))street(x,y,60,-48)
}

export function route(x,y){
  const source=cell(...origin)
  const cost=vertices.map(()=>Infinity)
  const prev=[]
  const open=new Set(vertices.keys())
  cost[source]=0
  let closest=Infinity, target=source
  // Keep the marker inside the rotated drawing and snap to the nearest street.
  for(const i of open){
    const [a,b]=vertices[i]
    const u=a-300, v=b-192
    if(i===source || Math.abs(u*.978+v*.208)>273 || Math.abs(v*.978-u*.208)>140)continue
    const distance=(a-x)**2+(b-y)**2
    if(distance<closest){closest=distance;target=i}
  }
  // Dijkstra on a small undirected street network, with diagonals and bridges.
  while(open.size){
    let node=-1
    for(const i of open)if(node===-1||cost[i]<cost[node])node=i
    if(node===target)break
    open.delete(node)
    for(const [other,length] of edges[node]){
      if(cost[other]>cost[node]+length){
        cost[other]=cost[node]+length
        prev[other]=node
      }
    }
  }
  const path=[]
  for(let i=target;i!==undefined;i=prev[i])path.unshift(vertices[i])
  return {
    path:'M'+path.join('L'),
    end:vertices[target],
    length:Math.round(cost[target]*2.5)+' m'
  }
}
