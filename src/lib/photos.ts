import type { Area } from "./copy.ts";

/** `whole`: a licença vale só para a foto inteira, neste tamanho e com a marca. */
type Photo = { file: string; by: string; page: string; license?: [string, string]; whole?: true };
const commons = (name: string) => `https://commons.wikimedia.org/wiki/File:${name}`;

/** As fotos do cartão, todas do Wikimedia Commons, só recortadas. Sem licença anotada, é domínio público. Foto nova entra aqui para ganhar o crédito no rodapé. */
export const PHOTOS: Record<Area, Photo> = {
  math: {
    file: "mirzakhani",
    by: "Gert-Martin Greuel, Mathematisches Forschungsinstitut Oberwolfach",
    page: commons("Maryam_Mirzakhani_in_Seoul_2014.jpg"),
    license: ["CC BY-SA 2.0 DE", "https://creativecommons.org/licenses/by-sa/2.0/de/"],
    whole: true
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
