import "dotenv/config";
import { hash, compare } from "bcrypt";
import { prisma } from "../app/lib/prisma";

// Stable IDs make reruns additive and preserve edits to existing sample records.
const prefix = "gather_demo_v1_";
let state = 20261213;
function random(max: number) {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return state % max;
}
const topics = [
  [
    "TypeScript",
    "How do you keep API response types consistent?",
    "I am building a small application and want useful validation without repeating every type.",
  ],
  [
    "Databases",
    "What makes a database index useful?",
    "My list page filters by author and sorts by date. How would you choose an index and measure the result?",
  ],
  [
    "Learning",
    "How do you plan a realistic weekly study routine?",
    "I have a few hours after work and want to balance reading, practice, and revision.",
  ],
  [
    "Design",
    "What makes a question page easy to read?",
    "I want long answers, comments, and voting controls to feel clear on a small screen.",
  ],
  [
    "Teamwork",
    "How do you write helpful code review comments?",
    "Our team wants reviews that explain the reason for a change and leave room for discussion.",
  ],
  [
    "Testing",
    "Which tests would you write first for a new feature?",
    "There are several user paths to cover, but I would like to focus on the most valuable checks first.",
  ],
  [
    "Productivity",
    "How do you break a large project into smaller tasks?",
    "I have a working prototype and need a practical way to decide what to build next.",
  ],
  [
    "Accessibility",
    "How do you check keyboard navigation?",
    "I am reviewing forms and menus and would like a repeatable way to spot confusing interactions.",
  ],
  [
    "Community",
    "What helps new members feel comfortable asking questions?",
    "We are starting a study group and want people to share what they have tried without feeling embarrassed.",
  ],
  [
    "Performance",
    "How do you investigate a slow page?",
    "The page feels slow with more content. What measurements would help identify the first improvement?",
  ],
];
const advice = [
  "Start with one concrete example and write down the outcome you expect. Compare the current behavior with that outcome before changing anything.",
  "Break the work into a small experiment. Record what you tried, measure the result, and keep the approach that makes the next step easier.",
  "Ask someone else to walk through the workflow. Their questions often reveal assumptions that are easy to miss when you built it yourself.",
  "Keep the first version simple and document the tradeoffs. Revisit the decision when you have evidence from real usage.",
];
const remarks = [
  "Could you share a concrete example?",
  "This helped me decide where to start, thank you.",
  "How would this work with a larger group?",
  "I tried a similar approach and the smaller steps helped.",
  "The measurement step is especially useful.",
];

