/* The two featured pieces lead the first spread. */
const archive = [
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

/* Workshop index */
const workshop = [
  {
    "title": "Plum Quay",
    "url": "./siding/",
    "image": "./gallery/works/siding.webp",
    "category": "Games",
    "text": "Get the apples, plums and milk to the pier in order. The little engine can haul only two wagons at a time."
  },
  {
    "title": "Scriber",
    "url": "./linkage/",
    "image": "./gallery/works/linkage.webp",
    "category": "Machines",
    "text": "Catch a four-bar linkage halfway through a turn. Move the pen and compare the two curves at their actual size."
  },
  {
    "title": "Slip",
    "url": "./overprint/",
    "image": "./gallery/works/overprint.webp",
    "category": "Print & craft",
    "text": "Separate a mackerel into two inks. Nudge the blue plate until a red crescent appears around its eye, then take both stencils to the press."
  },
  {
    "title": "Selvedge",
    "url": "./selvedge/",
    "image": "./gallery/works/selvedge.webp",
    "category": "Print & craft",
    "text": "Pick a single thread in the cloth and follow it back to the pedal that lifted it. Change one tie and see which crossings move."
  },
  {
    "title": "Foldline",
    "url": "./foldline/",
    "image": "./gallery/works/foldline.webp",
    "category": "Print & craft",
    "text": "Type in the size of a gift and see how it folds up. Turn it on its end to save paper, or print the pattern at full size."
  },
  {
    "title": "Cyanometer",
    "url": "./cyanometer/",
    "image": "./gallery/works/cyanometer.webp",
    "category": "Tools",
    "text": "Draw a line from the morning sky to its reflection. Keep the palette as a print, a table of samples or a CSS file."
  }
];
/* End workshop index */
const topics = ["Machines", "Machines", "Machines", "Data", "Data", "Print & craft", "Tools", "Tools", "Data"];
const projects = workshop.concat(archive.map((p,i) => ({...p,category:topics[i]})));
if (typeof document !== "undefined") {
  const shelf = document.getElementById("shelf");
  for (const project of projects) {
    const item = document.createElement("li");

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
  const categories = document.getElementById('topics');
  const input = document.getElementById('query');
  const info = document.getElementById('results');
  const reset = document.getElementById('clear');
  const nodes = [...shelf.children];
  const names = ['All', ...new Set(projects.map(p=>p.category))];
  const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  let selected = 'All';
  function draw() {
    const words = normalize(input.value).trim().split(/\s+/);
    const visible = [];
    for(const [i,p] of projects.entries()){
      const match = selected==='All' || selected===p.category;
      const tags = normalize([p.title,p.text,p.category].join(' '));
      const keep = match && words.every(w=>tags.includes(w));
      nodes[i].hidden = !keep;
      nodes[i].classList.remove('lead');
      if(keep) visible.push(nodes[i]);
    }
    const count = visible.length;
    // Two wide covers between rows of three keep the final row complete.
    const pairs = count===1 ? 0 : count%3===1 ? 2 : count%3===2 ? 1 : count>=12 ? 3 : 0;
    const triples = (count-2*pairs)/3;
    for(let i=0;i<pairs;i++){
      const index = 2*i + (i ? 3*Math.round(triples*i/pairs) : 0);
      visible[index].classList.add('lead');
      visible[index+1].classList.add('lead');
    }
    if(count===1) visible[0].classList.add('lead');
    for(const el of categories.children) el.setAttribute('aria-pressed',String(el.textContent===selected));
    info.textContent = count ? count+' '+(count===1?'project':'projects') : 'No matches. Try a different subject or a shorter word.';
    reset.hidden = !input.value && selected==='All';
  }
  for(const name of names) {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.textContent = name;
    tab.setAttribute('aria-controls','shelf');
    tab.addEventListener('click',()=> {selected=name;draw()});
    categories.append(tab);
  }
  input.addEventListener('input',draw);
  reset.addEventListener('click',()=> {selected='All'; input.value=''; draw();input.focus()});
  document.getElementById('browse').hidden = false;
  draw();
}
if (typeof module !== 'undefined') module.exports = projects;
