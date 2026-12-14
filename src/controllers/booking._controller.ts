import type { Request, Response } from "express";
 import * as bookingServices from "../services/booking_services";
 import { sendError } from "../utils/http_error";
 import { esFechaValida, validarReserva } from "../utils/validaciones";
 import type { Booking, Filtros, NewBooking } from "../types/padel-interface";
import { checkApiKey } from "../services/key_services";

// Mira court._controller.ts como ejemplo.
// Respuestas:  { status: 'OK', data: ... }   |   errores: { status: 'FAILED', data: { error: '...' } }
// Los errores de las capas inferiores se envían con sendError(response, error) dentro del catch.

// TODO A2: GET /bookings -> 200
//   Lee los filtros de request.query (courtId y date) como en workout._controller de CrossFit.
//   TODO B1: si date no es un texto con una fecha válida (esFechaValida), responde 400.
const getAllBookings = async (request: Request, response: Response) => {
    try{
    //desestructurar filtros y mandar al service
    const {courtId} = request.query;
    const {date} = request.query;
    const {api_key} = request.query;
    let filtros:Filtros = {courtId, date,api_key} as Filtros;
    if (filtros.api_key == undefined || !(await checkApiKey(filtros.api_key!))) response.status(401).send({status: 'FAILED', data: 'No estas autorizado'})
    else if (filtros.date != undefined && !esFechaValida(filtros.date)) response.status(400).send({status: 'FAILED', data: 'Atributo date no válido'});
    else {
        let bookins:Booking[] = await bookingServices.getAllBookings(filtros);
        response.send({ status: 'OK', data: bookins });
    }
}catch(error){
    sendError(response, error);
}
};

// TODO A3: GET /bookings/:id -> 200 con la reserva (el 404 lo lanza el servicio)
const getOneBooking = async (request: Request, response: Response) => {
    try{
        const {api_key} = request.query;
        let filtros:Filtros = {api_key} as Filtros;
        if (filtros.api_key == undefined || !(await checkApiKey(filtros.api_key!))) response.status(401).send({status: 'FAILED', data: 'No estas autorizado'});
        else {
            const id: string = request.params.id as string;
        let booking:Booking | undefined = await bookingServices.getOneBooking(id);
        if (booking == undefined){
            response.status(404).send({ status: 'FAILED', data: { error: 'Booking no existente' } });
        } else {
            response.send({ status: 'OK', data: booking });
        }
        }
        
    } catch (error) {
        sendError(response, error);
    }
    
};

// TODO A4: POST /bookings -> 201 con la reserva creada
//   const body: NewBooking = request.body ?? {};
//   TODO B1: const error = validarReserva(body); si hay error responde 400 con ese mensaje.
const createOneBooking = async (request: Request, response: Response) => {
    try{
    const body:NewBooking = request.body ?? {};
    const {api_key} = request.query;
    let filtros:Filtros = {api_key} as Filtros;
    if (filtros.api_key == undefined || !(await checkApiKey(filtros.api_key!))) response.status(401).send({status: 'FAILED', data: 'No estas autorizado'});
    else if (validarReserva(body) != undefined) response.status(400).send({status: 'FAILED', data: validarReserva(body)})
    else if ( body.courtId == null || body.playerName == null || body.date == null || body.hour == null){
        response.status(400).send({ status: 'FAILED', data: { error: 'Error en los datos (el id no se pone el resto si)' } });
    } else {
        let booking: Booking | number = await bookingServices.createOneBooking(body);
        if (booking.toString() == '404') response.status(404).send({ status: 'FAILED', data: { error: 'Court no existente' } });
        else if (booking.toString() == '409') response.status(409).send({ status: 'FAILED', data: { error: 'Court ya reservada a en esa fecha y hora' } });
        else response.status(201).send({ status: 'OK', data: booking });
    }
}catch(error){
    sendError(response, error);
}
};

// TODO A5: DELETE /bookings/:id -> 204 sin cuerpo (response.status(204).send())
const deleteOneBooking = async (request: Request, response: Response) => {
    try{
    const {api_key} = request.query;
    let filtros:Filtros = {api_key} as Filtros;
    if (filtros.api_key == undefined || !(await checkApiKey(filtros.api_key!))) response.status(401).send({status: 'FAILED', data: 'No estas autorizado'});
    else {
    const id: string = request.params.id as string;
    let respuestaServer = await bookingServices.deleteOneBooking(id);
    if (respuestaServer == null) response.status(404).send({ status: 'FAILED', data: { error: 'Booking no existente' } });
    else if (respuestaServer == false) response.status(500).send({ status: 'FAILED', data: { error: 'Error al borrar intentelo de nuevo' } });
    else response.status(204).send({ status: 'ok'});
    }
}catch(error){
    sendError(response, error);
}
};

export {
    getAllBookings,
    getOneBooking,
    createOneBooking,
    deleteOneBooking
};
