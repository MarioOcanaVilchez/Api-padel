import { loadCourt, loadCourts } from "../database/adaptador";
import type { Court } from "../types/padel-interface";
import { HttpError, toHttpError } from "../utils/http_error";

const getAllCourts = async (): Promise<Court[]> => {
    try {
        return await loadCourts();
    } catch (error) {
        throw toHttpError(error);
    }
};

const getOneCourt = async (id: string): Promise<Court> => {
    try {
        const court = await loadCourt(id);
        if (!court) throw new HttpError(404, `No existe la pista '${id}'`);
        return court;
    } catch (error) {
        throw toHttpError(error);
    }
};

export {
    getAllCourts,
    getOneCourt
};
