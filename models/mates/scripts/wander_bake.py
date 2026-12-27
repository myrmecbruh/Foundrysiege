"""Bakes one wanderer: designs=wander_game.py extra=wander_bake.py looks=A res=2048 [dev=CPU]. drone_bake.py, and a picture of where the player's colour goes: the colour is baked with white and with black in its place.
Then wander_pack.py and make_wander.ps1 (Photoshop)."""
exec(compile(open(os.path.join(ROOT, 'drone/scripts/drone_bake.py'), encoding='utf-8').read().split('for what, spp in')[0], 'bake_head', 'exec'), globals())
swap = {k: (wear('b_'+k, '#000000', **a) if a is not None else plain('b_'+k, '#000000') if k == 'matel' else cloth_mat('b_'+k, '#000000')) for k, a in dict(mate=dict(chip=.6), mate_e=dict(steel='#b9bdbe', chip=.48), matel=None, clothm=None).items()}


def flat(ms, what):       # what a material has in one of its slots, as light
    for m in ms:
        nt = m.node_tree; o = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'); q = nt.nodes['Principled BSDF']; e = nt.nodes.get('EM') or nt.nodes.new('ShaderNodeEmission'); e.name = 'EM'
        for l in list(e.inputs[0].links): nt.links.remove(l)
        if what == 'glow': v = float(m.name in GLOW); e.inputs[0].default_value = (v, v, v, 1)
        else:
            s = q.inputs[dict(col='Base Color', rough='Roughness', metal='Metallic')[what]]
            if s.links: nt.links.new(s.links[0].from_socket, e.inputs[0])
            else: v = s.default_value; e.inputs[0].default_value = tuple(v) if what == 'col' else (v, v, v, 1)
        nt.links.new(e.outputs[0], o.inputs[0])


for what, spp in (('col', 16), ('rough', 8), ('metal', 8), ('glow', 4)): flat(used, what); bake(what, 'EMIT', spp, used)
flat(used, 'col'); flat(swap.values(), 'col')
for o in obs:
    for i, k in enumerate(ML):
        if k in swap: o.data.materials[i] = swap[k]
bake('dark', 'EMIT', 16, used+list(swap.values()))
bake('ao', 'AO', 64, used+list(swap.values()))
