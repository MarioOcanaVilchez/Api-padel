import type { NewBooking } from "../types/padel-interface";

// TODO B1: comprueba que el texto tiene formato YYYY-MM-DD y que la fecha existe de verdad (no vale 2026-02-31)
export const esFechaValida = (valor: string): boolean => {
    try{
        let anio:number = Number.parseInt(valor.substring(0,4));
        let mes:number = Number.parseInt(valor.substring(5,7));
        let dia:number = Number.parseInt(valor.substring(8,10));
        if (mes < 0 || mes > 12) return false;
        if (dia < 0) return false;
        return validarDia(dia,mes,anio)
    }catch(error){
        return false;
    }
       // ahora acepta cualquier cosa
};
function validarDia(dia:number, mes:number, anio:number){
    if ([1,3,5,7,8,10,12].includes(mes)) return dia <= 31;
    if ([4,6,9,11].includes(mes)) return dia <= 30;
    if (anio % 4 == 0) return dia <= 29;
    return dia <= 28;
}

// TODO B1: valida el cuerpo del POST /bookings. Devuelve un mensaje de error claro o undefined si todo es correcto.
//   - courtId: texto no vacío
//   - playerName: texto de 3 a 40 caracteres (sin contar espacios de los extremos)
//   - date: texto con una fecha válida (usa esFechaValida)
//   - hour: número entero entre 8 y 22 (no valen 10.5 ni "10")
export const validarReserva = (body: NewBooking): string | undefined => {
    if (body.courtId.trim().length == 0) return 'courtId texto no vacio';
    if (body.playerName.trim().length > 40 || body.playerName.trim().length < 3) return 'playerName de 3 a 40 caracteres (sin espacios sobrantes en los extremos)';
    if (body.hour < 8 || body.hour > 22) return 'hour debe ser entero de 8 a 22';
    if (!esFechaValida(body.date)) return 'date no válido';
    return undefined;   // ahora no valida nada
};
