# Run in a clean, background Blender process. The gate faces -Y.
import bpy as b, math as m, os
b.ops.wm.read_factory_settings(use_empty=True)
def mat(name,c,metal=0):
 a=b.data.materials.new(name);a.diffuse_color=(*c,1);a.metallic=metal;a.roughness=.39;return a
stone=mat('Basalt',(.075,.10,.16))
light=mat('Lapis',(.14,.23,.31))
brass=mat('Orichalcum',(.68,.28,.05),.52)
gold=mat('Gilt',(1,.66,.2),.47)
aqua=mat('Rune',(.06,1,.8))
def finish(a,bevel=0):
 o=b.context.object;o.data.materials.append(a)
 if bevel:
  mod=o.modifiers.new('Cut','BEVEL');mod.width=bevel;mod.segments=2
 return o
def pillar(x,y,z,r,h,a,r2=None,n=8):
 b.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2==None else r2,depth=h,location=(x,y,z+h/2))
 return finish(a,.012)
for sign in (-1,1):
 for j in range(3):
  x=sign*(1.59+j*.44);y=.07*j
  for z,r,h,a in [(0,.47,.3,stone),(.3,.42,.08,brass),(.38,.38,.26,light),(.64,.36,.12,gold),(.76,.31,2.1,stone),(2.86,.34,.12,brass),(2.98,.39,.26,light),(3.24,.4,.1,gold),(3.34,.32,.27,stone)]:
   pillar(x,y,z,r,h,a)
  for i in (-1,1):
   pillar(x+.16*i,y-.24,.8,.035,2.02,brass)
  height=[1.1,2.24,1.63][j]
  pillar(x,y,3.61,.34,height,light,.04)
  pillar(x,y,3.61+height*.55,.185,height*.65,gold,.001)
  pillar(x,y-.34,1.25,.12,.59,aqua,0,4)
  pillar(x,y-.34,1.25,.12,-.35,brass,0,4)
for r,w,d,y,a,n in [(1.57,.68,.72,stone if False else 0,stone,15),(1.6,.43,.14,-.39,light,21),(1.32,.08,.16,-.48,gold,31),(1.91,.09,.12,-.34,brass,27),(1.48,.03,.08,-.5,gold,24)]:
 for i in range(n):
  theta=(i+.5)*m.pi/n
  b.ops.mesh.primitive_cube_add(size=1,location=(m.cos(theta)*r,y,3.04+m.sin(theta)*r),rotation=(0,-theta,0))
  o=b.context.object;o.dimensions=(w,d,2*(r-w*.46)*m.tan(m.pi/(2*n))*.99)
  b.ops.object.transform_apply(location=False,rotation=False,scale=True)
  finish(a,.017)
  if n==21:
   b.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.082,location=(m.cos(theta)*r,-.49,3.04+m.sin(theta)*r))
   finish(gold)
for r,y,a in [(.58,-.47,brass),(.45,-.55,stone),(.3,-.64,aqua)]:
 b.ops.mesh.primitive_cube_add(size=r,location=(0,y,4.85),rotation=(0,m.pi/4,0));finish(a,.03)
b.ops.object.select_all(action='SELECT')
b.ops.object.convert(target='MESH')
b.ops.object.join()
b.ops.export_scene.gltf(filepath=os.path.join(os.getcwd(),'threshold-v55.glb'),export_format='GLB')
