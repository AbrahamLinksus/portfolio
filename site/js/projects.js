// The project crate (a stack of sleeves to flip through) and the chain of problems.
import { CONTENT as C } from "../content.js";
import { COVERS } from "./covers.js";
import { openCase } from "./notes.js";
import { $, $$, ROMAN, calm, colour, esc } from "./utils.js";

// projects: a stack of sleeves you flip through
$("#stack").innerHTML = C.projects
  .map((p, i) => `
    <button type="button" class="release" style="--bg:${p.accent ?? p.colour}" aria-haspopup="dialog" aria-label="${esc(p.title)}: read the liner notes">
      <span class="vinyl"></span>
      <span class="jacket">${COVERS(p, i)}</span>
    </button>`)
  .join("");

const cards = [...$$(".release")];
let pile = C.projects.map((_, i) => i); // projects in the current filter
let front = 0; // position of the front card within the pile

function drawStack() {
  cards.forEach((card) => card.getAnimations().forEach((a) => a.id === "swing" && a.cancel()));
  cards.forEach((card, i) => {
    const place = pile.indexOf(i);
    const depth = place < 0 ? -1 : (place - front + pile.length) % pile.length;
    card.hidden = place < 0;
    card.style.setProperty("--d", Math.min(depth, 4));
    card.classList.toggle("front", depth === 0);
    card.classList.toggle("buried", depth > 3);
    card.inert = depth > 3;
    card.setAttribute("aria-hidden", depth !== 0);
    card.tabIndex = depth === 0 ? 0 : -1;
  });
  $("#count").textContent = `${front + 1} / ${pile.length}`;
  $$("#picks button").forEach((b, i) => {
    b.parentElement.hidden = !pile.includes(i);
    b.setAttribute("aria-pressed", i === pile[front]);
  });
}

// moving forward, the old front card swings out to the side and tucks in at the back
function show(next) {
  const target = (next + pile.length) % pile.length;
  if (target === front) return;
  const leaving = cards[pile[front]];
  const forward = target === (front + 1) % pile.length;
  front = target;
  drawStack();
  if (forward && !calm && pile.length > 1) {
    leaving.animate(
      [
        { transform: "none", zIndex: 30, opacity: 1 },
        { transform: "translate(-62%, 24px) rotate(-9deg)", zIndex: 30, opacity: 1, offset: 0.45 },
        { transform: "translate(-30%, -20px) rotate(-4deg)", zIndex: 1, offset: 0.65 },
        { zIndex: 1 },
      ],
      { id: "swing", duration: 1150, easing: "ease-in-out" }
    );
  }
}

$("#picks").innerHTML = C.projects
  .map((p) => `<li><button type="button" style="--bg:${p.accent ?? p.colour}">${esc(p.title)}</button></li>`)
  .join("");
$$("#picks button").forEach((b, i) => b.addEventListener("click", () => show(pile.indexOf(i))));
$("#prev").addEventListener("click", () => show(front - 1));
$("#next").addEventListener("click", () => show(front + 1));

const stack = $("#stack");
stack.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") show(front + 1);
  if (e.key === "ArrowLeft") show(front - 1);
});
let downX = null;
let swiped = false;
stack.addEventListener("pointerdown", (e) => {
  downX = e.clientX;
  swiped = false;
});
stack.addEventListener("pointerup", (e) => {
  if (downX !== null && Math.abs(e.clientX - downX) > 50) {
    swiped = true;
    show(front + (e.clientX < downX ? 1 : -1));
  }
  downX = null;
});
cards.forEach((card, i) =>
  card.addEventListener("click", () => {
    if (swiped) return;
    if (card.classList.contains("front")) openCase(C.projects[i].slug);
    else show(pile.indexOf(i));
  })
);

const genres = ["All", ...new Set(C.projects.flatMap((p) => p.genres))];
$("#filters").innerHTML = genres
  .map((g, i) => `<button type="button" class="pill" aria-pressed="${i === 0}">${esc(g)}</button>`)
  .join("");
$$("#filters button").forEach((button, i) =>
  button.addEventListener("click", () => {
    $$("#filters button").forEach((b) => b.setAttribute("aria-pressed", b === button));
    pile = C.projects.map((_, n) => n).filter((n) => i === 0 || C.projects[n].genres.includes(genres[i]));
    front = 0;
    drawStack();
  })
);
drawStack();

$("#chain").innerHTML = C.chain
  .map((step, i) => {
    const p = C.projects.find((x) => x.slug === step.project);
    return `
    <li><button type="button" data-case="${esc(p.slug)}" style="--bg:${colour(i)}" aria-haspopup="dialog">
      <span class="num">${ROMAN[i]}</span>
      <strong>${esc(p.title)}</strong>
      <span class="problem">${esc(step.problem)}</span>
      <span>${esc(step.built)}</span>
    </button></li>`;
  })
  .join("");
