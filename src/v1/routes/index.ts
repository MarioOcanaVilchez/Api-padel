import { Router } from "express";
import { getAllCourts, getOneCourt } from "../../controllers/court._controller";
import { createOneBooking, deleteOneBooking, getAllBookings, getOneBooking } from "../../controllers/booking._controller";
import { createKey } from "../../controllers/key._controller";
// import { verifyApiKey } from "../../api/api";

const router1: Router = Router();
const router2: Router = Router();
const router3: Router = Router();

// courts
router1.get('/', getAllCourts);
router1.get('/:id', getOneCourt);

// bookings
// TODO C3: protege estas cuatro rutas añadiendo verifyApiKey antes del controlador (como en CrossFit)
router2.get('/', getAllBookings);
router2.get('/:id', getOneBooking);
router2.post('/', createOneBooking);
router2.delete('/:id', deleteOneBooking);

// keys (pública)
router3.post('/', createKey);

export { router1, router2, router3 };
