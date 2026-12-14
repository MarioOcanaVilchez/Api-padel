import type { Request, Response } from "express";
import { ApiKey } from "../types/padel-interface";
 import * as keyServices from "../services/key_services";
import { start } from "node:repl";
// import { sendError } from "../utils/http_error";

// TODO C1: POST /keys con el cuerpo { "name": "Mi app" }
//   - name: texto de 3 a 50 caracteres (si no, 400 con un mensaje claro)
//   - responde 201 con { status: 'OK', data: { apiKey, aviso: 'Guárdala ahora: no se volverá a mostrar' } }
const createKey = async (request: Request, response: Response) => {
    const body:ApiKey = request.body ?? {};
    if (body.name == null) response.status(400).send({ status: 'FAILED', data: 'name requerido'});
    else {
        let resultado:string = await keyServices.createOneApiKey(body.name);
        if (resultado == 'Error al crear la apiKey') response.status(500).send({status: 'FAILED', data: resultado});
        else response.status(200).send({status: 'OK', data: resultado});
    }

    response.status(501).send({ status: 'FAILED', data: { error: 'TODO C1: createKey' } });
};

export {
    createKey
};
