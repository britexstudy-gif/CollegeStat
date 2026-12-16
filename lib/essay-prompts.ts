import type { University } from "./domain";

export type EssayPromptItem = {
  prompt: string;
  limit: string;
  required: boolean;
};

export type EssayPromptSet = {
  title: string;
  cycle: string;
  note?: string;
  source_url: string;
  items: EssayPromptItem[];
};

const MIT_PROMPTS: EssayPromptSet = {
  title: "MIT Short-Answer Essays & Questions",
  cycle: "2026/27",
  note: "MIT uses four short-answer essays (100–200 words) and three brief responses (40–50 words) instead of a single long personal statement.",
  source_url: "https://mitadmissions.org/apply/firstyear/essays-activities-academics/",
  items: [
    {
      prompt: "What field of study appeals to you the most right now? Reflect on what has led you to this interest.",
      limit: "100–200 words",
      required: true,
    },
    {
      prompt: "While some reach their goals following well-trodden paths, others blaze their own trails achieving the unexpected. In what ways have you done something different than what was expected in your educational journey?",
      limit: "100–200 words",
      required: true,
    },
    {
      prompt: "How have your personal and academic experiences influenced the types of problems you would want to tackle with an MIT education and the impact you aim to make on your community?",
      limit: "100–200 words",
      required: true,
    },
    {
      prompt: "How did you manage a situation or challenge that you didn't expect? What did you learn from it?",
      limit: "100–200 words",
      required: true,
    },
    {
      prompt: "What do you do just for fun?",
      limit: "40–50 words",
      required: true,
    },
    {
      prompt: "Who is someone you admire, whether you know them personally or look up to them from afar? Tell us why.",
      limit: "40–50 words",
      required: true,
    },
    {
      prompt: "What's a topic, academic or non-academic, that you could talk about for hours?",
      limit: "40–50 words",
      required: true,
    },
  ],
};

const UCAS_2027_PROMPTS: EssayPromptSet = {
  title: "UCAS Personal Statement (3 Structured Questions)",
  cycle: "2026/27",
  note: "For 2026 & 2027 entry, UCAS replaced the free-form essay with three structured questions sharing a 4,000-character total limit (minimum 350 characters per question).",
  source_url: "https://www.ucas.com/applying/applying-to-university/writing-your-personal-statement/the-new-personal-statement-for-2026-entry",
  items: [
    {
      prompt: "Why do you want to study this course or subject?",
      limit: "Part of 4,000 chars",
      required: true,
    },
    {
      prompt: "How have your qualifications and studies helped you to prepare for this course or subject?",
      limit: "Part of 4,000 chars",
      required: true,
    },
    {
      prompt: "What else have you done to prepare outside of education, and why are these experiences useful?",
      limit: "Part of 4,000 chars",
      required: true,
    },
  ],
};

const COMMON_APP_PROMPTS: EssayPromptSet = {
  title: "Common App Personal Essay",
  cycle: "2026/27",
  note: "Choose 1 of 7 prompts (250–650 words). Many selective universities also require school-specific supplemental questions inside Common App.",
  source_url: "https://www.commonapp.org/apply/essay-prompts",
  items: [
    {
      prompt: "Some students have a background, identity, interest, or talent that is so meaningful they believe their application would be incomplete without it. If this sounds like you, then please share your story.",
      limit: "250–650 words · Choose 1",
      required: false,
    },
    {
      prompt: "The lessons we take from obstacles we encounter can be fundamental to later success. Recount a time when you faced a challenge, setback, or failure. How did it affect you, and what did you learn from the experience?",
      limit: "250–650 words · Choose 1",
      required: false,
    },
    {
      prompt: "Reflect on a time when you questioned or challenged a belief or idea. What prompted your thinking? What was the outcome?",
      limit: "250–650 words · Choose 1",
      required: false,
    },
    {
      prompt: "Reflect on something that someone has done for you that has made you happy or thankful in a surprising way. How has this gratitude affected or motivated you?",
      limit: "250–650 words · Choose 1",
      required: false,
    },
    {
      prompt: "Discuss an accomplishment, event, or realization that sparked a period of personal growth and a new understanding of yourself or others.",
      limit: "250–650 words · Choose 1",
      required: false,
    },
    {
      prompt: "Describe a topic, idea, or concept you find so engaging that it makes you lose all track of time. Why does it captivate you? What or who do you turn to when you want to learn more?",
      limit: "250–650 words · Choose 1",
      required: false,
    },
    {
      prompt: "Share an essay on any topic of your choice. It can be one you've already written, one that responds to a different prompt, or one of your own design.",
      limit: "250–650 words · Choose 1",
      required: false,
    },
  ],
};

const UC_PIQ_PROMPTS: EssayPromptSet = {
  title: "University of California Personal Insight Questions (PIQs)",
  cycle: "2026/27",
  note: "Choose any 4 of the 8 questions to answer. Each response is capped at 350 words.",
  source_url: "https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-freshman/personal-insight-questions.html",
  items: [
    { prompt: "Describe an example of your leadership experience in which you have positively influenced others, helped resolve disputes or contributed to group efforts over time.", limit: "Max 350 words · Choose 4 of 8", required: false },
    { prompt: "Every person has a creative side, and it can be expressed in many ways: problem solving, original and innovative thinking, and artistically, to name a few. Describe how you express your creative side.", limit: "Max 350 words · Choose 4 of 8", required: false },
    { prompt: "What would you say is your greatest talent or skill? How have you developed and demonstrated that talent over time?", limit: "Max 350 words · Choose 4 of 8", required: false },
    { prompt: "Describe how you have taken advantage of a significant educational opportunity or worked to overcome an educational barrier you have faced.", limit: "Max 350 words · Choose 4 of 8", required: false },
    { prompt: "Describe the most significant challenge you have faced and the steps you have taken to overcome this challenge. How has this challenge affected your academic achievement?", limit: "Max 350 words · Choose 4 of 8", required: false },
    { prompt: "Think about an academic subject that inspires you. Describe how you have furthered this interest inside and/or outside of the classroom.", limit: "Max 350 words · Choose 4 of 8", required: false },
    { prompt: "What have you done to make your school or your community a better place?", limit: "Max 350 words · Choose 4 of 8", required: false },
    { prompt: "Beyond what has already been shared in your application, what do you believe makes you a strong candidate for admissions to the University of California?", limit: "Max 350 words · Choose 4 of 8", required: false },
  ],
};

const UC_SLUGS = new Set([
  "university-of-california-berkeley",
  "uc-berkeley",
  "university-of-california-los-angeles",
  "ucla",
  "university-of-california-san-diego",
  "university-of-california-santa-barbara",
  "university-of-california-irvine",
  "university-of-california-davis",
  "university-of-california-santa-cruz",
  "university-of-california-riverside",
  "university-of-california-merced",
]);

/** Official 2026/27 essay prompt set for a university, when confirmed by its admissions system. */
export function essayPromptsFor(u: University): EssayPromptSet | null {
  if (u.slug === "mit" || u.id === "22222222-2222-4222-8222-222222222222") return MIT_PROMPTS;
  if (UC_SLUGS.has(u.slug) || /^University of California[, ]/i.test(u.name)) return UC_PIQ_PROMPTS;
  if (u.country_code === "GB") return UCAS_2027_PROMPTS;
  if (u.common_app?.essay_required) return COMMON_APP_PROMPTS;
  return null;
}
