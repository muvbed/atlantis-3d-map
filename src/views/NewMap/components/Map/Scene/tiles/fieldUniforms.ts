import { Color, Uniform, type IUniform } from 'three';

export function createFieldUniforms(colors: Record<string, string>) {
    const uniforms: Record<string, IUniform> = {};
    const groups = Object.entries(colors).map(([key, color]) => {
        const suffix = key.toUpperCase();
        const intensity = new Uniform(0);

        uniforms['groupColor' + suffix] = new Uniform(new Color(color));
        uniforms['groupIntensity' + suffix] = intensity;

        return { fields: [...key], intensity };
    });

    function update(active: readonly string[]) {
        for (const { fields, intensity } of groups)
            intensity.value = fields.every(field => active.includes(field))
                ? 1
                : 0;
    }

    return { uniforms, update };
}
