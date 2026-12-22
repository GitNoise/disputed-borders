// SIPRI figures for states that are parties to the disputes on the maps,
// from its 2026 releases, read on sipri.org in December 2026. Rises are in
// real terms.

// Trends in World Military Expenditure, 2025 (April 2026). US$ bn. Each of
// the five disputes territory with another one: China with India and Japan,
// Russia with Ukraine and Japan. China, Russia and Ukraine are estimates.
// rise: real-terms change from 2024, per cent.
export const RIVALS = [
  { state: "CHINA", billions: 336, rise: 7.4 },
  { state: "RUSSIA", billions: 190, rise: 5.9 },
  { state: "INDIA", billions: 92, rise: 8.9 },
  { state: "UKRAINE", billions: 84, rise: 20 },
  { state: "JAPAN", billions: 62, rise: 9.7 },
]
// The disputed areas each figure belongs to, by continent and Natural
// Earth name, as the parties to them are recorded there.
const UKRAINE_AREAS = { Europe: ["Crimea", "Donetsk People's Republic", "Luhansk People's Republic"] }
const KASHMIR_AREAS = {
  Asia: ["Azad Kashmir", "Gilgit-Baltistan", "Jammu and Kashmir", "Junagadh and Manavadar", "Shaksam Valley", "Siachen Glacier"],
}
const TAIWAN_AREAS = { Asia: ["Paracel Is.", "Pinnacle Is.", "Spratly Is.", "Taiwan"] }

export const UKRAINE_SPENDING = {
  value: "40%",
  text: ["of Ukraine's GDP went", "to its military in 2025,", "a world high"],
  areas: UKRAINE_AREAS,
}
export const TAIWAN_SPENDING = { value: "+14%", text: ["Taiwan's military", "spending in 2025"], areas: TAIWAN_AREAS }
export const PAKISTAN_SPENDING = { value: "+11%", text: ["Pakistan's military", "spending in 2025, after", "the May clash with India"], areas: KASHMIR_AREAS }

// Trends in International Arms Transfers, 2025 (March 2026).
export const UKRAINE_IMPORTS = { value: "9.7%", text: ["of major-arms imports", "went to Ukraine, 2021–25"], areas: UKRAINE_AREAS }
export const KASHMIR_IMPORTS = { value: "12.4%", text: ["to India and Pakistan", "over the same years"], areas: KASHMIR_AREAS }

// SIPRI Yearbook 2026, chapter 2.
export const INTERSTATE = {
  value: "6",
  text: ["interstate armed", "conflicts in 2025,", "up from 3. Two are", "over areas on these maps:"],
  areas: { ...UKRAINE_AREAS, ...KASHMIR_AREAS },
}
