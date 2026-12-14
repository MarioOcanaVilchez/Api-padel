import express from "express";
import type { Express, NextFunction, Request, Response } from "express";
import cors from "cors";
import { env } from "./config/env";
import { verifyDB } from "./api/api";
import { connectDB, isConnected } from "./database/conexion";
import { cargarDatosEjemplo } from "./database/datos_ejemplo";
import { HttpError, sendError } from "./utils/http_error";
import { router1, router2, router3 } from "./v1/routes";

const app: Express = express();

app.use(cors());
app.use(express.json());

app.get('/health', (request: Request, response: Response) => {
    response.send({ status: 'OK', data: { baseDeDatos: isConnected() ? 'conectada' : 'sin conectar' } });
});

app.use('/api/v1', verifyDB);
app.use('/api/v1/courts', router1);
app.use('/api/v1/bookings', router2);
app.use('/api/v1/keys', router3);

// Rutas que no existen y peticiones mal formadas (por ejemplo, un JSON incorrecto): mismo formato de error que el resto
app.use((request: Request, response: Response) => {
    sendError(response, new HttpError(404, 'Ruta no encontrada'));
});
app.use((error: Error & { status?: number }, request: Request, response: Response, next: NextFunction) => {
    const status = error.status ?? 500;
    sendError(response, new HttpError(status, status === 400 ? 'Petición mal formada: revisa la URL y el JSON del cuerpo' : error.message));
});

const arrancar = async (): Promise<void> => {
    try {
        // Si MONGODB_URI está vacío, la API arranca igualmente (sin base de datos)
        if (await connectDB()) await cargarDatosEjemplo();
    } catch (error) {
        console.error("No se ha podido conectar con MongoDB. Revisa MONGODB_URI en el fichero .env:");
        console.error(error instanceof Error ? error.message : error);
        process.exit(1);
    }
    app.listen(env.port, () => {
        console.log(`Servidor ejecutandose en el puerto (${env.port})`);
    });
};

arrancar();
