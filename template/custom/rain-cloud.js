// A small dark rain cloud hanging over one spot, raining only there. Story use: "has": [{ "thing": "rain cloud", "hold": false }].
const DROPS = 70
export default {
  kind: 'thing',
  build({ T }) {
    const g = new T.Group(), grey = new T.MeshStandardMaterial({ color: '#7d8594', roughness: 0.9 }), dark = new T.MeshStandardMaterial({ color: '#5f6674', roughness: 0.9 })
    const cloud = new T.Group(); cloud.position.y = 10
    const puffs = [[0, 0, 0, 2.6], [-2.6, -0.3, 0.3, 2.0], [2.6, -0.2, -0.2, 2.1], [-1.2, 1.2, 0, 1.8], [1.4, 1.1, 0.4, 1.7], [0, -0.6, 1.2, 1.9]]
    puffs.forEach(([x, y, z, r], i) => { const m = new T.Mesh(new T.SphereGeometry(r, 18, 14), i % 2 ? dark : grey); m.position.set(x, y, z); cloud.add(m) })
    g.add(cloud)
    const blue = new T.MeshBasicMaterial({ color: '#9fd0ff', transparent: true, opacity: 0.85 }), geo = new T.BoxGeometry(0.07, 0.75, 0.07)
    for (let i = 0; i < DROPS; i++) {
      const d = new T.Mesh(geo, blue), a = (i * 2.399) % (Math.PI * 2), r = 0.4 + ((i * 53) % 37) / 37 * 3.6
      d.userData = { x: Math.cos(a) * r, z: Math.sin(a) * r * 0.7, off: ((i * 0.613) % 1) }
      g.add(d)
    }
    return g
  },
  update(g, { te }) {
    const cloud = g.children[0]; cloud.position.x = Math.sin(te * 1.3) * 0.15
    for (let i = 1; i < g.children.length; i++) {
      const d = g.children[i], u = d.userData, k = (te * 1.6 + u.off) % 1
      d.position.set(u.x, 9 - k * 9, u.z)
    }
  },
}
