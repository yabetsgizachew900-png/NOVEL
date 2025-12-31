
import { Chapter, CharacterStats } from './types';

export const NOVEL_TITLE = "Vesper's Veil: The Nightmare Descent";
export const SYNOPSIS = "The sky didn't fall; it dissolved. The Nightmare Spell has claimed Vesper. Kaelen, a street-smart scavenger, is thrust into the First Nightmare. In a reality where your 'True Name' is your soul and your 'Aspect' is your only prayer, Kaelen must claw his way through a landscape of visceral horror and tactical combat. The Origin begins here.";

export const INITIAL_STATS: CharacterStats = {
  name: "Kaelen",
  rank: "Dormant (First Nightmare Participant)",
  essence: 0,
  maxEssence: 100,
  attributes: [
    "True Name: [The Silent Witness]",
    "Aspect: [Void Stalker]",
    "Aspect Rank: Divine",
    "Flaw: [Echoes of the Slain] - You feel the last sensations of those you kill."
  ],
  memories: ["Jagged Shard (Rank: Awakened)"],
  description: "A young man with eyes like burning embers. He is a pragmatic survivalist with a sharp tongue and a sharper blade."
};

const rawTitles = [
  "Sequence 0: The Shattered Sky (The Origin)",
  "A Cold Awakening",
  "The First Trial",
  "Blood on the Snow",
  "Whispers of the Void",
  "Tactical Retreat",
  "The Iron Guardian",
  "Aspect Awakening",
  "Shadow Step",
  "The Hollow King",
  "Memories of Ruin",
  "The Price of Essence",
  "Desperate Gamble",
  "Labyrinth of Nightmares",
  "First Kill",
  "The Weaver's Omen",
  "Silent Witness",
  "Rites of Passage",
  "Void Resonance",
  "The Cursed Memory"
];

// Generate 100 chapters including Sequence 0
export const INITIAL_CHAPTERS: Chapter[] = Array.from({ length: 100 }).map((_, index) => {
  const title = rawTitles[index] || `Sequence ${index}: ${[
    "Edge of Destruction", "Flesh and Steel", "Void Pulse", "Nightmare Grasp",
    "Eternal Hunger", "The Broken Throne", "Soul Weaving", "Twilight Conflict"
  ][index % 8]}`;
  
  return {
    id: index,
    title,
    isGenerated: false
  };
});
