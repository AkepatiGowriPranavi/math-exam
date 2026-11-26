// Question bank: edit this file alone to update the exam content and duration.
const EXAM = {
  title: "Mathematics Exam",
  durationMinutes: 10,
  questions: [
    {
      id: 1,
      type: "number",
      text: "Solve for x: 3x + 7 = 25.",
      marks: 1,
      answer: 6,
      explanation: "Subtract 7 from both sides to get 3x = 18, then divide by 3. Therefore, x = 6."
    },
    {
      id: 2,
      type: "mcq",
      text: "What is the area of a circle with radius 7 cm? Use π = 22/7.",
      marks: 1,
      options: ["44 cm²", "154 cm²", "308 cm²", "49 cm²"],
      answer: 1,
      explanation: "The area is πr² = (22/7) × 7² = 154 cm²."
    },
    {
      id: 3,
      type: "number",
      text: "What is the sum of the first 10 positive integers?",
      marks: 1,
      answer: 55,
      explanation: "Using n(n + 1)/2, the sum is 10 × 11 / 2 = 55."
    }
  ]
};
