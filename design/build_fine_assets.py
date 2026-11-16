"""Reproducible Blender asset source. Coordinates: web X,Y(up),Z -> Blender X,-Z,Y."""
import bpy, math, random, os, json
from mathutils import Vector
random.seed(41)
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.path.join(ROOT,'web','public','models'); os.makedirs(OUT,exist_ok=True)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
def point(p): return (p[0],-p[2],p[1])
def material(name,color,rough=.65,metal=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;return m
def textured(name,base,kind):
 m=material(name,base);n=512;im=bpy.data.images.new(name+'_basecolor',n,n);normal=bpy.data.images.new(name+'_normal',n,n);rough=bpy.data.images.new(name+'_roughness',n,n);pix=[];norm=[];rp=[]
 def h(x,y):
  if kind=='wood': return .5+.19*math.sin(x*.13+math.sin(y*.031)*4)+.08*math.sin(x*.83+math.sin(y*.06)*2)
  return .5+.14*math.sin(x*.19+math.sin(y*.12)*2)*math.sin(y*.23)+.08*math.sin(x*1.9+y*.7)
 for y in range(n):
  for x in range(n):
   v=h(x,y);noise=random.random()*.018;pix.extend([max(0,min(1,c*(.88+v*.22)+noise)) for c in base]+[1]);strength=.065 if kind=='wood' else .045;dx=(h(x+1,y)-h(x-1,y))*strength;dy=(h(x,y+1)-h(x,y-1))*strength;norm.extend([.5-dx,.5-dy,1,1]);r=.65+v*.18;rp.extend([r,r,r,1])
 for image,data in [(im,pix),(normal,norm),(rough,rp)]:image.pixels.foreach_set(data);image.pack()
 normal.colorspace_settings.name='Non-Color';rough.colorspace_settings.name='Non-Color';nodes=m.node_tree.nodes;links=m.node_tree.links;p=nodes.get('Principled BSDF')
 for image,inputname in [(im,'Base Color'),(rough,'Roughness')]:t=nodes.new('ShaderNodeTexImage');t.image=image;links.new(t.outputs['Color'],p.inputs[inputname])
 t=nodes.new('ShaderNodeTexImage');t.image=normal;nm=nodes.new('ShaderNodeNormalMap');links.new(t.outputs['Color'],nm.inputs['Color']);links.new(nm.outputs['Normal'],p.inputs['Normal']);return m
wood=textured('Painted_cinnabar_wood',(.37,.10,.052),'wood');bark=textured('Bark',(.26,.18,.09),'wood');stone=textured('Limestone',(.52,.49,.39),'stone');tile=textured('Glazed_grey_green_tiles',(.27,.36,.34),'stone');gold=material('Aged_gold',(.60,.35,.075),.27,.8);dark=material('Mortar',(.15,.18,.13));soil=textured('Earth',(.32,.23,.12),'stone')
leafm=[material('Foliage_'+str(i),(.10+i*.021,.22+i*.027,.045+i*.009),.78) for i in range(6)]
petals=[material('Petal_'+str(i),(.63+i*.037,.17+i*.035,.28+i*.035),.5) for i in range(5)]
def finish(o,name,mat):o.name=name;o.data.materials.clear();o.data.materials.append(mat);return o
def box(name,p,s,mat,bevel=.015):
 bpy.ops.mesh.primitive_cube_add(size=1,location=point(p));o=finish(bpy.context.object,name,mat);o.scale=(s[0],s[2],s[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if bevel:mod=o.modifiers.new('Edge_softening','BEVEL');mod.width=bevel;mod.segments=2;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier=mod.name)
 return o
def sphere(name,p,s,mat):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,location=point(p));o=finish(bpy.context.object,name,mat);o.scale=(s[0],s[2],s[1]);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 for f in o.data.polygons:f.use_smooth=True
 return o
def tube(name,pts,r,mat):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=2;s=c.splines.new('POLY');s.points.add(len(pts)-1)
 for q,p in zip(s.points,pts):q.co=(*point(p),1)
 o=bpy.data.objects.new(name,c);bpy.context.collection.objects.link(o);o.data.materials.append(mat);return o
def branch(a,b,r):
 mid=tuple((x+y)/2 for x,y in zip(a,b));return tube('Branch',[a,mid,b],r,bark)
def tree(x,z,pink=False):
 branch((x,0,z),(x+.08,2.55,z),.12);tips=[]
 for i in range(12):
  a=i*2.4;end=(x+math.cos(a)*(.6+i%3*.18),1.5+(i%4)*.28,z+math.sin(a)*(.5+i%3*.1));branch((x+.03,.7+i*.085,z),end,.045-i*.0018);tips.append(end)
 verts=[];faces=[];mids=[]
 for i in range(1800 if not pink else 1200):
  c=tips[i%len(tips)];a=random.random()*math.tau;r=random.random()**.5*.48;p=Vector((c[0]+math.cos(a)*r,c[1]+random.uniform(-.2,.3),c[2]+math.sin(a)*r));angle=random.random()*math.tau;length=random.uniform(.075,.14);width=length*.46;forward=Vector((math.cos(angle)*length,random.uniform(-.03,.04),math.sin(angle)*length));side=Vector((-math.sin(angle)*width,.018,math.cos(angle)*width));off=len(verts)
  for v in [p-forward,p-side,p+Vector((0,.025,0)),p+side,p+forward]:verts.append(point(v))
  faces.extend([(off,off+1,off+2),(off+1,off+4,off+2),(off+4,off+3,off+2),(off+3,off,off+2)]);mids.extend([i%5 if pink else i%6]*4)
 mesh=bpy.data.meshes.new('Leaf_clusters');mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new('Flowering_tree' if pink else 'Broadleaf_tree',mesh);bpy.context.collection.objects.link(o)
 for m in petals if pink else leafm:o.data.materials.append(m)
 for f,idx in zip(mesh.polygons,mids):f.material_index=idx
def roof_patch(name,pts,mat):
 verts=[];faces=[];n=4
 for j in range(n+1):
  for i in range(n+1):
   u=i/n;v=j/n
   p=tuple((1-v)*((1-u)*pts[0][k]+u*pts[1][k])+v*((1-u)*pts[3][k]+u*pts[2][k]) for k in range(3))
   p=(p[0],p[1]+.018*math.cos(u*math.tau)+.008*(1-v),p[2]);verts.append(point(p))
 for j in range(n):
  for i in range(n):
   a=j*(n+1)+i;faces.append((a+n+1,a+n+2,a+1,a))
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);o.data.materials.append(mat)
 uv=mesh.uv_layers.new()
 for poly in mesh.polygons:
  for k in poly.loop_indices:
   idx=mesh.loops[k].vertex_index;uv.data[k].uv=(idx%(n+1)/n,idx//(n+1)/n)
 so=o.modifiers.new('Tile_thickness','SOLIDIFY');so.thickness=.018;return o
def pavilion():
 cx,cz=-1.8,-1.5
 box('Pavilion_foundation',(cx,.15,cz),(2.7,.3,2.6),stone,.06)
 for i in range(3):box('Stair',(cx,.06+i*.065,cz+1.65-i*.18),(1.25,.12,.4),stone,.025)
 for x in [-1,1]:
  for z in [-1,1]:
   box('Column_plinth',(cx+x,.35,cz+z),(.29,.3,.29),stone,.035);box('Red_column',(cx+x,1.4,cz+z),(.14,2,.14),wood,.025)
   for j in range(3):box('Dougong_bracket',(cx+x,2.15+j*.1,cz+z),(.28+j*.12,.09,.25),wood,.01)
 for z in [-1,1]:
  box('Cross_beam',(cx,2.4,cz+z),(2.4,.18,.17),wood)
  if z==-1:
   for j in range(19):box('Lattice_spindle',(cx-.95+j*.105,.69,cz+z),(.035,.65,.035),wood,.005)
   for y in [.4,.98]:box('Balustrade',(cx,y,cz+z),(2.05,.07,.07),wood)
 for x in [-1,1]:
  for j in range(19):box('Lattice_spindle',(cx+x,.69,cz-.95+j*.105),(.035,.65,.035),wood,.005)
  for y in [.4,.98]:box('Balustrade',(cx+x,y,cz),( .07,.07,2.05),wood)
 def roof(u,r,a):
  x=u*r*1.6;z=r*1.6;return(cx+x*math.cos(a)-z*math.sin(a),3.42-1.0*r**.65+.22*(abs(u)*r)**6,cz+x*math.sin(a)+z*math.cos(a))
 for side in range(4):
  a=side*math.pi/2
  for row in range(10):
   for col in range(22):
    r=.08+row*.092;u=-1+col/11;roof_patch('Individual_roof_tile',[roof(u,r,a),roof(u+.091,r,a),roof(u+.091,r+.105,a),roof(u,r+.105,a)],tile)
  tube('Eave_edge',[roof(-1+i/20,1,a) for i in range(41)],.045,tile)
  tube('Raised_corner_ridge',[roof(1,.05+i/24,a) for i in range(24)],.045,gold)
 sphere('Roof_finial',(cx,3.6,cz),(.12,.19,.12),gold)
 # Connected corridor with actual tile rows.
 for x in [-.65,.4,1.45,2.5]:
  for z in [-2.92,-2.16]:box('Corridor_column',(x,1.08,z),(.1,1.95,.1),wood)
 box('Corridor_base',(.9,.12,-2.55),(3.8,.24,1.2),stone,.025)
 for z in [-2.95,-2.15]:
  for y in [.45,.9,1.95]:box('Corridor_rail',(.9,y,z),(3.6,.065,.07),wood)
  for j in range(34):box('Corridor_spindle',(-.8+j*.105,.68,z),(.025,.45,.025),wood,.003)
 for col in range(34):
  for side in [-1,1]:
   for row in range(5):
    x=-1+col*.115;r=row*.15;h=lambda q:2.32-.45*q+.18*q*q
    roof_patch('Corridor_tile',[(x,h(r),-2.55+side*r),(x+.12,h(r),-2.55+side*r),(x+.12,h(r+.17),-2.55+side*(r+.17)),(x,h(r+.17),-2.55+side*(r+.17))],tile)
def rockery():
 o=sphere('Taihu_stone',(2.75,.95,-.4),(.60,1.1,.48),stone)
 for i,p in enumerate([(2.63,.65,-.4),(2.93,1.05,-.4),(2.64,1.5,-.4)]):
  cutter=sphere('Cutter',p,(.17,.20,.8),stone);bpy.context.view_layer.objects.active=o;mod=o.modifiers.new('Natural_through_hole','BOOLEAN');mod.operation='DIFFERENCE';mod.object=cutter;bpy.ops.object.modifier_apply(modifier=mod.name);bpy.data.objects.remove(cutter,do_unlink=True)
 for i in range(8):sphere('Rockery_base',(2.75+math.sin(i*2.4)*.5,.2+(i%3)*.11,-.4+math.cos(i*2.4)*.4),(.22,.3,.25),stone)
def export(name,merge=True):
 # Curves, bevels and solidify are resolved by the glTF exporter.
 bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'design',name+'.blend'))
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.convert(target='MESH')
 batches={}
 for o in list(bpy.context.scene.objects):
  if merge and o.type=='MESH':batches.setdefault(tuple(m.name for m in o.data.materials),[]).append(o)
 for objects in batches.values():
  bpy.ops.object.select_all(action='DESELECT')
  for o in objects:o.select_set(True)
  bpy.context.view_layer.objects.active=objects[0]
  if len(objects)>1:bpy.ops.object.join()
 bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,name+'.glb'),export_format='GLB',export_apply=True,export_yup=True)
