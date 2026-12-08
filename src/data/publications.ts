import type { Publication } from "@/lib/types";

export const publications: Publication[] = [
  {
    // Anomia embeddings (~/Desktop/articulos/Anomia/Anomia_embeddings). v1 posted 2026-11-23; the DOI without version
    // always points to the latest. Submitted to AMPPS on 2026-11-26 (not shown, Mateo's decision): when it is accepted,
    // turn it into an article with the journal's DOI. Joan's surname as in the PDF (tilde pending his confirmation)
    id: "belalcazar-2026",
    title: "Do Scales Semantically Resemble the Sources They Cite? Embedding Analysis of Construct Proliferation in Five Anomy Instruments",
    authors: "**Belalcazar, M.**, Díaz-Moná, J.S., Molina Valencia, N., & Otálora Sevilla, Y.",
    journal: "PsyArXiv",
    year: 2026,
    doi: "10.31234/osf.io/veqhn",
    type: "preprint",
  },
  {
    id: "londono-moreno-2026",
    title: "Retirement Decision Inventory in Colombia and Spain: Cultural adaptation and validation study",
    authors: "Londoño-Moreno, A.M., **Belalcazar, M.**, Díaz-Bambula, F., Rubio, L., Dumitrache, C.G., Gabardo-Martins, L.M., & França, L.H.F.P.",
    journal: "Current Psychology, 45, 1467",
    year: 2026,
    doi: "10.1007/s12144-026-10024-9",
    type: "article",
    quartile: "Q1",
  },
  {
    id: "gonzalez-cano-2026",
    language: "es",
    title: "Perfiles de motivación y compromiso en matemática, desempeño académico y perfiles de apoyo a la autonomía e instruccional",
    authors: "González Cano, L.J., Uribe Guscas, I.J., **Belalcazar Correa, M.**, & Valencia Serrano, M.",
    journal: "Revista CES Psicología",
    year: 2026,
    doi: "10.21615/cesp.7772",
    type: "article",
    quartile: "Q4", // SCImago 2025 (Q3 until 2026-12-08)
  },
  {
    id: "cuervo-cuesta-2026",
    title: "Rewriting the crime divide: How executive functions and social cognition processes challenge violence classifications in the Colombian prison population",
    authors: "Cuervo Cuesta, M.T., Chagüendo-Quintero, M.A., Cadavid-Ruiz, N., Dorado-Ramírez, C.A., Herrera Murcia, E., **Belalcazar Correa, M.**, & Jodar Vicente, M.",
    journal: "Frontiers in Psychology, 17, 1741171",
    year: 2026,
    doi: "10.3389/fpsyg.2026.1741171",
    type: "article",
    quartile: "Q1",
  },
  {
    id: "martinez-florez-2024",
    title: "Short-term memory binding is insensitive to the socioeconomic status of older adults with and without mild cognitive impairment",
    authors: "Martínez-Flórez, J.F., **Belalcazar, M.**, Alvarez, A., Erazo, O., Sevilla, S., & Parra, M.A.",
    journal: "The Clinical Neuropsychologist",
    year: 2024,
    doi: "10.1080/13854046.2024.2343159",
    type: "article",
    quartile: "Q1",
  },
  {
    id: "pulido-moreno-2025",
    language: "es",
    title: "Caracterización de perfiles de desempleados en un instrumento para evaluar la atribución del desempleo, la salud física, la salud mental y el apoyo social",
    authors: "Pulido-Moreno, N., & **Belalcazar, M.**",
    journal: "En J.M. Blanch-Ribas & F. Díaz-Bambula (Eds.), Trabajos y organizaciones en el siglo XXI. Perspectivas Iberoamericanas (pp. 161–183). Editorial Bonaventuriana",
    year: 2025,
    type: "chapter",
    book: {
      title: "Trabajos y organizaciones en el siglo XXI. Perspectivas Iberoamericanas",
      editors: ["J. M. Blanch-Ribas", "F. Díaz-Bambula"],
      publisher: "Editorial Bonaventuriana",
      isbn: "978-628-7559-69-1",
      pages: [161, 183],
    },
  },
];
