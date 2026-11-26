/**
 * STITCHED – Journal Prompts & Daily Inspiration System
 * Curated collection of reflective, sensory, and nostalgic writing prompts.
 */

const PromptsManager = {
  prompts: [
    "What was the highlight of your day, even if it was just five quiet minutes?",
    "What is one little thing that made you smile today without expecting it?",
    "What song or melody felt like the soundtrack of your day today?",
    "If today had a color, texture, or scent, what would it be?",
    "Who made your day a little warmer or easier simply by being there?",
    "What is something you never want your future self to forget about this week?",
    "Describe today's mood using only three carefully chosen words.",
    "What is a delicious meal, drink, or treat you enjoyed recently?",
    "What is something ordinary you saw today that felt unexpectedly poetic?",
    "What is a challenge you faced today, and how did you navigate through it?",
    "What is one thing you are profoundly grateful for right in this exact moment?",
    "If you could pause time and preserve one moment from this month in a glass jar, which one?",
    "What is a cozy ritual that makes you feel grounded and at home?",
    "What book, quote, or sentence resonated deeply with you lately?",
    "Write down a small kindness you witnessed or received today.",
    "What made you laugh until your stomach hurt recently?",
    "Where is a place you visited recently that gave you a sense of wonder?",
    "What advice would your wiser, 80-year-old self give you tonight?",
    "What is a tiny victory you accomplished today that nobody else noticed?",
    "What is a scent that immediately transports you back to childhood?",
    "If you could write a thank-you note to anyone today, who would it be and why?",
    "What are three physical details of your surroundings right now (light, sound, fabric)?",
    "What is a dream or gentle ambition you are quietly nurturing right now?"
  ],

  currentPromptIndex: 0,

  init() {
    this.currentPromptIndex = Math.floor(Math.random() * this.prompts.length);
  },

  getRandomPrompt() {
    let newIndex;
    do {
      newIndex = Math.floor(Math.random() * this.prompts.length);
    } while (newIndex === this.currentPromptIndex && this.prompts.length > 1);
    this.currentPromptIndex = newIndex;
    return this.prompts[this.currentPromptIndex];
  },

  getCurrentPrompt() {
    return this.prompts[this.currentPromptIndex];
  }
};

window.PromptsManager = PromptsManager;
