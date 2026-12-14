import mongoose from "mongoose";
import { CourtModel } from "./modelos";

// Al conectar con tu base de datos, crea los datos de ejemplo SOLO si las colecciones están vacías.
// Las reservas se insertan sin usar tu modelo Booking, para no depender de él.
export const cargarDatosEjemplo = async (): Promise<void> => {
    if ((await CourtModel.countDocuments()) === 0) {
        await CourtModel.insertMany([
            { id: "court-1", name: "Pista 1", surface: "indoor", active: true },
            { id: "court-2", name: "Pista 2", surface: "outdoor", active: true },
            { id: "court-3", name: "Pista 3 (panorámica)", surface: "outdoor", active: true }
        ]);
        console.log("Pistas de ejemplo creadas en la base de datos");
    }

    const bookings = mongoose.connection.collection("bookings");
    if ((await bookings.countDocuments()) === 0) {
        await bookings.insertMany([
            { id: "b1f7c2a4-0d3e-4f6a-9a51-6a2d1c9e7001", courtId: "court-1", playerName: "Ana Torres", date: "2026-12-01", hour: 10, createdAt: "2026-11-20T09:00:00.000Z" },
            { id: "b1f7c2a4-0d3e-4f6a-9a51-6a2d1c9e7002", courtId: "court-2", playerName: "Luis Pérez", date: "2026-12-01", hour: 18, createdAt: "2026-11-20T09:05:00.000Z" }
        ]);
        console.log("Reservas de ejemplo creadas en la base de datos");
    }
};
