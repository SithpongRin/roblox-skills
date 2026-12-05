import React, {useEffect, useLayoutEffect, useMemo} from 'react';
import {useFrame, useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {FullScreenQuad, Pass} from 'three/examples/jsm/postprocessing/Pass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

/** Focus distance (world units) and blur strength, written by the camera rig every frame. */
export const lens = {focus: 10, blur: 1};

/**
 * Renders the scene with a depth texture, then blurs by distance from the focus plane.
 * Only opaque meshes write depth, so glow sprites and light cones never break the blur.
 */
class DofPass extends Pass {
  rt: THREE.WebGLRenderTarget;
  mat: THREE.ShaderMaterial;
  quad: FullScreenQuad;
  constructor(private scene: THREE.Scene, private camera: THREE.PerspectiveCamera, w: number, h: number) {
    super();
    this.rt = new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(w, h)});
    this.mat = new THREE.ShaderMaterial({
      uniforms: {
        tColor: {value: this.rt.texture}, tDepth: {value: this.rt.depthTexture}, px: {value: new THREE.Vector2(1 / w, 1 / h)},
        near: {value: 0.3}, far: {value: 500}, focus: {value: 10}, maxR: {value: h * 0.0085},
      },
      vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `
        varying vec2 vUv; uniform sampler2D tColor; uniform sampler2D tDepth; uniform vec2 px;
        uniform float near, far, focus, maxR;
        float dist(vec2 uv){float z=texture2D(tDepth,uv).x; return (near*far)/(far-z*(far-near));}
        float coc(float d){float s=(d-focus)/d; s=sign(s)*max(abs(s)-0.12,0.); return clamp(abs(s)*1.9,0.,1.)*maxR;}
        void main(){
          float d0=dist(vUv); float r0=coc(d0);
          vec3 sum=texture2D(tColor,vUv).rgb; float w=1.;
          for(int i=1;i<48;i++){
            float a=float(i)*2.39996; float r=sqrt(float(i)/48.)*maxR;
            vec2 uv=vUv+vec2(cos(a),sin(a))*r*px;
            float d=dist(uv); float c=coc(d);
            if(d>d0) c=min(c,r0*1.6);                 // blurry background never bleeds over a sharp subject
            float k=smoothstep(r-1.5,r+1.5,c);
            sum+=mix(sum/w,texture2D(tColor,uv).rgb,k); w+=1.;
          }
          gl_FragColor=vec4(sum/w,1.);
        }`,
      depthTest: false,
      depthWrite: false,
    });
    this.quad = new FullScreenQuad(this.mat);
  }
  render(renderer: THREE.WebGLRenderer, writeBuffer: THREE.WebGLRenderTarget) {
    renderer.setRenderTarget(this.rt);
    renderer.clear();
    renderer.render(this.scene, this.camera);
    this.mat.uniforms.focus.value = lens.focus;
    this.mat.uniforms.maxR.value = this.rt.height * 0.0085 * lens.blur;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this.quad.render(renderer);
  }
  dispose() {
    this.rt.dispose();
    this.mat.dispose();
    this.quad.dispose();
  }
}

export const Post: React.FC = () => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);

  // soft studio reflections so plastic and balloons look glossy
  // (layout effect: it must be in place before the first frame is drawn)
  useLayoutEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.12;
    return () => {
      scene.environment = null;
      env.dispose();
      pm.dispose();
    };
  }, [gl, scene]);

  const composer = useMemo(() => {
    const dpr = gl.getPixelRatio();
    const w = Math.round(size.width * dpr);
    const h = Math.round(size.height * dpr);
    const c = new EffectComposer(gl);
    c.setPixelRatio(1);
    c.setSize(w, h);
    c.addPass(new DofPass(scene, camera, w, h));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), 0.18, 0.45, 1.25));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera, size.width, size.height]);
  useEffect(() => () => composer.dispose(), [composer]);

  useFrame(() => composer.render(), 1);
  return null;
};
