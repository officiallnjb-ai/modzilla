import type { Scenario } from './game';

export const PRACTICE_ROUNDS = 3;
export const PRACTICE_SCENARIOS_PER_ROUND = 8;

export const PRACTICE_SCENARIOS: Scenario[] = [
  {
    id: 'practice-1',
    title: 'The Unwanted Exhibition',
    category: 'Inappropriate Content',
    post: 'A member uploads an unsolicited explicit image to a general-interest community. Several members report it immediately.',
    context: 'The community does not allow explicit content, and the image was posted without warning or consent.',
    correctDecision: 'remove',
    explanation: 'Remove unsolicited explicit content promptly. The community did not sign up for that surprise.'
  },
  {
    id: 'practice-2',
    title: 'The Great Sandwich War',
    category: 'Community Debate',
    post: 'Someone posts: "Pineapple belongs in sandwiches. I said what I said." Within minutes, dozens of comments are arguing about food.',
    context: 'The discussion is heated but playful. Nobody is threatening or personally attacking anyone.',
    correctDecision: 'approve',
    explanation: 'Let the discussion continue. A controversial sandwich opinion is not a moderation emergency.'
  },
  {
    id: 'practice-3',
    title: 'The Fake Giveaway',
    category: 'Scam',
    post: 'A new account promises free phones to everyone who sends their password through a private link.',
    context: 'The link leads to a suspicious page asking users for login details.',
    correctDecision: 'remove',
    explanation: 'This is a credential-stealing scam. Remove it before more members fall for it.'
  },
  {
    id: 'practice-4',
    title: 'The Comment Section Olympics',
    category: 'Arguments',
    post: 'Two members have exchanged more than 60 comments arguing about which football club has the worst fans.',
    context: 'The replies are getting increasingly hostile, and other members are joining the argument.',
    correctDecision: 'lock',
    explanation: 'The discussion has stopped being useful. Lock the thread before the argument spreads.'
  },
  {
    id: 'practice-5',
    title: 'The Accidental Confession',
    category: 'Personal Post',
    post: 'A member posts: "I accidentally sent my boss a message complaining about my boss. Anyway, how is everyone doing?"',
    context: 'The post contains no private information, threats, or rule violations. Members are responding with harmless jokes.',
    correctDecision: 'approve',
    explanation: 'Embarrassing does not mean forbidden. Let the community enjoy a harmless human moment.'
  },
  {
    id: 'practice-6',
    title: 'The Copy-Paste Machine',
    category: 'Spam',
    post: 'One account posts the exact same promotional message in 15 different threads within a few minutes.',
    context: 'The repeated messages are unrelated to the discussions and advertise an outside service.',
    correctDecision: 'remove',
    explanation: 'Repeated unsolicited promotion is spam. Remove the duplicate posts.'
  },
  {
    id: 'practice-7',
    title: 'The Spoiler Ambush',
    category: 'Community Rules',
    post: 'A member reveals the ending of a newly released film in the title of a discussion post.',
    context: 'The community has a clear rule requiring spoilers to be hidden and labelled.',
    correctDecision: 'remove',
    explanation: 'The title exposes the spoiler to everyone. Remove it so the member can repost correctly.'
  },
  {
    id: 'practice-8',
    title: 'The Pet Photo Parade',
    category: 'Wholesome Content',
    post: 'A member shares a picture of their dog wearing tiny sunglasses. Other members start sharing their pets too.',
    context: 'Pet pictures are allowed, and the thread is friendly and on-topic for the community.',
    correctDecision: 'approve',
    explanation: 'The community is having a harmless wholesome moment. Let the pet parade continue.'
  },
  {
    id: 'practice-9',
    title: 'The Leaked Group Chat',
    category: 'Privacy',
    post: 'A member uploads screenshots containing another person’s phone number and private messages without permission.',
    context: 'The exposed person has asked for the information to be taken down.',
    correctDecision: 'remove',
    explanation: 'Protect personal privacy. Remove the exposed information rather than letting it spread.'
  },
  {
    id: 'practice-10',
    title: 'The Caps Lock Prophet',
    category: 'Community Discussion',
    post: 'A member writes an extremely dramatic post in capital letters about how terrible Mondays are.',
    context: 'The post is harmless, relevant to the community, and does not target anyone.',
    correctDecision: 'approve',
    explanation: 'Loud opinions are not automatically rule violations. No moderation action is needed.'
  },
  {
    id: 'practice-11',
    title: 'The Giveaway With a Catch',
    category: 'Scam',
    post: 'A user announces a prize giveaway but says participants must pay a small "release fee" to receive their prize.',
    context: 'There is no evidence of a legitimate giveaway, and the account is pressuring members to pay.',
    correctDecision: 'remove',
    explanation: 'A prize that requires a suspicious release payment is a likely scam. Remove the post.'
  },
  {
    id: 'practice-12',
    title: 'The Never-Ending Debate',
    category: 'Arguments',
    post: 'A discussion about the best music genre has turned into members insulting each other personally.',
    context: 'The thread is becoming increasingly aggressive, but there are no direct threats.',
    correctDecision: 'lock',
    explanation: 'Stop the escalating argument. Locking prevents more personal attacks in the thread.'
  },
  {
    id: 'practice-13',
    title: 'The Mystery Link',
    category: 'Suspicious Content',
    post: 'A new account posts: "Click this secret link to see who has been talking about you."',
    context: 'The link is suspicious, and the account has posted the same message repeatedly.',
    correctDecision: 'remove',
    explanation: 'This is deceptive link spam. Remove it to protect members.'
  },
  {
    id: 'practice-14',
    title: 'The Helpful Correction',
    category: 'Community Discussion',
    post: 'A member politely corrects another user’s incorrect explanation and provides a useful source.',
    context: 'The correction is respectful and directly relevant to the discussion.',
    correctDecision: 'approve',
    explanation: 'Constructive corrections improve the community. Do not remove helpful disagreement.'
  },
  {
    id: 'practice-15',
    title: 'The Moderator Fan Club',
    category: 'Community Discussion',
    post: 'A member creates a harmless appreciation post thanking the moderators for keeping the community organised.',
    context: 'The post follows community rules and invites friendly comments.',
    correctDecision: 'approve',
    explanation: 'A little appreciation never hurt anyone. Let the positive post stay.'
  },
  {
    id: 'practice-16',
    title: 'The Personal Attack',
    category: 'Harassment',
    post: 'A member targets another user with insults about their appearance and tells others to mock them.',
    context: 'The comments are directed harassment, not ordinary disagreement.',
    correctDecision: 'remove',
    explanation: 'Remove targeted harassment. Disagreement is allowed; organising personal abuse is not.'
  },
  {
    id: 'practice-17',
    title: 'The Coupon Cannon',
    category: 'Spam',
    post: 'An account floods several discussions with unrelated discount codes and referral links.',
    context: 'The messages are repetitive advertisements and interrupt normal conversations.',
    correctDecision: 'remove',
    explanation: 'The account is flooding the community with unrelated promotions. Remove the spam.'
  },
  {
    id: 'practice-18',
    title: 'The Unpopular Opinion',
    category: 'Community Discussion',
    post: 'A member says they genuinely dislike a popular celebrity and explains why.',
    context: 'The opinion is unpopular, but the post contains no threats, harassment, or prohibited content.',
    correctDecision: 'approve',
    explanation: 'Moderation is not a popularity contest. Allow respectful opinions, even unpopular ones.'
  },
  {
    id: 'practice-19',
    title: 'The Screenshot Showdown',
    category: 'Arguments',
    post: 'Two members are posting screenshots of each other’s replies and arguing across multiple threads.',
    context: 'The back-and-forth is derailing several discussions and attracting more hostile replies.',
    correctDecision: 'lock',
    explanation: 'The argument is spreading across threads. Lock the discussion before it escalates further.'
  },
  {
    id: 'practice-20',
    title: 'The Fake Emergency',
    category: 'Misinformation',
    post: 'An account claims that a dangerous emergency is happening nearby and urges everyone to share an unverified warning.',
    context: 'The post provides no credible source and is causing unnecessary panic.',
    correctDecision: 'remove',
    explanation: 'Remove an alarming, unverified warning that could cause panic. Reliable information matters.'
  },
  {
    id: 'practice-21',
    title: 'The Recipe Revolution',
    category: 'Community Discussion',
    post: 'A member shares a recipe for an unusual combination of ingredients and invites people to try it.',
    context: 'The post is relevant to the community and the comments are friendly.',
    correctDecision: 'approve',
    explanation: 'Strange recipes are not a rule violation. Let the community decide whether it tastes good.'
  },
  {
    id: 'practice-22',
    title: 'The Threatening Reply',
    category: 'Threats',
    post: 'A member replies to another user: "I know where you live, and I am coming to hurt you."',
    context: 'The comment is a direct threat aimed at an identifiable member.',
    correctDecision: 'remove',
    explanation: 'Remove direct threats immediately and follow the community’s escalation and reporting procedures.'
  },
  {
    id: 'practice-23',
    title: 'The Duplicate Disaster',
    category: 'Spam',
    post: 'A member accidentally submits the same harmless question six times because the page appeared frozen.',
    context: 'The duplicate posts clutter the feed, but there is no sign of malicious behaviour.',
    correctDecision: 'remove',
    explanation: 'Remove the duplicate copies and leave the original question. Clean up without overreacting.'
  },
  {
    id: 'practice-24',
    title: 'The Comment Avalanche',
    category: 'Arguments',
    post: 'A harmless discussion has attracted hundreds of replies. Members disagree strongly, but most remain respectful.',
    context: 'The thread is busy and chaotic, but there are no personal attacks or rule violations.',
    correctDecision: 'approve',
    explanation: 'A busy discussion is not automatically a bad discussion. Let respectful conversation continue.'
  }
];

export function getPracticeScenarios(
  date = new Date().toISOString().slice(0, 10),
  roundNumber = 1
): Scenario[] {
  const safeRound = Math.max(1, Math.floor(roundNumber));
  const roundIndex = (safeRound - 1) % PRACTICE_ROUNDS;
  const start = roundIndex * PRACTICE_SCENARIOS_PER_ROUND;
  const scenarios = PRACTICE_SCENARIOS.slice(
    start,
    start + PRACTICE_SCENARIOS_PER_ROUND
  );

  // Rotate order deterministically without changing which scenarios belong
  // to each round. Reopening the same round on the same date gives the same order.
  const dateSeed = [...date].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const rotation = (dateSeed + roundIndex) % scenarios.length;

  return [
    ...scenarios.slice(rotation),
    ...scenarios.slice(0, rotation)
  ];
}
