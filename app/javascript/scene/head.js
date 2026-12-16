/**
 * A head from a GLB file, ready to be read for heat: one unit tall, centred, facing +z.
 * Any scan works: without textures, normals or coordinates it is read by its form alone.
 * @author JuanFuent.es
 */
import { Box3, DataTexture, Group, NoColorSpace, RGBAFormat, ShaderMaterial, Vector3 } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module'
import vertexShader from './glsl/bust.vert.glsl'
import fragmentShader from './glsl/bust.frag.glsl'

const pixel = (...rgb) => {
    const texture = new DataTexture(new Uint8Array([...rgb, 255]), 1, 1, RGBAFormat)
    texture.needsUpdate = true
    return texture
}

export async function loadHead(url, uniforms) {
    const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url)
    const disposables = []
    const keep = (item) => { disposables.push(item); return item }

    scene.traverse((node) => {
        if (!node.isMesh) return
        const { map, normalMap } = [node.material].flat()[0]
        if (!node.geometry.attributes.normal) node.geometry.computeVertexNormals()
        if (map) {
            map.colorSpace = NoColorSpace
            map.needsUpdate = true
        }
        keep(node.geometry)
        node.material = keep(new ShaderMaterial({
            vertexShader,
            fragmentShader,
            uniforms: {
                ...uniforms,
                uAlbedo: { value: keep(map || pixel(166, 166, 166)) },
                uNormalMap: { value: keep(normalMap || pixel(128, 128, 255)) }
            }
        }))
        node.frustumCulled = false
    })

    const box = new Box3().setFromObject(scene)
    const size = box.getSize(new Vector3())
    if (!(size.y > 0)) throw new Error('The model is empty')
    const group = new Group()
    scene.position.sub(box.getCenter(new Vector3()))
    group.add(scene)
    group.scale.setScalar(1 / size.y)
    return { group, ratio: size.x / size.y, dispose: () => disposables.forEach((item) => item.dispose()) }
}
