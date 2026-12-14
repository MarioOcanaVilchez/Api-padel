import mongoose from "mongoose";
import type { ApiKey, Booking, Court } from "../types/padel-interface";   // TODO A1: añade aquí Booking

// Cada modelo define cómo se guarda un documento en su colección de MongoDB.
// Usamos nuestro propio campo "id" (texto), igual que en la API de CrossFit de clase.

const courtSchema = new mongoose.Schema<Court>({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    surface: { type: String, required: true },
    active: { type: Boolean, default: true }
}, { versionKey: false });

const apiKeySchema = new mongoose.Schema<ApiKey>({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    
}, { versionKey: false });

export const CourtModel = mongoose.model<Court>("Court", courtSchema);
export const ApiKeyModel = mongoose.model<ApiKey>("ApiKey", apiKeySchema);

// TODO A1: crea aquí el modelo de las reservas (colección "bookings"), con el mismo estilo que los anteriores:
   const bookingSchema = new mongoose.Schema<Booking>({
    id: { type: String, required: true, unique: true },
    courtId: { type: String, required: true },
    playerName: { type: String, required: true },
    date: { type: String, required: true },
    hour: {type: Number, required: true},
    createdAt: { type: String, required: true }
    },
    { versionKey: false });
//   - id, courtId, playerName, date y createdAt: texto obligatorio (id además único); hour: número obligatorio
//   - TODO B3: índice único para impedir reservas duplicadas:
//       bookingSchema.index({ courtId: 1, date: 1, hour: 1 }, { unique: true });
   export const BookingModel = mongoose.model<Booking>("Booking", bookingSchema);
// Los nombres de los campos deben coincidir con los datos de ejemplo que se crean al conectar.
