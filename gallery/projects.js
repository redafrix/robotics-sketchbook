/*
 * The first two covers get a full spread together on large screens.
 * To add a project, append another entry and a matching fallback link in index.html.
 * Covers are the original 3:2 designs, with no cropped titles.
 */
const projects = [
  {
    title: "I study why robots miss",
    url: "./fieldnotes/",
    image: "./gallery/fieldnotes.png",
    text: "Slide a block 56 mm after the robot chooses a target. Compare its original plan with one that takes a second look.",
    lead: true
  },
  {
    title: "A year in motion",
    url: "./2026/",
    image: "./gallery/2026.png",
    text: "Lift a block, inspect a collision shape and replay a robot trial in seven illustrated scenes from my year in robotics.",
    lead: true
  },
  {
    title: "Robot Run Triage",
    url: "https://github.com/redafrix/robot-run-triage",
    image: "./gallery/skill.png",
    text: "How can a robot fail more often in every scene and still look better overall? Try the Codex skill on 100 simulated trials."
  },
  {
    title: "ShelfSwap",
    url: "./shelfswap/",
    image: "./gallery/shelfswap.png",
    text: "Follow eight fictional support tickets through three runs. See which decisions changed with new code and which needed clearer instructions."
  },
  {
    title: "The flights that vanished",
    url: "./flights/",
    image: "./gallery/flights.png",
    text: "Put 2,852 cancelled or diverted flights back into a SQL query and see what happens to the on-time rate."
  },
  {
    title: "The 100th Pick",
    url: "./hundredth-pick/",
    image: "./hundredth-pick/cover.jpg",
    text: "Explore four ambitions for 2027 hidden in a landscape. Add your own captions to make a poster or phone wallpaper."
  },
  {
    title: "Which missions can I start?",
    url: "https://redafrix.github.io/mission-picker/",
    image: "./gallery/mission-picker.jpg",
    text: "Try a student catalog that checks access before you start. Plans, credits and missions in the prototype are fictional."
  },
  {
    title: "Studio Hours",
    url: "./studio-hours/",
    image: "./gallery/studio-hours.jpg",
    text: "Set a timer for one task, put side thoughts aside and listen to rain in the night lab. Save a copy to use offline."
  },
  {
    title: "GitHub or GitLab for a first code review?",
    url: "./review-room/",
    image: "./gallery/review-room.jpg",
    text: "Trace a workshop decision to its sources. Then see how the same method works for four volunteers sharing a book pickup board."
  }
];

if (typeof document !== "undefined") {
  const shelf = document.getElementById("shelf");
  for (const project of projects) {
    const item = document.createElement("li");
    if (project.lead) item.className = "lead";
    const link = document.createElement("a");
    link.href = project.url;
    const cover = document.createElement("div");
    cover.className = "cover";
    const image = document.createElement("img");
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    image.width = 900;
    image.height = 600;
    image.src = project.image;
    const title = document.createElement("h3");
    title.textContent = project.title;
    const note = document.createElement("p");
    note.textContent = project.text;
    cover.append(image);
    link.append(cover, title, note);
    item.append(link);
    shelf.append(item);
  }
}
if (typeof module !== "undefined") module.exports = projects;
