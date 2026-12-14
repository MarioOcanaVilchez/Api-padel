import { randomUUID } from "crypto";
import { HttpError, toHttpError } from "../utils/http_error";
import { ApiKey } from "../types/padel-interface";
import { createTracing } from "trace_events";
import { createApiKey, loadApiKey } from "../database/adaptador";
// import { createHash, randomBytes } from "node:crypto";
// import { v4 as uuid } from "uuid";
// import { createApiKey, loadApiKeyByHash } from "../database/adaptador";   // ya están hechas

// TODO C2: genera una clave segura con randomBytes (por ejemplo "pd_" + 32 bytes en base64url),
//   guarda en la base de datos SOLO su hash SHA-256 (createApiKey) y devuelve la clave en claro.
//   Un ApiKey es: { id: uuid(), name, keyHash, prefix: primeros 7 caracteres de la clave, active: true, createdAt: ISO }
const createOneApiKey = async (name: string): Promise<string> => {
    let key = randomUUID();
    let apiKey:ApiKey = {name: name, id: key};
    if (await createApiKey(apiKey)) return `La apiKey de ${apiKey.name} es ${apiKey.id}`;
    else return 'Error al crear la apiKey';
};

// TODO C3: calcula el hash SHA-256 de la clave recibida y devuelve true si existe una clave activa con ese hash
const checkApiKey = async (key: string): Promise<boolean> => {
    try {
        let apiKey:ApiKey | undefined = await loadApiKey(key);
        return apiKey != undefined;
    } catch (error) {
        throw toHttpError(error);
    }
};

export {
    createOneApiKey,
    checkApiKey
};
