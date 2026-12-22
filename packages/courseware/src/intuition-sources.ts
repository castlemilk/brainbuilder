/** Supplemental primary evidence; preserve the earlier reviewed source registries. */
export const intuitionSources = [
  { id: "fenwick-original", title: "Peter M. Fenwick: A new data structure for cumulative frequency tables (1994)",
    url: "https://static.aminer.org/pdf/PDF/001/073/976/a_new_data_structure_for_cumulative_frequency_tables.pdf",
    section: "Software—Practice & Experience 24(3), pp. 330–331; DOI 10.1002/spe.4380240306: Read cumulative frequency and Update frequency",
    scope: "Primary paper: least-significant set bit selects block width, prefix queries subtract it, and point increments add it. Assignment delta and the original receipt examples are independently derived." },
  { id: "mit-lru", title: "MIT: Cache replacement strategies",
    url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c14/c14s1/",
    section: "Annotated slide text: Strategies for choosing the line to replace",
    scope: "LRU replaces the resident accessed furthest in the past and updates the last-use order. The game’s get/put/miss-no-insert API is the original Brainbuilder public exercise convention." },
];
