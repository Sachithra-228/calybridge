/** An invented person, used on the Directions page. `uses` points at the lines of EXPERIENCE that support the move. */
export const EXPERIENCE = [
  "Led a team of 12 across two shifts",
  "Cut average call waiting time by a third",
  "Trained 40 new starters over three years",
  "Wrote the team’s call handling guide",
  "Handled shift rosters and leave for the team",
  "Sat on interview panels for new agents",
];

export const DIRECTIONS = [
  {
    band: "Direct",
    meaning: "Work you could step into now.",
    role: "Customer operations supervisor",
    uses: [0, 1],
    next: "Update the CV to lead with team results, then speak to two people already in the role.",
  },
  {
    band: "Transfer",
    meaning: "The same strengths in a different setting.",
    role: "Training coordinator",
    uses: [2, 3],
    next: "Turn the call handling guide into a short portfolio piece to show at interviews.",
  },
  {
    band: "Bridge",
    meaning: "Open to you after some learning.",
    role: "Human resources officer",
    uses: [4, 5],
    next: "Compare two part-time HR certificates and ask what employers accept.",
  },
];
