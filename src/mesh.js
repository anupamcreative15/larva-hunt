import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const geometry=new Map,materials=new Map
function geo(key,make){if(!geometry.has(key))geometry.set(key,make());return geometry.get(key)}
export function mat(c){
 if(c?.isMaterial)return c
 if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}))
 return materials.get(c)
}
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
function add(root,shape,color,x,y,z,w,h,d){
 let m=new T.Mesh(shape,mat(color));m.position.set(x,y,z);m.scale.set(w,h,d);root.add(m);m.castShadow=m.receiveShadow=true;return m
}
export const box=(root,c,x,y,z,w,h,d,r=0)=>r?add(root,geo([w,h,d,r].join(','),()=>new RoundedBoxGeometry(w,h,d,2,r)),c,x,y,z,1,1,1):add(root,geo('box',()=>new T.BoxGeometry()),c,x,y,z,w,h,d)
export const ball=(root,c,x,y,z,w,h=w,d=w,n=12)=>add(root,geo('b'+n,()=>new T.SphereGeometry(1,n,Math.max(5,n/2))),c,x,y,z,w,h,d)
export const cyl=(root,c,x,y,z,r,h,b=r,n=20)=>add(root,geo('c'+n+':'+r/b,()=>new T.CylinderGeometry(r/b,1,1,n)),c,x,y,z,b,h,b)
export function ring(root,c,x,y,z,r,t,flat=true){
 const m=add(root,geo('r'+t/r,()=>new T.TorusGeometry(1,t/r,8,32)),c,x,y,z,r,r,r);if(flat)m.rotation.x=Math.PI/2;return m
}
export function rod(g,c,a,b,r,n=7){
 const u=new T.Vector3(...a),v=new T.Vector3(...b),p=u.clone().lerp(v,.5)
 let mesh=cyl(g,c,p.x,p.y,p.z,r,u.distanceTo(v),r,n)
 mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());return mesh
}
export function lights(scene){
 scene.add(new T.HemisphereLight(0xfff6ed,0xe3bb9f,1.77))
 const sun=new T.DirectionalLight(0xffe5ad,2.1);sun.position.set(-12,21,10);scene.add(sun);return sun
}