import puppeteer from "puppeteer-extra";
import fs from "fs";
import { promises as fsPromises } from 'fs';
import _ from "lodash";

export let sacarPartidos = async function () {
  const partidos = await extraerDatos();
  await crearJsonDeJornada(partidos);
  const totales = await actualizarTotales(partidos);
  await escribir_totales_nuevos(totales);
  return;
};

const extraerDatos = async function () {
  try {
    const url = "https://intranet.ctagipuzkoa.com/Inicio/JornadaActual"

    const browser = await puppeteer.launch({
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        `--window-size=1366,768`,
        "--disable-web-security",
        "--disable-features=IsolateOrigins",
        "--disable-site-isolation-trials",
        "--single-process",
        "--no-zygote",
      ],
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1366, height: 768 });
    await page.goto(url, {
      waitUntil: "domcontentloaded",
    });

    const lista = comite();
    const categorias = await page.$x("//div[@class='col-xs-12 checkcat']");

    for (let i in categorias) {
      const categoria = categorias[i];
      const nombre_cat = await categoria.$eval("p", (p) => p.textContent);
      const partidosEnCat = await categoria.$x(
        ".//div[contains(@class,'mpartido')]"
      );
      for (let j in partidosEnCat) {
        const partido = partidosEnCat[j];
        const AP = await page.evaluate(
          (el) => el.getAttribute("data-a"),
          partido
        );
        const AA1 = await page.evaluate(
          (el) => el.getAttribute("data-a1"),
          partido
        );
        const AA2 = await page.evaluate(
          (el) => el.getAttribute("data-a2"),
          partido
        );
        const local = await page.evaluate(
          (el) => el.getAttribute("data-l"),
          partido
        );
        const visitante = await page.evaluate(
          (el) => el.getAttribute("data-v"),
          partido
        );
        const nombre_partido = local + " " + visitante;
        if (lista.hasOwnProperty(AP)) {
          lista[AP].push({
            CAT: nombre_cat,
            PART: nombre_partido,
            POS: "AP",
          });
        }
        if (lista.hasOwnProperty(AA1)) {
          lista[AA1].push({
            CAT: nombre_cat,
            PART: nombre_partido,
            POS: "AA1",
          });
        }

        let VAR = false;
        let CUARTO = false;

        if (AA1 === "V.A.R.") {
          VAR = true;
        }
        if (AA1 === "4º ARBITRO") {
          CUARTO = true;
        }

        if (lista.hasOwnProperty(AA2) && !VAR && !CUARTO) {
          lista[AA2].push({
            CAT: nombre_cat,
            PART: nombre_partido,
            POS: "AA2",
          });
        }
      }
    }

    return lista;

    await sleep(2000);
  } catch (error) {
    console.log("error ", error);
    return true;
  }
};

const crearJsonDeJornada = async function (partidos) {
  //Fichero para esta jornada
  fs.writeFile(
    "resultados/estaJornada.json",
    JSON.stringify(partidos),
    (err) => {
      if (err) {
        console.error("Error writing JSON file:", err);
      } else {
        console.log(`Esta jornada escrita`);
      }
    }
  );
};

const actualizarTotales = async function (partidos) {
  //Fichero para esta jornada
  const data = await fsPromises.readFile("resultados/totales.json", "utf8");

  try {
    // Parse the JSON data into a JavaScript object
    const jsonData1 = JSON.parse(data);
    const jsonData = _.cloneDeep(jsonData1);

    for (let i in partidos) {
      const jornada = partidos[i];
      if (jornada.length > 0) {
        for (let j in jornada) {
          if (jsonData[i].hasOwnProperty(jornada[j].CAT + "_" + jornada[j].POS)) {
            jsonData[i][jornada[j].CAT + "_" + jornada[j].POS] =
              jsonData[i][jornada[j].CAT + "_" + jornada[j].POS] + 1;
          } else {
            jsonData[i][jornada[j].CAT + "_" + jornada[j].POS] = 1;
          }
        }
      }
    }


    return jsonData;
  } catch (parseError) {
    console.error("Error parsing JSON data:", parseError);
  }
};

const escribir_totales_nuevos = async function (totales) {
  fs.writeFile("resultados/totales_nuevo.json", JSON.stringify(totales), (err) => {
    if (err) {
      console.error("Error writing JSON file:", err);
    } else {
      console.log(`Esta jornada  TOTAL escrita`);
    }
  });
};

let sleep = function (ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};