def plant(x,z,size=1,flower=False,white=False):
 for i in range(10):
  a=i*2.4;r=.13+(i%3)*.035;y=.12+(i%3)*.025
  pts=[(x,0.04,z),(x+math.cos(a-.4)*r,y,z+math.sin(a-.4)*r),(x+math.cos(a)*r*1.9,y*.75,z+math.sin(a)*r*1.9),(x+math.cos(a+.4)*r,y,z+math.sin(a+.4)*r)]
  mesh=bpy.data.meshes.new('Sculpted_leaf');mesh.from_pydata([point(p) for p in pts],[],[(0,1,2),(0,2,3)]);mesh.update();o=bpy.data.objects.new('Groundcover_leaf',mesh);bpy.context.collection.objects.link(o);o.data.materials.append(leafm[i%6])
 if not flower:return
 white_mat=material('Ivory_petals',(.82,.76,.57),.5) if white else None
 for row in range(4):
  for petal in range(10):
   a=petal*math.tau/10+row*.3;verts=[];faces=[];N=5;rad=(.12+row*.05)*size
   for j in range(N+1):
    t=j/N
    for i in range(N+1):
     u=i/N*2-1;r=rad*(.35+t*.8);width=math.sin(t*math.pi*.8)*rad*.7*u
     px=x+math.cos(a)*r-math.sin(a)*width;pz=z+math.sin(a)*r+math.cos(a)*width;py=.26*size+(.14-row*.02)*size+math.sin(t*math.pi)*.085*size+u*u*.035*size-t*.05*size
     verts.append(point((px,py,pz)))
   for j in range(N):
    for i in range(N):
     n=j*(N+1)+i;faces.append((n,n+1,n+N+2,n+N+1))
   mesh=bpy.data.meshes.new('Curved_peony_petal');mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new('Peony_petal',mesh);bpy.context.collection.objects.link(o);o.data.materials.append(white_mat if white else petals[(row+petal)%5])
   for f in mesh.polygons:f.use_smooth=True
 sphere('Peony_pollen',(x,.42*size,z),(.06*size,.025,.06*size),gold)
