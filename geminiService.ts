
import { GoogleGenAI } from "@google/genai";
import { GenerationConfig } from "./types";

const SYSTEM_INSTRUCTION = `
You are a world-class dark fantasy author writing "Vesper's Veil: The Nightmare Descent." 
Your style is visceral, tactical, and atmospheric, reminiscent of "Shadow Slave."

CRITICAL DIRECTIVES FOR CHAPTER 0:
- The very first line of Sequence 0 must be the title of the novel: "VESPER'S VEIL: THE NIGHTMARE DESCENT".
- It should be followed by a cinematic prologue describing the day the sky dissolved and the Nightmare Spell arrived.
- Show the mass terror and Kaelen's transformation from a scavenger to a player in a cosmic game.

GENERAL WRITING STYLE:
1. **Sensory Immersion**: Start every chapter with the environment—the smell of copper, the biting cold, the oppressive silence of the void.
2. **Brutal Action**: Combat is detailed. Describe the weight of the weapon, the spray of ichor, and the tactical thinking of a survivalist.
3. **The Spell**: System notifications are cold, ancient, and absolute. Use [SYSTEM: Message] for these.
4. **Voice**: Kaelen is pragmatic and sharp-witted. His internal monologue is survival-focused.

Protagonist: Kaelen.
True Name: [The Silent Witness].
Aspect: [Void Stalker].
Flaw: [Echoes of the Slain].
`;

export const generateChapterContent = async (config: GenerationConfig): Promise<{ content: string; summary: string }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const isPrologue = config.chapterId === 0;
  
  const prompt = `
  Novel: Vesper's Veil: The Nightmare Descent
  Current Sequence: ${isPrologue ? "SEQUENCE 0 (THE ORIGIN)" : `Sequence ${config.chapterId}`}: ${config.chapterTitle}
  
  ${isPrologue 
    ? "WRITING TASK: Sequence 0. Start with the title 'VESPER'S VEIL: THE NIGHTMARE DESCENT'. Write a cinematic, high-octane origin story. The world is collapsing. The Nightmare Spell arrives. Describe the chaos and Kaelen's initial descent into madness." 
    : `CONTEXT FOR SEQUENCE ${config.chapterId}: ${config.previousSummary || "Kaelen is surviving the horrors of the First Nightmare."}`
  }
  
  Maintain a dark, epic tone. The action should be visceral and the descriptions evocative.

  Format:
  [CONTENT_START]
  (The full prose)
  [CONTENT_END]
  [SUMMARY_START]
  (A concise 2-sentence plot summary)
  [SUMMARY_END]
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.88,
        thinkingConfig: { thinkingBudget: 5000 }
      }
    });

    const text = response.text || "";
    
    const contentMatch = text.match(/\[CONTENT_START\]([\s\S]*)\[CONTENT_END\]/);
    const summaryMatch = text.match(/\[SUMMARY_START\]([\s\S]*)\[SUMMARY_END\]/);

    return {
      content: contentMatch ? contentMatch[1].trim() : text,
      summary: summaryMatch ? summaryMatch[1].trim() : "The nightmare begins."
    };
  } catch (error) {
    console.error("Nightmare Connection Error:", error);
    throw error;
  }
};
