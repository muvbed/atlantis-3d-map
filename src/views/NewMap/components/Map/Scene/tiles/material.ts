import * as THREE from 'three';
import { PSNOISE_2D } from '@/views/NewMap/components/Map/Scene/psnoise2D';

export type TileUniforms = {
    mapHigh: THREE.IUniform<THREE.Texture | null>;
    emissiveMapHigh: THREE.IUniform<THREE.Texture | null>;
    useDetail: THREE.IUniform<number>;
};

export function createTileMaterial({
    map,
    mask,
    overseas = false,
    time,
    fieldUniforms,
}: {
    map: THREE.Texture;
    mask: THREE.Texture | null;
    overseas?: boolean;
    time: THREE.IUniform<number>;
    fieldUniforms: Record<string, THREE.IUniform>;
}) {
    const material = new THREE.MeshBasicMaterial({ map });
    const uniforms: TileUniforms = {
        mapHigh: { value: null },
        emissiveMapHigh: { value: null },
        useDetail: { value: 0 },
    };

    material.onBeforeCompile = shader => {
        Object.assign(shader.uniforms, uniforms, fieldUniforms, {
            emissiveMapLow: { value: mask },
            emissiveUse: { value: mask ? 1 : 0 },
            overseas: { value: overseas ? 1 : 0 },
            uTime: time,
        });

        shader.vertexShader = shader.vertexShader
            .replace(
                '#include <uv_pars_vertex>',
                `
                  #include <uv_pars_vertex>
                  attribute vec2 uv1;
                  varying vec2 vWorldXZ;
                  varying vec2 vUvDetail;
                `,
            )
            .replace(
                '#include <worldpos_vertex>',
                `
                  #include <worldpos_vertex>
                  vWorldXZ = (modelMatrix * vec4(transformed, 1.0)).xz;
                `,
            )
            .replace(
                '#include <uv_vertex>',
                `
                  #include <uv_vertex>
                  vUvDetail = uv1;
                `,
            );

        shader.fragmentShader = shader.fragmentShader
            .replace(
                '#include <uv_pars_fragment>',
                `
                  #include <uv_pars_fragment>
                  varying vec2 vWorldXZ;
                  varying vec2 vUvDetail;
                `,
            )
            .replace(
                '#include <map_pars_fragment>',
                `
      #include <map_pars_fragment>

      uniform float uTime;
      uniform float overseas;
      uniform float useDetail;
      uniform sampler2D mapHigh;
      uniform float emissiveUse;
      uniform sampler2D emissiveMapLow;
      uniform sampler2D emissiveMapHigh;

      ${PSNOISE_2D}

      float getCloudShadow(vec2 worldXZ) {
        vec2 p = worldXZ / 200.0;
        vec2 wind = uTime * vec2(0.1, 0.04);
        vec2 period = vec2(512.0);

        float n = smoothstep(0.1, 0.8, psnoise(p + wind, period) * 0.4 + 0.4);
        n -= psnoise(p * 2.1 + wind * 1.7, period) * 0.35 + 0.35;
        n += psnoise(p * 4.3 + wind * 2.3, period) * 0.25 + 0.25;

        return 0.6 * smoothstep(0.1, 0.8, n);
      }

      uniform vec3 groupColorR;
      uniform vec3 groupColorG;
      uniform vec3 groupColorB;
      uniform vec3 groupColorA;
      uniform vec3 groupColorRG;
      uniform vec3 groupColorRB;
      uniform vec3 groupColorGB;

      uniform float groupIntensityR;
      uniform float groupIntensityG;
      uniform float groupIntensityB;
      uniform float groupIntensityA;
      uniform float groupIntensityRG;
      uniform float groupIntensityRB;
      uniform float groupIntensityGB;

      vec3 getFieldEmission() {
        vec4 e = useDetail > 0.5
          ? texture2D(emissiveMapHigh, vUvDetail)
          : texture2D(emissiveMapLow, vMapUv);

        if (groupIntensityRG > 0.0 && e.r * e.g > 0.001) return groupColorRG * e.r * e.g;
        if (groupIntensityRB > 0.0 && e.r * e.b > 0.001) return groupColorRB * e.r * e.b;
        if (groupIntensityGB > 0.0 && e.g * e.b > 0.001) return groupColorGB * e.g * e.b;
        if (groupIntensityR > 0.0 && e.r > 0.001) return groupColorR * e.r;
        if (groupIntensityG > 0.0 && e.g > 0.001) return groupColorG * e.g;
        if (groupIntensityB > 0.0 && e.b > 0.001) return groupColorB * e.b;
        if (groupIntensityA > 0.0 && max(e.r, max(e.g, e.b)) < 0.001) return groupColorA * (1.0 - e.a);

        return vec3(0.0);
      }
    `,
            )
            .replace(
                '#include <map_fragment>',
                `
        vec4 texel = useDetail > 0.5
          ? texture2D(mapHigh, vUvDetail)
          : texture2D(map, vMapUv);

        if (overseas > 0.5) texel.rgb = vec3(0.036, 0.053, 0.069) * pow(texel.r + 0.5, 2.5);

        diffuseColor *= texel;
        diffuseColor.rgb *= mix(
            vec3(1.0),
            vec3(0.1, 0.3, 0.4),
            getCloudShadow(vWorldXZ) * (overseas > 0.5 ? 0.3 : 1.0)
        );
    `,
            )
            .replace(
                '#include <opaque_fragment>',
                `#include <opaque_fragment>

        vec3 emission = emissiveUse > 0.5 ? getFieldEmission() : vec3(0.0);
        vec3 color = length(emission) >= 0.01 ? emission : diffuseColor.rgb;

        color /= 1.0 + color * 0.8;
        color *= vec3(1.02, 0.99, 1.02);
        gl_FragColor = vec4(color, 1.0);
                                `,
            );
    };

    return { material, uniforms };
}