async function main() {
  const password = process.env.SEED_ACCOUNT_PASSWORD;
  if (!password)
    throw new Error("Set SEED_ACCOUNT_PASSWORD for the two supplied accounts.");
  const existing = await prisma.users.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true },
  });
  const supplied = [
    {
      firstName: "nwando",
      lastName: "ifezue",
      email: "nwandoifezue@gmail.com",
    },
    { firstName: "favour", lastName: "okoli", email: "favourokoli@gmail.com" },
  ];
  const passwordHash = await hash(password, 10);
  await prisma.$transaction(
    async (tx) => {
      const users = [...existing];
      for (const account of supplied) {
        const user = await tx.users.upsert({
          where: { email: account.email },
          update: {},
          create: { ...account, password: passwordHash },
          select: { id: true },
        });
        if (!users.some(({ id }) => id === user.id)) users.push(user);
      }
      const start = Date.now() - 60 * 86400000;
      for (let i = 0; i < 40; i++) {
        const [category, title, content] = topics[i % topics.length];
        const date = new Date(start + i * 86400000 + random(3600000));
        const author = users[i % users.length];
        const questionId = `${prefix}question_${i}`;
        await tx.question.upsert({
          where: { id: questionId },
          update: {},
          create: {
            id: questionId,
            userID: author.id,
            topic: `[${category}] ${title} — discussion ${Math.floor(i / topics.length) + 1}`,
            content: `${content}\n\nFor this discussion, I am focusing on ${["a personal project", "a student group", "a small team", "a community website"][Math.floor(i / topics.length)]}. What has worked for you?`,
            date,
          },
        });
        const targets: {
          id: string;
          type: "QUESTIONS" | "ANSWERS";
          author: string;
        }[] = [{ id: questionId, type: "QUESTIONS", author: author.id }];
        for (let j = 0; j < 3; j++) {
          const answerId = `${prefix}answer_${i}_${j}`;
          const answerAuthor = users[(i + j + 1) % users.length];
          await tx.answer.upsert({
            where: { id: answerId },
            update: {},
            create: {
              id: answerId,
              userID: answerAuthor.id,
              questionId,
              answer: `${advice[(i + j) % advice.length]}\n\nFor ${category.toLowerCase()}, I would first agree on one practical goal and review the result after a week.`,
              iscorrect: i % 3 !== 0 && j === 0,
              date: new Date(+date + (j + 1) * 3600000),
            },
          });
          targets.push({
            id: answerId,
            type: "ANSWERS",
            author: answerAuthor.id,
          });
          const commentId = `${prefix}comment_${i}_${j}`;
          await tx.comment.upsert({
            where: { id: commentId },
            update: {},
            create: {
              id: commentId,
              userID: author.id,
              answerId,
              commentIndex: 1,
              content: remarks[random(remarks.length)],
              date: new Date(+date + (j + 5) * 3600000),
            },
          });
          await tx.comment.upsert({
            where: { id: `${commentId}_reply` },
            update: {},
            create: {
              id: `${commentId}_reply`,
              userID: answerAuthor.id,
              answerId,
              commentIndex: 2,
              commentingTo: commentId,
              content:
                "I would start with a small example, then adjust it using feedback from the people involved.",
              date: new Date(+date + (j + 9) * 3600000),
            },
          });
        }
        for (const user of users) {
          for (let visit = 0; visit < 1 + random(4); visit++) {
            const id = `${prefix}view_${i}_${user.id}_${visit}`;
            await tx.view.upsert({
              where: { id },
              update: {},
              create: {
                id,
                userID: user.id,
                questionId,
                viewedAt: new Date(+date + (visit + 15) * 3600000),
              },
            });
          }
          for (const target of targets) {
            if (target.author === user.id) continue;
            const down = random(5) === 0;
            await tx.votes.upsert({
              where: {
                userID_votingID_votingType: {
                  userID: user.id,
                  votingID: target.id,
                  votingType: target.type,
                },
              },
              update: {},
              create: {
                userID: user.id,
                votingID: target.id,
                votingType: target.type,
                questionId: target.type === "QUESTIONS" ? target.id : null,
                answerId: target.type === "ANSWERS" ? target.id : null,
                upvotes: down ? 0 : 1,
                downvotes: down ? 1 : 0,
                date: new Date(+date + 20 * 3600000),
              },
            });
          }
        }
        for (const target of targets) {
          const sums = await tx.votes.aggregate({
            where: { votingID: target.id, votingType: target.type },
            _sum: { upvotes: true, downvotes: true },
          });
          const upvotes = sums._sum.upvotes ?? 0;
          const downvotes = sums._sum.downvotes ?? 0;
          const data = {
            upvotes,
            downvotes,
            aggregateVotes: upvotes - downvotes,
          };
          if (target.type === "QUESTIONS")
            await tx.question.update({
              where: { id: target.id },
              data: { ...data, votes: upvotes + downvotes },
            });
          else await tx.answer.update({ where: { id: target.id }, data });
        }
      }
    },
    { timeout: 120000 },
  );
  for (const { email } of supplied) {
    const user = await prisma.users.findUniqueOrThrow({ where: { email } });
    if (!user.password || !(await compare(password, user.password)))
      throw new Error(
        `Existing password differs for ${email}; it was preserved.`,
      );
  }
  console.log(
    JSON.stringify(
      {
        users: await prisma.users.count(),
        questions: await prisma.question.count(),
        answers: await prisma.answer.count(),
        comments: await prisma.comment.count(),
        views: await prisma.view.count(),
        votes: await prisma.votes.count(),
      },
      null,
      2,
    ),
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
