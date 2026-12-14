import type { Request, Response } from "express";
import * as courtServices from "../services/court_services";
import { sendError } from "../utils/http_error";

const getAllCourts = async (request: Request, response: Response) => {
    try {
        const courts = await courtServices.getAllCourts();
        response.send({ status: 'OK', data: courts });
    } catch (error) {
        sendError(response, error);
    }
};

const getOneCourt = async (request: Request, response: Response) => {
    try {
        const id: string = request.params.id as string;
        const court = await courtServices.getOneCourt(id);
        response.send({ status: 'OK', data: court });
    } catch (error) {
        sendError(response, error);
    }
};

export {
    getAllCourts,
    getOneCourt
};
