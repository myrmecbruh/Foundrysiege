# Look A as a hologram: the armour arrow's plates as thin light, bright rims, scan lines. H at rest, Hd dragging. usage: python3 holo.py OUT PX
import sys,math,bpy
src=open(__file__.replace('holo.py','cursor.py')).read().split("for l in 'ABC':")[0];exec(src)
def holo(n,c,fill,rim,lines=1):
    M=bpy.data.materials.new(n);M.use_nodes=True;t=M.node_tree;N=t.nodes;N.clear();L=t.links.new
    o=N.new('ShaderNodeOutputMaterial');mx=N.new('ShaderNodeMixShader');tr=N.new('ShaderNodeBsdfTransparent');em=N.new('ShaderNodeEmission')
    em.inputs[0].default_value=(*c,1);g=N.new('ShaderNodeNewGeometry');s=N.new('ShaderNodeSeparateXYZ');L(g.outputs['Normal'],s.inputs[0])
    e=N.new('ShaderNodeMapRange');e.inputs[1].default_value=.98;e.inputs[2].default_value=.75;e.inputs[3].default_value=fill;e.inputs[4].default_value=rim;L(s.outputs['Z'],e.inputs[0])
    f=e.outputs[0]
    if lines:
        p=N.new('ShaderNodeSeparateXYZ');L(g.outputs['Position'],p.inputs[0]);k=N.new('ShaderNodeMath');k.operation='MULTIPLY';k.inputs[1].default_value=2*math.pi/.34;L(p.outputs['Y'],k.inputs[0])
        q=N.new('ShaderNodeMath');q.operation='SINE';L(k.outputs[0],q.inputs[0]);r=N.new('ShaderNodeMapRange');r.inputs[1].default_value=-.35;r.inputs[2].default_value=.35;r.inputs[3].default_value=.12;r.inputs[4].default_value=1;L(q.outputs[0],r.inputs[0])
        w=N.new('ShaderNodeMath');w.operation='MULTIPLY';L(f,w.inputs[0]);L(r.outputs[0],w.inputs[1]);x=N.new('ShaderNodeMath');x.operation='MAXIMUM';L(w.outputs[0],x.inputs[0])
        y=N.new('ShaderNodeMath');y.operation='SUBTRACT';y.inputs[1].default_value=.25;L(e.outputs[0],y.inputs[0]);L(y.outputs[0],x.inputs[1]);f=x.outputs[0]
    L(f,mx.inputs[0]);L(tr.outputs[0],mx.inputs[1]);L(em.outputs[0],mx.inputs[2]);L(mx.outputs[0],o.inputs[0]);return M
_mat,_plate=mat,plate
for drag in(0,1):
    col=(1,.38,.03) if drag else (.06,.7,1);hot=(1,.85,.45) if drag else (.6,.96,1)
    def mat(n,*a):return holo(n,hot if n in('orange','steel_') else col,{'steel':.2,'orange':.85,'dark':.13,'edge':.22}.get(n,.3),1,n=='steel')
    _s=scene;S0=bpy.context
    scene('A',drag)
    import os;a='A'+('d' if drag else '')
    os.replace(f'{OUT}/{a}.png',f"{OUT}/H{'d' if drag else ''}.png")
