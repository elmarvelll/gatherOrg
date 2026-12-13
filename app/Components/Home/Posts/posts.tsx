import AddPost from "@/app/Components/Home/Posts/addpost";
import GetPosts from "./GetPosts";

// export const recentPosts = [
//     {
//         id: "a4f19c2e-7b63-4d81-9e20-5c8a31f6b702",
//         voters: 12,
//         answers: 4,
//         views: 86,
//         question: "How do I find study groups near me?",
//         subtext: "I am looking for a group to prepare for my upcoming biology exam.",
//     },
//     {
//         id: "c8d2e5a1-3f74-4b96-a102-7e5d9c31f408",
//         voters: 7,
//         answers: 2,
//         views: 43,
//         question: "What are your favorite campus lunch spots?",
//         subtext: "Share affordable places with good vegetarian options.",
//     },
//     {
//         id: "f1b7a3d9-6c42-4e85-b210-9d3f7a62c514",
//         voters: 24,
//         answers: 8,
//         views: 152,
//         question: "Can someone explain the library opening hours?",
//         subtext: "I want to plan a weekend study session with a few classmates.",
//     },
//     {
//         id: "2e9c6a14-8b53-47d0-a631-4f7e2c95b108",
//         voters: 3,
//         answers: 1,
//         views: 27,
//         question: "Looking for a project partner for design class",
//         subtext: "I have an idea for a community events app and need a teammate.",
//     },
//     {
//         id: "7d3a1f86-c924-45be-8037-6a2c9e51b40d",
//         voters: 16,
//         answers: 5,
//         views: 101,
//         question: "Which electives pair well with computer science?",
//         subtext: "I am interested in taking something creative next semester.",
//     },
//     {
//         id: "b6e2c941-5a78-4d03-92f1-8c4a7e35d206",
//         voters: 9,
//         answers: 3,
//         views: 64,
//         question: "Does anyone have notes from Monday's lecture?",
//         subtext: "I missed class and would appreciate notes on the economics topics covered.",
//     },
//     {
//         id: "4c8f2d17-a639-40be-b572-1e9a6c34f805",
//         voters: 31,
//         answers: 11,
//         views: 218,
//         question: "Tips for balancing classes and a part-time job?",
//         subtext: "I am starting a new shift schedule and want to stay on top of coursework.",
//     },
//     {
//         id: "91a5e3c7-2d64-48f0-b139-6e7c4a82d510",
//         voters: 5,
//         answers: 0,
//         views: 38,
//         question: "Is anyone organizing a weekend hiking trip?",
//         subtext: "I would love to explore a nearby trail and meet some new people.",
//     },
//     {
//         id: "e3b71a5d-9c26-4f84-a603-2d8e7b41c950",
//         voters: 18,
//         answers: 6,
//         views: 129,
//         question: "Where can I borrow a camera for a class project?",
//         subtext: "I need to film a short interview and only need equipment for one day.",
//     },
//     {
//         id: "5f0c8b32-d174-49a6-8e21-3c7d5a90b614",
//         voters: 2,
//         answers: 1,
//         views: 19,
//         question: "Best way to get to the science building from the main gate?",
//         subtext: "I have my first lab there tomorrow and want to find it ahead of time.",
//     },
// ];

export default function Posts() {
    return (
        <div className="flex h-full min-h-0 flex-col items-center gap-4 rounded-lg bg-zinc-100 p-8 shadow-md">
            <span className="text-lg font-bold text-zinc-900">Posts</span>
            <div className="text-md text-zinc-900">Hey Marvelous, what would you like to find out today?.</div>
            <AddPost />
            <div className="flex min-h-0 w-full flex-1 flex-col gap-4 overflow-hidden rounded-lg bg-zinc-100 p-4">
                <span className="text-lg font-bold text-zinc-900">Recent Posts</span>
                <div className="min-h-0 flex-1 space-y-0 overflow-y-auto overscroll-contain">
                    <GetPosts />
                </div>
            </div>
        </div>
    );
}
