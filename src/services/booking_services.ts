import type { Booking, Court, Filtros, NewBooking } from "../types/padel-interface";
import { HttpError } from "../utils/http_error";
 import { v4 as uuid, v4 } from "uuid";                                  // para generar el id
 import { createBooking, deleteBooking, loadBooking, loadBookingBySlot, loadBookings, loadCourt } from "../database/adaptador";
 import { getOneCourt } from "./court_services";
 import { toHttpError } from "../utils/http_error";
import { randomUUID } from "crypto";
import { validarReserva } from "../utils/validaciones";
import { response } from "express";

// Mira court_services.ts como ejemplo: cada función usa try / catch y lanza toHttpError(error).

// TODO A2: devuelve las reservas aplicando los filtros (llama a loadBookings)
const getAllBookings = async (filtros: Filtros): Promise<Booking[]> => {
    try {
        let bookings:Booking[] = await loadBookings();
        if (filtros.courtId != undefined) bookings = bookings.filter((booking) => booking.courtId == filtros.courtId);
        if (filtros.date != undefined) bookings = bookings.filter((booking) => booking.date == filtros.date)
        return bookings;
    } catch (error) {
        throw toHttpError(error);
    }
};

// TODO A3: devuelve la reserva o lanza HttpError 404 si no existe
const getOneBooking = async (id: string): Promise<Booking | undefined> => {
    try{
        return await loadBooking(id);
    }catch (error) {
        throw toHttpError(error);
    }
};

// TODO A4: reglas de negocio
//   1) la pista debe existir  -> getOneCourt ya lanza el 404
//   2) la pista no puede estar reservada a esa fecha y hora -> HttpError 409
//   3) crea la reserva con id (uuid) y createdAt (new Date().toISOString()), guárdala y devuélvela
//      (guarda el nombre sin espacios sobrantes: playerName.trim())
const createOneBooking = async (datos: NewBooking): Promise<Booking | number> => {
    try{
        let court:Court | undefined = await loadCourt(datos.courtId);
        if (court == undefined) return 404;
        let bookings:Booking[] = await getAllBookings({date: datos.date } as Filtros);
        for (const booking of bookings) {
            if (booking.hour == datos.hour) return 409;
        }
        let createdAt:string = (new Date().toISOString());
        
        let id:string = randomUUID().toString();
        let booking:Booking = {...datos,createdAt,id } as Booking;
        return await createBooking(booking);
    } catch(error){
        throw toHttpError(error);
    }
};

// TODO A5: elimina la reserva o lanza HttpError 404 si no existía
const deleteOneBooking = async (id: string): Promise<boolean | null> => {
    try{
        return await deleteBooking(id);
    }catch (error) {
        throw toHttpError(error);
    }
};

export {
    getAllBookings,
    getOneBooking,
    createOneBooking,
    deleteOneBooking
};