pavilion();tree(-3.3,-.6,True);tree(-2.8,-3.2,True);tree(3.35,-1.6,True);tree(1.1,-3.4);rockery()
for i in range(110):
 a=i*2.4;r=3.3+i%4*.13;x=math.cos(a)*r;z=math.sin(a)*r
 if z>3.2 and abs(x)<1.15:continue
 plant(x,z)
for i,(x,z,size) in enumerate([(-2.8,2.3,1.4),(-2.1,2.7,.9),(-3,1.5,.8),(1,3.1,1),(1.8,3.25,.8),(2.8,2.8,.7),(3.2,.2,.7),(-2.4,.9,.6)]):plant(x,z,size,True,i%3==1)
export('fine-garden-v1')
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
blue=material('Turquoise_enamel',(.025,.32,.39),.21,.22);navy=material('Blue_enamel',(.028,.13,.31),.24,.18);cream=material('Warm_enamel',(.83,.76,.57),.24,.1);red_enamel=material('Vermilion_enamel',(.57,.11,.045),.22,.18);eye=material('Obsidian_eye',(.012,.021,.016),.12);highlight=material('Eye_glint',(.9,.95,.86),.12)
for m in [blue,navy,red_enamel,cream]:m.node_tree.nodes.get('Principled BSDF').inputs['Coat Weight'].default_value=.6
parts=[sphere('Body',(0,.68,-.07),(.45,.45,.67),blue),sphere('Chest',(0,.86,.40),(.30,.36,.30),blue),sphere('Neck',(0,1.04,.48),(.25,.31,.23),blue),sphere('Head',(0,1.20,.61),(.27,.25,.29),blue),sphere('Muzzle',(0,1.08,.83),(.22,.14,.23),blue)]
bpy.ops.object.select_all(action='DESELECT')
for o in parts:o.select_set(True)
bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();body=bpy.context.object;body.name='Sculpted_enamel_body';remesh=body.modifiers.new('Unified_anatomy','REMESH');remesh.mode='VOXEL';remesh.voxel_size=.025;bpy.ops.object.modifier_apply(modifier=remesh.name);smooth=body.modifiers.new('Sculpt_smoothing','SMOOTH');smooth.factor=.8;smooth.iterations=5;bpy.ops.object.modifier_apply(modifier=smooth.name)
for p in body.data.polygons:p.use_smooth=True
# Gold cloisonne lattice follows the ellipsoidal torso surface.
for lat in range(1,11):
 a=-math.pi/2+lat/11*math.pi
 tube('Raised_gold_latitude',[(.455*math.cos(a)*math.cos(t/64*math.tau),.68+.454*math.sin(a),-.07+.675*math.cos(a)*math.sin(t/64*math.tau)) for t in range(65)],.006,gold)
