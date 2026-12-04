export type ReplyType = 'witty' | 'safe' | 'cringe'

export interface InterviewReply {
  text: string
  type: ReplyType
  damage: number
}

export interface InterviewQuestion {
  id: string
  question: string
  replies: InterviewReply[]
  grindstoneTaunt: string
}

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'iq_1',
    question: 'Why should the city hire a pigeon over a proper AI-powered civic platform?',
    replies: [
      {
        text: 'Because I dont need a server farm to care about a pothole.',
        type: 'witty',
        damage: 25,
      },
      {
        text: 'I offer a personal touch and strong local roots.',
        type: 'safe',
        damage: 10,
      },
      {
        text: 'Birdbrain pricing? We work for breadcrumbs.',
        type: 'cringe',
        damage: 20,
      },
    ],
    grindstoneTaunt: 'Cute. But birds dont scale. Next.',
  },
  {
    id: 'iq_2',
    question: 'Why does your platform complain about overflowing bins instead of just fixing them?',
    replies: [
      {
        text: 'Because someone has to admit the bins are full before they get emptied.',
        type: 'witty',
        damage: 25,
      },
      {
        text: 'We surface the problem so the right crew can act on it.',
        type: 'safe',
        damage: 10,
      },
      {
        text: 'Have you smelled them? Thats the complaint.',
        type: 'cringe',
        damage: 20,
      },
    ],
    grindstoneTaunt: 'Complaining is not a strategy. Try again.',
  },
  {
    id: 'iq_3',
    question: 'Where do you see yourself in five minutes?',
    replies: [
      {
        text: 'Hopefully not evicted from this statue.',
        type: 'witty',
        damage: 25,
      },
      {
        text: 'Right here, helping residents report issues faster.',
        type: 'safe',
        damage: 10,
      },
      {
        text: 'Perched on something important, probably.',
        type: 'cringe',
        damage: 20,
      },
    ],
    grindstoneTaunt: 'Lack of ambition. I note it.',
  },
  {
    id: 'iq_4',
    question: 'Why do potholes create recurring revenue for your platform?',
    replies: [
      {
        text: 'They dont. We fix them so they stop recurring.',
        type: 'witty',
        damage: 25,
      },
      {
        text: 'More reports mean more visibility into city maintenance.',
        type: 'safe',
        damage: 10,
      },
      {
        text: 'Every pothole is a chance to care. Deeply.',
        type: 'cringe',
        damage: 20,
      },
    ],
    grindstoneTaunt: 'Circular logic. Just like the roads you drive on.',
  },
  {
    id: 'iq_5',
    question: 'Is upvoting just a popularity contest for potholes?',
    replies: [
      {
        text: 'Its a popularity contest that actually gets potholes patched.',
        type: 'witty',
        damage: 25,
      },
      {
        text: 'It helps the city prioritize what matters most to residents.',
        type: 'safe',
        damage: 10,
      },
      {
        text: 'Yes, and the most dramatic pothole wins.',
        type: 'cringe',
        damage: 20,
      },
    ],
    grindstoneTaunt: 'Democracy is inefficient. We prefer mandates.',
  },
  {
    id: 'iq_6',
    question: 'Is your status timeline just a glorified to-do list?',
    replies: [
      {
        text: 'Its a to-do list with public accountability. Imagine that.',
        type: 'witty',
        damage: 25,
      },
      {
        text: 'It gives residents visibility into repair progress.',
        type: 'safe',
        damage: 10,
      },
      {
        text: 'Every checklist needs a cute mascot. Mine has one.',
        type: 'cringe',
        damage: 20,
      },
    ],
    grindstoneTaunt: 'Groundbreaking. Truly.',
  },
]
