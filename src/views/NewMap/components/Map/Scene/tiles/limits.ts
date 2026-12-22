export const MAP_TEXTURE_EDGE = 7256;
export const FRENS_TEXTURE_EDGE = 10240;

export const supportsMap = (limit: number) => limit >= MAP_TEXTURE_EDGE;

export const supportsTexture = (path: string, limit: number) =>
    supportsMap(limit) &&
    (path !== '/images/map/low/albedo/Frens_Build.ktx2' ||
        limit >= FRENS_TEXTURE_EDGE);
