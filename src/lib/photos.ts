import ashauer from "../assets/scientists/ashauer.webp";
import curie from "../assets/scientists/curie.webp";
import lutz from "../assets/scientists/lutz.webp";
import mirzakhani from "../assets/scientists/mirzakhani.webp";
import rubin from "../assets/scientists/rubin.webp";
import type { Area } from "./copy.ts";

/** Sem `by`, o autor é desconhecido. `whole`: a licença vale só para a foto inteira, neste tamanho e com a marca. */
type Photo = { src: string; by?: string; from?: string; page: string; license?: [string, string]; whole?: true };
const commons = (name: string) => `https://commons.wikimedia.org/wiki/File:${name}`;

/** As fotos do cartão, todas do Wikimedia Commons, só recortadas. Sem licença anotada, é domínio público. Foto nova entra aqui para ganhar o crédito no rodapé. */
export const PHOTOS: Record<Area, Photo> = {
  math: {
    src: mirzakhani,
    by: "Gert-Martin Greuel",
    from: "Mathematisches Forschungsinstitut Oberwolfach",
    page: commons("Maryam_Mirzakhani_in_Seoul_2014.jpg"),
    license: ["CC BY-SA 2.0 DE", "https://creativecommons.org/licenses/by-sa/2.0/de/"],
    whole: true
  },
  physics: { src: ashauer, from: "CNPq", page: commons("Sonja_Ashauer.jpg") },
  chemistry: { src: curie, by: "Henri Manuel", page: commons("Marie_Curie_c._1920s.jpg") },
  biology: { src: lutz, by: "National Photo Company", from: "Library of Congress", page: commons("Bertha_Lutz_1925.jpg") },
  astronomy: {
    src: rubin,
    by: "NOIRLab/NSF/AURA",
    page: commons("Vera_Rubin_measuring_spectra.jpg"),
    license: ["CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/"]
  }
};
