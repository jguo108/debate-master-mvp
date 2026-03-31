import type { AIModel, DebateRecord, UserProfile } from "./types";

export const MOCK_USER_ID = "user_mock_leo";

export const MOCK_AVATAR =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDk_OgQ07un4aNSaGaWFLAdAGePfW5MUSJ274jbLiQpJbaCJ2-oDl8jxeK8dnBMv__gZMgapvN2U53rq0mFm-kU-HL_RQQhl3GLlv30TpU2-d_JZqUVKgpO2b1at-M2TNDalkvpeLde-1z8_T0SxcuE62MYwuyF_55vk5IJYP0lJZfERGHTTfCZBFnLnQtbn3cWSco0Z08LkEwJKBsgmlU4ZX_kBu6tpKgZzrOOHOZLkvz2n490r1yLngLcPCl4v5MUKpRDK5j8bo6P";

export const MOCK_USER: UserProfile = {
  id: MOCK_USER_ID,
  username: "Leo",
  email: "leo@example.com",
  avatarUrl: MOCK_AVATAR,
  rankLabel: "Logician Pro",
};

export function modelLabel(m: AIModel): string {
  switch (m) {
    case "kimi":
      return "Kimi";
    case "llama":
      return "Llama";
    case "mistral":
      return "Mistral";
    default:
      return m;
  }
}

export const SEED_DEBATES: DebateRecord[] = [
  {
    id: "d1",
    userId: MOCK_USER_ID,
    topic: "Should school uniforms be mandatory?",
    opponentDisplay: "Llama",
    opponentModel: "llama",
    durationMinutes: 15,
    startedAt: "2026-03-28T14:30:00",
    endedAt: "2026-03-28T14:45:00",
    outcome: "win",
    score: 9.2,
    judgeReason:
      "Judges cited stronger rebuttal on safety and socioeconomic equality points.",
    analysis:
      "Judges cited a stronger rebuttal on the safety and socioeconomic equality points. Your argument regarding school security as a primary duty of care was particularly persuasive.",
    league: "Middle School League",
    messages: [
      {
        id: "m1",
        role: "user",
        content:
          "School uniforms reduce social pressure on students. When everyone wears the same thing, the focus shifts from fashion and socioeconomic status to character and academic performance.",
        createdAt: "2026-03-28T14:32:00",
      },
      {
        id: "m2",
        role: "assistant",
        content:
          "However, uniforms suppress individual expression. Clothing is a primary way young people explore their identity. Forcing conformity can stifle creativity and personal development.",
        createdAt: "2026-03-28T14:35:00",
      },
      {
        id: "m3",
        role: "user",
        content:
          "Safety is also a major factor. Uniforms make it immediately obvious if someone on campus is not a student, providing a simple but effective security layer for the school community.",
        createdAt: "2026-03-28T14:38:00",
      },
      {
        id: "m4",
        role: "assistant",
        content:
          "While safety is important, there are many other ways to ensure campus security without limiting the rights of students to express themselves through attire.",
        createdAt: "2026-03-28T14:41:00",
      },
    ],
  },
  {
    id: "d2",
    userId: MOCK_USER_ID,
    topic: "Is AI more helpful than harmful?",
    opponentDisplay: "Mistral",
    opponentModel: "mistral",
    durationMinutes: 20,
    startedAt: "2026-03-25T10:15:00",
    endedAt: "2026-03-25T10:35:00",
    outcome: "loss",
    score: 7.5,
    judgeReason: "Opponent had tighter structure on long-term risks.",
    analysis:
      "The opponent articulated clearer long-term risks and backed them with structured examples.",
    league: "Open Arena",
    messages: [
      {
        id: "m1",
        role: "user",
        content: "AI helps students learn faster with personalized tutoring.",
        createdAt: "2026-03-25T10:16:00",
      },
      {
        id: "m2",
        role: "assistant",
        content:
          "Dependence on AI can erode critical thinking if answers arrive without struggle.",
        createdAt: "2026-03-25T10:18:00",
      },
    ],
  },
  {
    id: "d3",
    userId: MOCK_USER_ID,
    topic: "Should video games be olympic sports?",
    opponentDisplay: "Kimi",
    opponentModel: "kimi",
    durationMinutes: 12,
    startedAt: "2026-03-22T16:45:00",
    endedAt: "2026-03-22T16:57:00",
    outcome: "tie",
    score: 8.0,
    judgeReason: "Both sides matched on definitions and examples.",
    analysis: "Neither side established a decisive edge on fairness and athletic criteria.",
    league: "Gaming Club",
    messages: [],
  },
];
