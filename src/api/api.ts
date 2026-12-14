import type { NextFunction, Request, Response } from "express";
import { isConnected } from "../database/conexion";
// import * as keyServices from "../services/key_services";

// Si todavía no has enlazado tu base de datos, las rutas responden 503 en lugar de fallar
export const verifyDB = (request: Request, response: Response, next: NextFunction) => {
    if (!isConnected()) {
        response.status(503).send({
            status: 'FAILED',
            data: { error: 'Base de datos no conectada: escribe tu MONGODB_URI en el fichero .env y reinicia el servidor' }
        });
        return;
    }
    next();
};

// TODO C3: la clave llega en el parámetro de la URL api_key (?api_key=...), como en la API de CrossFit de clase.
//   - Si falta o no es válida (keyServices.checkApiKey): responde 401
//       { status: 'FAILED', data: { error: 'No autorizado: API Key incorrecta o faltante' } }
//   - Si es válida: llama a next()
export const verifyApiKey = async (request: Request, response: Response, next: NextFunction) => {
    next();   // ahora deja pasar a todo el mundo
};
