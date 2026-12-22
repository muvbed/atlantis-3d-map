import { Color, Uniform, type IUniform } from 'three';
import type {
    Field,
    FieldGroupType,
} from '@/views/NewMap/components/Map/Scene/fields';

export function createFieldUniforms(colors: Record<FieldGroupType, string>) {
    const uniforms: Record<string, IUniform> = {};
    const groups = (Object.keys(colors) as FieldGroupType[]).map(key => {
        const suffix = key.toUpperCase();
        const intensity = new Uniform(0);

        uniforms['groupColor' + suffix] = new Uniform(new Color(colors[key]));
        uniforms['groupIntensity' + suffix] = intensity;

        return { fields: [...key] as Field[], intensity };
    });

    function update(active: readonly Field[]) {
        for (const { fields, intensity } of groups)
            intensity.value = fields.every(field => active.includes(field))
                ? 1
                : 0;
    }

    return { uniforms, update };
}
