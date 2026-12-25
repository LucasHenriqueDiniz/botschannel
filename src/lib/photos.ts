import type { Area } from "./copy.ts";

type Photo = { file: string; by: string; page: string; license?: [string, string] };
const commons = (name: string) => `https://commons.wikimedia.org/wiki/File:${name}`;

/** As fotos do cartão, todas do Wikimedia Commons e só recortadas. Sem licença anotada, é domínio público. Foto nova entra aqui para ganhar o crédito no rodapé. */
export const PHOTOS: Record<Area, Photo> = {
  math: {
    file: "mirzakhani",
    by: "Florian Caullery",
    page: commons("Remise_de_la_m%C3%A9daille_Fields_%C3%A0_Maryam_Mirzakhani.jpg"),
    license: ["CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0/"]
  },
  physics: { file: "ashauer", by: "CNPq", page: commons("Sonja_Ashauer.jpg") },
  chemistry: { file: "curie", by: "Henri Manuel", page: commons("Marie_Curie_c._1920s.jpg") },
  biology: { file: "lutz", by: "Library of Congress", page: commons("Bertha_Lutz_1925.jpg") },
  astronomy: {
    file: "rubin",
    by: "NOIRLab/NSF/AURA",
    page: commons("Vera_Rubin_measuring_spectra.jpg"),
    license: ["CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/"]
  }
};
export const photoUrl = (area: Area) => `/assets/scientists/${PHOTOS[area].file}.webp`;
