/** Invented people and places for the admin preview. Replace with real data once there is sign-in and a database. */
export type Group = "bank" | "uni";
export type Person = { id: number; name: string; group: Group; was: string; stage: number; good: string[]; way?: "Direct" | "Transfer" | "Bridge"; aim?: string };
export type Match = { id: number; person: number; role: string; place: string; mode: string; why: [need: string, proof: string][]; gap?: string; state: "new" | "asked" | "later" };
export type Session = { slot: string; person?: number; group: Group; title?: string };

export const GROUPS: Record<Group, string> = { bank: "Bank team", uni: "University" };

/** The six places a person can be. `act` is what the team does next for someone standing there. */
export const STAGES = [
  { name: "Invited", act: "Send a reminder", hint: "Waiting for a CV" },
  { name: "CV in", act: "Send their draft", hint: "Read, ready to go back to them" },
  { name: "Reading draft", act: "Send a reminder", hint: "Checking what we understood" },
  { name: "To sign off", act: "Sign it off", hint: "Needs a consultant" },
  { name: "Ready to talk", act: "Plan a session", hint: "Signed off, no session yet" },
  { name: "Session planned", act: "See the session", hint: "Has a time to talk" },
];

export const PEOPLE: Person[] = [
  { id: 1, name: "Kasun Perera", group: "bank", was: "Contact centre team leader", stage: 3, good: ["Led a team of 12 through a system change", "Trained new starters for three years"], way: "Direct", aim: "Customer operations supervisor" },
  { id: 2, name: "Dilani Fernando", group: "bank", was: "Branch service officer", stage: 5, good: ["Settled complaints face to face", "Kept daily cash records without error"], way: "Transfer", aim: "Guest relations executive" },
  { id: 3, name: "Ruwan Silva", group: "bank", was: "Payments clerk", stage: 1, good: ["Checked 200 payments a day", "Wrote the team's how-to notes"] },
  { id: 4, name: "Hashini Jayasuriya", group: "bank", was: "Loan processing officer", stage: 4, good: ["Explained loan terms to first-time borrowers", "Managed files for four branches"], way: "Bridge", aim: "Human resources officer" },
  { id: 5, name: "Imran Farook", group: "bank", was: "Card operations analyst", stage: 2, good: ["Found the cause of repeat card failures", "Built weekly reports in Excel"], way: "Transfer", aim: "Data quality analyst" },
  { id: 6, name: "Tharushi Gunawardena", group: "bank", was: "Contact centre adviser", stage: 0, good: [] },
  { id: 7, name: "Nimal Rathnayake", group: "bank", was: "Facilities coordinator", stage: 3, good: ["Ran supplier contracts for two offices", "Planned an office move over one weekend"], way: "Direct", aim: "Operations coordinator" },
  { id: 8, name: "Priya Selvaraj", group: "bank", was: "Quality listener", stage: 1, good: ["Coached advisers from call recordings", "Speaks Tamil, Sinhala and English"] },
  { id: 9, name: "Sanduni Herath", group: "uni", was: "BSc Management, final year", stage: 4, good: ["Ran the student welfare desk", "Organised an event for 300 people"], way: "Direct", aim: "Events assistant" },
  { id: 10, name: "Yohan Dias", group: "uni", was: "BSc Computing, final year", stage: 5, good: ["Built a timetable app classmates use", "Tutored first-year students"], way: "Direct", aim: "Junior support engineer" },
  { id: 11, name: "Fathima Rizna", group: "uni", was: "BA Languages, final year", stage: 1, good: ["Translated for a health clinic", "Writes for the student paper"] },
  { id: 12, name: "Chamod Bandara", group: "uni", was: "BSc Statistics, final year", stage: 2, good: ["Analysed bus delays for a project", "Worked weekends in a shop"], way: "Transfer", aim: "Data quality analyst" },
  { id: 13, name: "Kavindi Weerasinghe", group: "uni", was: "BSc Psychology, final year", stage: 3, good: ["Listened on a student support line", "Led a research group of five"], way: "Bridge", aim: "Learning coordinator" },
  { id: 14, name: "Arjun Nadarajah", group: "uni", was: "BCom, final year", stage: 0, good: [] },
  { id: 15, name: "Malsha Abeykoon", group: "uni", was: "BSc Tourism, final year", stage: 0, good: [] },
];

export const MATCHES: Match[] = [
  { id: 1, person: 2, role: "Guest relations executive", place: "Hotel, Kandy", mode: "On site", why: [["Calm with unhappy guests", "Settled complaints face to face"], ["Careful with records", "Kept daily cash records without error"]], gap: "Hotel booking software", state: "new" },
  { id: 2, person: 10, role: "Junior support engineer", place: "Software company, Colombo", mode: "Hybrid", why: [["Can build and fix", "Built a timetable app classmates use"], ["Explains clearly", "Tutored first-year students"]], state: "new" },
  { id: 3, person: 9, role: "Events assistant", place: "Conference centre, Colombo", mode: "On site", why: [["Has run an event", "Organised an event for 300 people"], ["Good with people", "Ran the student welfare desk"]], gap: "Working with outside suppliers", state: "asked" },
  { id: 4, person: 4, role: "People operations assistant", place: "Garment company, Gampaha", mode: "Hybrid", why: [["Explains rules kindly", "Explained loan terms to first-time borrowers"], ["Keeps files in order", "Managed files for four branches"]], gap: "Labour law basics", state: "new" },
];

export const DAYS = ["Mon 4 Jan", "Tue 5 Jan", "Wed 6 Jan", "Thu 7 Jan", "Fri 8 Jan"];
export const TIMES = ["9:00", "10:30", "13:30", "15:00"];
export const SESSIONS: Session[] = [
  { slot: "0-1", person: 2, group: "bank" },
  { slot: "2-0", person: 10, group: "uni" },
  { slot: "3-2", group: "uni", title: "CV workshop" },
  { slot: "1-3", group: "bank", title: "Welcome meeting" },
];
