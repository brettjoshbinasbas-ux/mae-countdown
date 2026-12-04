export interface SpecialMessageConfig {
  salutation: string;
  paragraphs: string[];
  closing: string;
  signature: string;
  date: string;
}

export const specialMessageData: SpecialMessageConfig = {
  salutation: "Dear Mae,",
  paragraphs: [
    "[Creator Note: This is the emotional finale of the gift. You can edit this anytime with your most heartfelt letter for Mae!]",
    "Thank you for being such an extraordinary, fun, and caring friend. You bring so much joy, laughter, and brightness to everyone around you.",
    "Watching you grow, laugh, and navigate life is such a wonderful privilege. Never doubt your worth or your unique spark. Keep doing what you love and simply being your awesome self.",
    "On this birthday and for all the days that follow, we wish you peace, good health, great music, endless sweet treats, and endless reasons to smile."
  ],
  closing: "Happy Birthday, Mae! 💜",
  signature: "With all our love and warmth,\nFrom everyone who cherishes you",
  date: "Birthday Milestone"
};
