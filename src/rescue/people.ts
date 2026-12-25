// Tudo aqui é inventado: nomes, idades, cidades, abrigos e conversas. Sem sobrenome e sem crianças, de propósito.
import type { Lang } from "../lib/copy.ts";
import type { Face } from "./Portrait.tsx";

export type Status = "missing" | "found";
/** `say` são as falas da conversa: quem disse (vazio é anônimo) e o quê. */
type Words = { when: string; shelter?: string; say: [string, string][] };
export type Person = { name: string; age: number; city: number; status: Status; face: Face } & Record<Lang, Words>;

export const PEOPLE: Person[] = [
  {
    name: "Noemi", age: 67, city: 0, status: "missing",
    face: { skin: "#e3b491", hair: "#d9d5cd", cut: "bun", wear: "#8a5a6b", back: "#b9cfd0", glasses: true, old: true },
    pt: { when: "1 hora", say: [["Filha", "Minha mãe mora atrás do mercado. Alguém passou por lá hoje?"], ["", "Passei de barco de manhã. As casas daquele lado estavam vazias."], ["Voluntária", "Tem gente dessa rua no ginásio da escola. Vou perguntar por ela."]] },
    en: { when: "1 hour", say: [["Daughter", "My mother lives behind the market. Has anyone been there today?"], ["", "I went by boat this morning. The houses on that side were empty."], ["Volunteer", "There are people from that street at the school gym. I'll ask about her."]] }
  },
  {
    name: "Vicente", age: 41, city: 1, status: "found",
    face: { skin: "#8d5a3c", hair: "#2a211e", cut: "short", wear: "#3f6f73", back: "#e6cfa6", beard: true },
    pt: { when: "20 minutos", shelter: "Ginásio da escola", say: [["Vicente", "Estou bem. Perdi o celular, por isso não respondi ninguém."], ["Colega", "Que bom ler isso. Precisa de alguma coisa?"], ["Vicente", "Roupa seca, tamanho M. Pode deixar na entrada."]] },
    en: { when: "20 minutes", shelter: "School gym", say: [["Vicente", "I'm fine. I lost my phone, that's why I didn't answer anyone."], ["Coworker", "So good to read this. Do you need anything?"], ["Vicente", "Dry clothes, size M. You can leave them at the entrance."]] }
  },
  {
    name: "Iara", age: 29, city: 2, status: "missing",
    face: { skin: "#b9805a", hair: "#241c1b", cut: "long", wear: "#c08a3e", back: "#c9d3bd" },
    pt: { when: "3 horas", say: [["Irmão", "Ela foi ajudar uma vizinha e não voltou para casa."], ["", "Força. Compartilhei com o pessoal da rua de cima."]] },
    en: { when: "3 hours", say: [["Brother", "She went to help a neighbor and didn't come back home."], ["", "Stay strong. I shared it with the people from the street above."]] }
  },
  {
    name: "Alzira", age: 74, city: 2, status: "found",
    face: { skin: "#6f4630", hair: "#cfcac2", cut: "curly", wear: "#5d6f94", back: "#e3c7b4", old: true },
    pt: { when: "40 minutos", shelter: "Salão da igreja", say: [["Voluntário", "Dona Alzira está aqui com o cachorro dela. Os dois jantaram."], ["Neta", "Obrigada. Diz que amanhã cedo eu chego aí."]] },
    en: { when: "40 minutes", shelter: "Church hall", say: [["Volunteer", "Alzira is here with her dog. They both had dinner."], ["Granddaughter", "Thank you. Tell her I'll be there early tomorrow."]] }
  },
  {
    name: "Tomás", age: 35, city: 0, status: "missing",
    face: { skin: "#f0c9a8", hair: "#8a5a34", cut: "cap", wear: "#53735a", back: "#bcc9d6" },
    pt: { when: "5 horas", say: [["Esposa", "Ele saiu com o barco do tio para buscar gente na beira do rio."], ["", "Vi dois barcos amarrados perto da ponte. Vou voltar lá quando clarear."]] },
    en: { when: "5 hours", say: [["Wife", "He took his uncle's boat to pick people up by the river."], ["", "I saw two boats tied up near the bridge. I'll go back at first light."]] }
  },
  {
    name: "Dalva", age: 52, city: 0, status: "found",
    face: { skin: "#a86f4b", hair: "#4a2c25", cut: "bob", wear: "#a8534a", back: "#cddadb", glasses: true },
    pt: { when: "2 horas", shelter: "Escola do bairro", say: [["Dalva", "Consegui chegar na escola. Aqui tem lugar e comida quente."], ["Vizinho", "Então vou levar minha mãe para aí."]] },
    en: { when: "2 hours", shelter: "Neighborhood school", say: [["Dalva", "I made it to the school. There is room and hot food here."], ["Neighbor", "Then I'll take my mother there."]] }
  },
  {
    name: "Elói", age: 58, city: 1, status: "missing",
    face: { skin: "#d9a27c", hair: "#8f8a84", cut: "bald", wear: "#4f5b66", back: "#dccdb0", beard: true, old: true },
    pt: { when: "4 horas", say: [["Sobrinha", "Meu tio toma remédio todo dia. Se alguém souber dele, escreva aqui."], ["Enfermeira", "Deixei o nome dele nos três abrigos do centro."]] },
    en: { when: "4 hours", say: [["Niece", "My uncle takes medicine every day. If you know anything, write here."], ["Nurse", "I left his name at the three shelters downtown."]] }
  },
  {
    name: "Ravi", age: 23, city: 1, status: "found",
    face: { skin: "#7a4c33", hair: "#1d1715", cut: "locs", wear: "#cf9a3f", back: "#b5c8bb" },
    pt: { when: "1 hora", shelter: "Ginásio da escola", say: [["Ravi", "Cheguei no ginásio com meus pais. Estamos os três bem."], ["Prima", "Já avisei o resto da família."]] },
    en: { when: "1 hour", shelter: "School gym", say: [["Ravi", "I got to the gym with my parents. All three of us are fine."], ["Cousin", "I've told the rest of the family."]] }
  }
];

export type Filter = { name: string; city: number | null; age: number | null; status: Status | null };
export const EVERYONE: Filter = { name: "", city: null, age: null, status: null };
/** As três faixas de idade da busca. */
const AGES: [number, number][] = [[18, 39], [40, 59], [60, 200]];
const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

export const search = (f: Filter) =>
  PEOPLE.filter((p) => plain(p.name).includes(plain(f.name)) && (f.city === null || p.city === f.city) && (f.age === null || (p.age >= AGES[f.age][0] && p.age <= AGES[f.age][1])) && (f.status === null || p.status === f.status));