const comite = function () {
  return {
    ABERRIETA: [],
    ABIDA: [],
    ACINAS: [],
    ADO: [],
    AFASSI: [],
    AGUILERA: [],
    AGUIRRE: [],
    AGUIRREZABALA: [],
    AIZPEOLEA: [],
    AIZPURU: [],
    AKHROUF: [],
    AKILA: [],
    AKKOUH: [],
    ALBERDI: [],
    ALDAY: [],
    ALEJOS: [],
    ALESON: [],
    ALUSTIZA: [],
    ALVAREZ: [],
    ALVEAR: [],
    ALZUGARAY: [],
    AMATRIAIN: [],
    AMIANO: [],
    AMIGORENA: [],
    ANDONEGI: [],
    ANDREA: [],
    "ANDUAGA I": [],
    ANTON: [],
    ARAMBERRI: [],
    ARBIDE: [],
    ARCE: [],
    ARESTI: [],
    ARICETA: [],
    ARISTEGUI: [],
    ARRILLAGA: [],
    ARRIZUBIETA: [],
    ARROYO: [],
    ARSUAGA: [],
    ARTANO: [],
    ASCUNCE: [],
    ASSOGBA: [],
    AYALA: [],
    AYESA: [],
    AZCARATE: [],
    AZCONA: [],
    AZKUE: [],
    BADIOLA: [],
    BAKAIKOA: [],
    BALLAZ: [],
    BARANDA: [],
    BARCENA: [],
    BARRENA: [],
    BARRIOS: [],
    BASTIDA: [],
    BATALLA: [],
    BEAUMONT: [],
    BELTRAN: [],
    BENITO: [],
    BERASAIN: [],
    BERDOTE: [],
    BERGARETXE: [],
    BERISTAIN: [],
    BERMEJO: [],
    BERMUDEZ: [],
    BERNAL: [],
    BERNARDOS: [],
    BERROTARAN: [],
    BERT: [],
    BESGA: [],
    BIDEGAIN: [],
    BLANCO: [],
    BRION: [],
    CALVILLO: [],
    CAMBRONERO: [],
    CANTON: [],
    CAÑAS: [],
    CARBAJO: [],
    CARBALLO: [],
    CARCEDO: [],
    CARDONA: [],
    CARLOS: [],
    CASAL: [],
    CASTAÑO: [],
    CASTRO: [],
    CESPEDES: [],
    CHAPARRO: [],
    CHAVES: [],
    CHOCANO: [],
    CIA: [],
    CITORES: [],
    CLARACO: [],
    CLAVO: [],
    COBOS: [],
    COELHO: [],
    CORMENZANA: [],
    CORONADO: [],
    CORREDOR: [],
    CROS: [],
    CUEZVA: [],
    CUYAMI: [],
    DAIANA: [],
    "DE ALMEIDA": [],
    "DE ANTONIO": [],
    "DE LA CALLE": [],
    "DE LA SOTA": [],
    "DE PEDRO": [],
    "DE PRADO": [],
    "DE TORRES": [],
    "DEL SOLAR": [],
    DELGADO: [],
    DOCAMPO: [],
    DOMINGO: [],
    DOMINGUEZ: [],
    DORRONSORO: [],
    DOVAL: [],
    ECEIZA: [],
    ECHEVERRIA: [],
    EDESO: [],
    EGAÑA: [],
    EGURROLA: [],
    "EL BATIOUI": [],
    "EL OUARRAQY": [],
    ELBUSTO: [],
    ELKANOUNI: [],
    EMBID: [],
    ESCALERO: [],
    ESCALES: [],
    ESPINA: [],
    ETULAIN: [],
    ETXEBESTE: [],
    EYAMA: [],
    EZKURRA: [],
    FABIAN: [],
    FABO: [],
    FAYSSAL: [],
    FERNANDEZ: [],
    FLORES: [],
    FONTANILLO: [],
    FRESNEDO: [],
    FUENTESECA: [],
    GAIZTARRO: [],
    GANUZA: [],
    GARAGARZA: [],
    GARIJO: [],
    GARMENDIA: [],
    GARRIDO: [],
    GAZPIO: [],
    GERENDIAIN: [],
    GESALAGA: [],
    GIL: [],
    GIRON: [],
    GOENAGA: [],
    GOIBURU: [],
    GOMEZ: [],
    GORDILLO: [],
    GOROSTEGI: [],
    GUTIERREZ: [],
    HENRIQUEZ: [],
    HEREDERO: [],
    HERMOSA: [],
    HERNANDO: [],
    HERRERO: [],
    HOCES: [],
    HUARTE: [],
    HUICI: [],
    HURTADO: [],
    IBAÑEZ: [],
    IBARGÜEN: [],
    IMAZ: [],
    IPINZA: [],
    IRADI: [],
    IRUNE: [],
    IRUROZKI: [],
    ISASA: [],
    ITURRIA: [],
    ITURRIAGA: [],
    ITXASO: [],
    JIMENEZ: [],
    JUAREZ: [],
    LABURU: [],
    LACASA: [],
    LACOMBE: [],
    LADERA: [],
    LAGOS: [],
    LANDA: [],
    LAPARRA: [],
    LAPAZARAN: [],
    LARGO: [],
    LARRAÑAGA: [],
    LASARTE: [],
    LASKIBAR: [],
    LEON: [],
    LETE: [],
    LIDIA: [],
    LIHER: [],
    LIZARDUY: [],
    LLANO: [],
    LOBO: [],
    LOIDI: [],
    LONBIDE: [],
    LOPESINO: [],
    LOPEZ: [],
    LORAN: [],
    LOSANTOS: [],
    LUJAMBIO: [],
    MACEIRA: [],
    MADRIGAL: [],
    MAESTRO: [],
    MALOUANI: [],
    MANCEBO: [],
    MANGAS: [],
    MANSOURI: [],
    MARCOS: [],
    MARKEL: [],
    MARTIARENA: [],
    MARTIN: [],
    MARTINEZ: [],
    MEDIERO: [],
    MEGUTOF: [],
    MEJIA: [],
    MELGAR: [],
    MENDEZ: [],
    MENDIBURU: [],
    MENDILUZE: [],
    MENDIZABAL: [],
    MERINO: [],
    "MERINO II": [],
    MONSALVO: [],
    MORALES: [],
    MORATE: [],
    MOSQUERA: [],
    MUGURUZA: [],
    MURO: [],
    NABARRO: [],
    NAGORE: [],
    NAROA: [],
    NAVARLAZ: [],
    NAVIO: [],
    NEREA: [],
    NIETO: [],
    NOVOA: [],
    OLAIZOLA: [],
    OMIL: [],
    OPORTO: [],
    ORTEGA: [],
    OSA: [],
    OSTOLAZA: [],
    OTADUY: [],
    OTERO: [],
    OTXOA: [],
    OUVIÑA: [],
    OYARZABAL: [],
    PABLOS: [],
    PAGOLA: [],
    PAGUEY: [],
    PALENCIA: [],
    PARCERO: [],
    PAREDES: [],
    PASCUAL: [],
    PAZ: [],
    PEDREJON: [],
    PEGO: [],
    PELAEZ: [],
    PEÑA: [],
    PERDIGUERO: [],
    PEREA: [],
    "PEREZ DE OBANOS": [],
    POLO: [],
    PORTELA: [],
    PORTILLO: [],
    PRIETO: [],
    QUEIRUGA: [],
    QUILES: [],
    RABANAL: [],
    RAMOS: [],
    REBOLLO: [],
    REDONDO: [],
    REYES: [],
    REZOLA: [],
    RIAL: [],
    RIOFRIO: [],
    RIVAS: [],
    RODRIGUEZ: [],
    ROMERO: [],
    ROPERO: [],
    ROYUELA: [],
    RUBIO: [],
    RUIZ: [],
    SAGUES: [],
    "SAINT-GERONS": [],
    SALABERRIA: [],
    SALAH: [],
    "SAN JOSE": [],
    "SAN SEBASTIAN": [],
    SANCHEZ: [],
    SANZ: [],
    SARASIBAR: [],
    SASIAIN: [],
    SELGAS: [],
    SERRANO: [],
    SOBAI: [],
    SOBRINO: [],
    SOLABARRIETA: [],
    SOLIS: [],
    SORIA: [],
    SOTO: [],
    SOTOMAYOR: [],
    SOUABNI: [],
    SOUSA: [],
    STAN: [],
    SUBERVIOLA: [],
    TABERNA: [],
    TADEO: [],
    TALAMOSI: [],
    TALBI: [],
    TAMAYO: [],
    TEJADAS: [],
    TELLECHEA: [],
    TELLERIA: [],
    TORRADO: [],
    TROCAOLA: [],
    UGALDE: [],
    UGARTE: [],
    UNZUETA: [],
    URANGA: [],
    URDAMPILLETA: [],
    URDANGARIN: [],
    VADILLO: [],
    VALDIVIA: [],
    VALDIVIELSO: [],
    VALENCIA: [],
    VALIENTE: [],
    VALLADOLID: [],
    VAZ: [],
    VAZQUEZ: [],
    VERDUGO: [],
    VIANA: [],
    VIGARA: [],
    VILLAFRANCA: [],
    VILLAQUIRAN: [],
    VILLARON: [],
    VILLASECA: [],
    VILLEGAS: [],
    VIZCAR: [],
    ZABALA: [],
    ZAGARI: [],
    ZAMARBIDE: [],
    ZAMARRON: [],
    ZAPIAIN: [],
    ZORROZUA: [],
    ZUBIARRAIN: [],
    ZUBIZARRETA: [],
    ZUDAIRE: [],
    ZUFIAUR: [],
    ZUMEAGA: [],
  };
};