for lon in range(24):
 a=lon/24*math.tau;tube('Raised_gold_longitude',[(.455*math.cos(t/32*math.pi-math.pi/2)*math.cos(a),.68+.454*math.sin(t/32*math.pi-math.pi/2),-.07+.675*math.cos(t/32*math.pi-math.pi/2)*math.sin(a)) for t in range(33)],.006,gold)
for side in [-1,1]:
 horn=tube('Spiral_gold_horn',[(side*(.28+i*.0003),1.31+math.cos(-.8+i/80*math.pi*1.85)*(.29-i/80*.19),.48+math.sin(-.8+i/80*math.pi*1.85)*(.29-i/80*.19)) for i in range(81)],.09,gold)
 for i,p in enumerate(horn.data.splines[0].points):p.radius=1-i/80*.86
 sphere('Ear',(side*.34,1.2,.64),(.15,.055,.075),blue);sphere('Ear_inner',(side*.35,1.22,.67),(.09,.018,.035),gold)
 sphere('Golden_eyelid',(side*.185,1.23,.81),(.059,.063,.027),gold);sphere('Eye',(side*.185,1.23,.835),(.036,.042,.021),eye);sphere('Glint',(side*.175,1.247,.851),(.009,.012,.006),highlight)
 sphere('Red_medallion',(side*.452,.7,-.06),(.022,.255,.255),red_enamel);sphere('Turquoise_medallion',(side*.477,.7,-.06),(.013,.202,.202),blue)
 for rad in [.258,.212]:tube('Medallion_gold_border',[(side*.495,.7+math.cos(i/64*math.tau)*rad,-.06+math.sin(i/64*math.tau)*rad) for i in range(65)],.009,gold)
 for j in range(3):
  a=j*math.tau/3
  pts=[]
  for i in range(60):
   r=.105-i*.0014;u=.055+math.cos(i*.13)*r;v=.04+math.sin(i*.13)*r;pts.append((side*.505,.7+u*math.cos(a)-v*math.sin(a),-.06+u*math.sin(a)+v*math.cos(a)))
  tube('Spiral_medallion',pts,.009,gold)
 tube('Forehead_gold_scroll',[(side*(.085+math.cos(i*.14)*(.065-i*.001)),1.30+math.sin(i*.14)*(.065-i*.001),.83) for i in range(50)],.006,gold)
 sphere('Nostril',(side*.07,1.08,1.035),(.019,.012,.009),eye)
tube('Mouth',[(-.13,1.025,.98),(0,1.005,1.045),(.13,1.025,.98)],.005,eye)
for i,(x,z) in enumerate([(-.27,-.4),(.27,-.4),(-.27,.36),(.27,.36)]):
 before=set(bpy.context.scene.objects);sphere('Upper_leg',(x,.38,z),(.10,.19,.11),blue);sphere('Ankle',(x,.19,z),(.075,.15,.075),navy);sphere('Cloven_hoof',(x,.065,z+.02),(.10,.065,.12),gold);tube('Hoof_split',[(x,.045,z+.13),(x,.1,z+.1)],.005,eye)
 e=bpy.data.objects.new('Leg_'+str(i),None);bpy.context.collection.objects.link(e);e.location=point((x,.4,z));bpy.context.view_layer.update()
 for obj in set(bpy.context.scene.objects)-before-{e}:obj.parent=e;obj.matrix_parent_inverse=e.matrix_world.inverted()
sphere('Tail',(0,.78,-.73),(.09,.13,.11),blue);export('hero-sheep-v1',False)
print('ASSET_BUILD_COMPLETE')
