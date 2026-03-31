/**
 * Convierte el objeto de datos en un mensaje bonito para Telegram
 */
function formatearMensaje(datos) {
  const lineas = [`🌍 *País:* ${datos.pais || "Desconocido"}`];

  if (datos.nombre)    lineas.push(`👤 *Nombre:*      ${datos.nombre}`);
  if (datos.genero)    lineas.push(`⚧  *Género:*      ${datos.genero}`);
  if (datos.nacimiento) lineas.push(`🎂 *Nacimiento:*  ${datos.nacimiento}`);
  if (datos.email)     lineas.push(`📧 *Email:*       ${datos.email}`);
  if (datos.direccion) lineas.push(`🏠 *Dirección:*   ${datos.direccion}`);
  if (datos.ciudad)    lineas.push(`🏙️  *Ciudad:*      ${datos.ciudad}`);
  if (datos.estado)    lineas.push(`📍 *Estado:*      ${datos.estado}`);
  if (datos.cp)        lineas.push(`📮 *C.P.:*        ${datos.cp}`);
  if (datos.telefono)  lineas.push(`📞 *Teléfono:*    ${datos.telefono}`);
  if (datos.tarjeta)   lineas.push(`💳 *Tarjeta:*     ${datos.tarjeta}`);

  // Si no se obtuvo nada útil
  if (lineas.length === 1) {
    lineas.push("⚠️ No se pudieron obtener datos. Intenta de nuevo.");
  }

  lineas.push("");
  lineas.push("_Datos generados por fakexy.com — solo para pruebas_");

  return lineas.join("\n");
}

module.exports = { formatearMensaje };
