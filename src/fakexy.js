const axios = require("axios");
const cheerio = require("cheerio");

// Lista de países disponibles en fakexy.com
const PAISES = [
  { nombre: "🇺🇸 Estados Unidos", url: "https://www.fakexy.com/fake-address-generator-us" },
  { nombre: "🇬🇧 Reino Unido",    url: "https://www.fakexy.com/fake-address-generator-uk" },
  { nombre: "🇨🇦 Canadá",         url: "https://www.fakexy.com/fake-address-generator-ca" },
  { nombre: "🇦🇺 Australia",       url: "https://www.fakexy.com/fake-address-generator-au" },
  { nombre: "🇩🇪 Alemania",        url: "https://www.fakexy.com/fake-address-generator-de" },
  { nombre: "🇫🇷 Francia",         url: "https://www.fakexy.com/fake-address-generator-fr" },
  { nombre: "🇮🇹 Italia",          url: "https://www.fakexy.com/fake-address-generator-it" },
  { nombre: "🇪🇸 España",          url: "https://www.fakexy.com/fake-address-generator-es" },
  { nombre: "🇧🇷 Brasil",          url: "https://www.fakexy.com/fake-address-generator-br" },
  { nombre: "🇲🇽 México",          url: "https://www.fakexy.com/fake-address-generator-mx" },
  { nombre: "🇯🇵 Japón",           url: "https://www.fakexy.com/fake-address-generator-jp" },
  { nombre: "🇨🇳 China",           url: "https://www.fakexy.com/fake-address-generator-cn" },
  { nombre: "🇮🇳 India",           url: "https://www.fakexy.com/fake-address-generator-in" },
  { nombre: "🇳🇱 Países Bajos",    url: "https://www.fakexy.com/fake-address-generator-nl" },
  { nombre: "🇸🇪 Suecia",          url: "https://www.fakexy.com/fake-address-generator-se" },
];

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
    "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Accept-Language": "es-MX,es;q=0.9,en;q=0.8",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
};

/**
 * Elige un país al azar y hace scraping de fakexy.com
 * @returns {{ pais, nombre, direccion, telefono, cp, ciudad, estado }}
 */
async function obtenerDatosFalsos() {
  // País al azar
  const pais = PAISES[Math.floor(Math.random() * PAISES.length)];

  const { data: html } = await axios.get(pais.url, {
    headers: HEADERS,
    timeout: 10000,
  });

  const $ = cheerio.load(html);
  const datos = { pais: pais.nombre };

  // fakexy muestra los datos en una tabla con clase .table o en divs con etiquetas
  $("table tr, .address-info tr").each((_, fila) => {
    const celdas = $(fila).find("td");
    if (celdas.length >= 2) {
      const clave = $(celdas[0]).text().trim().toLowerCase();
      const valor = $(celdas[1]).text().trim();

      if (clave.includes("name") || clave.includes("nombre")) datos.nombre = valor;
      else if (clave.includes("street") || clave.includes("calle")) datos.direccion = valor;
      else if (clave.includes("city") || clave.includes("ciudad")) datos.ciudad = valor;
      else if (clave.includes("state") || clave.includes("estado") || clave.includes("province")) datos.estado = valor;
      else if (clave.includes("zip") || clave.includes("postal")) datos.cp = valor;
      else if (clave.includes("phone") || clave.includes("teléfono") || clave.includes("telefono")) datos.telefono = valor;
      else if (clave.includes("gender") || clave.includes("género")) datos.genero = valor;
      else if (clave.includes("birthday") || clave.includes("nacimiento")) datos.nacimiento = valor;
      else if (clave.includes("email") || clave.includes("correo")) datos.email = valor;
      else if (clave.includes("card") || clave.includes("tarjeta")) datos.tarjeta = valor;
    }
  });

  // Si no encontró nada con la tabla, intenta con divs/spans
  if (!datos.nombre) {
    $(".profile-info, .fake-data, .result-box").find("li, p, div").each((_, el) => {
      const texto = $(el).text().trim();
      const partes = texto.split(":");
      if (partes.length >= 2) {
        const clave = partes[0].trim().toLowerCase();
        const valor = partes.slice(1).join(":").trim();
        if (clave.includes("name")) datos.nombre = valor;
        else if (clave.includes("street")) datos.direccion = valor;
        else if (clave.includes("city")) datos.ciudad = valor;
        else if (clave.includes("phone")) datos.telefono = valor;
        else if (clave.includes("zip")) datos.cp = valor;
      }
    });
  }

  return datos;
}

module.exports = { obtenerDatosFalsos, PAISES };
