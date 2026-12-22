/** Illustrative reference content; never a learning record or generated teaching source. */
export const lessonSteps = ["Read", "Predict", "Explain"] as const;
export const predictionReference = {
  question: "Which values can we exclude?",
  description: "Find 14 in [2, 4, 6, 8, 10, 12, 14, 16]. The first midpoint is 8. Choose the values that cannot contain the target.",
  options: [
    { value: "lower", label: "2, 4, 6 and 8", description: "The midpoint and every value before it." },
    { value: "upper", label: "10, 12, 14 and 16", description: "Every value after the midpoint." },
    { value: "midpoint", label: "Only 8", description: "Keep every other value in the search window." },
  ],
  feedback: {
    lower: "14 is greater than 8. In a sorted list, every value through 8 is too small, so the lower bound moves to index 4.",
    upper: "That would discard 14 itself. Since the target is greater than 8, keep the values after the midpoint and exclude 2, 4, 6 and 8.",
    midpoint: "The sorted order lets us exclude more than the midpoint. Every value before 8 is smaller too, so exclude 2, 4, 6 and 8 together.",
  },
} as const;

export const referenceArtwork = [
  { id: "learning-folio", title: "One idea in focus", file: "learning-folio.png", alt: "Four ivory folios on a sage base, with one edged in teal.", use: "Lesson introductions and saved-learning empty states. A metaphor for focus, never a search diagram." },
  { id: "connected-study", title: "Ideas in sequence", file: "connected-study.png", alt: "Three ivory stepping blocks joined by an inset teal ribbon.", use: "Course introductions and study-plan references. A metaphor for connection, never evidence of completion." },
] as const;
