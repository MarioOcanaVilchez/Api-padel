import mongoose from "mongoose";
import type { ConnectOptions } from "mongoose";
import { env } from "../config/env";

// ¿La cadena de conexión ya incluye el nombre de la base de datos? (mongodb://host:27017/nombre)
const tieneNombreDeBD = (uri: string): boolean => /^mongodb(\+srv)?:\/\/[^/]+\/[^/?]+/.test(uri);

// Devuelve true si se ha conectado y false si todavía no has escrito MONGODB_URI en el fichero .env
export const connectDB = async (): Promise<boolean> => {
    if (!env.mongoUri) {
        console.warn("MONGODB_URI está vacío: la API arranca SIN base de datos. Escribe tu cadena en .env y reinicia el servidor.");
        return false;
    }
    const opciones: ConnectOptions = { serverSelectionTimeoutMS: 5000 };
    if (!tieneNombreDeBD(env.mongoUri)) opciones.dbName = "padel-club";
    await mongoose.connect(env.mongoUri, opciones);
    console.log(`MongoDB conectado (base de datos: ${mongoose.connection.name})`);
    return true;
};

export const isConnected = (): boolean => mongoose.connection.readyState === 1;
