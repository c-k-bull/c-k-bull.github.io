// ---------- The puzzle data ----------
// Each word knows where it starts (row, col), which way it runs,
// and what to show underneath the clues once it's solved.
const words = [
  {
    id: "2A", row: 1, col: 0, dir: "across", answer: "LENS",
    detail: "LeaseLens answers questions about commercial leases with citations, using hybrid retrieval and a cross-encoder reranker.",
    linkText: "Read about LeaseLens", link: "#leaselens",
  },
  {
    id: "4A", row: 3, col: 2, dir: "across", answer: "FLASK",
    detail: "crossword-helper runs on Flask and Postgres in Docker, with CI on every push. Yes, there is a crossword helper inside this crossword.",
    linkText: "Read about crossword-helper", link: "#crossword-helper",
  },
  {
    id: "5A", row: 4, col: 0, dir: "across", answer: "SKI",
    detail: "Seven years of failing to get up on water skis, then I finally did. Now I slalom.",
    linkText: "", link: "",
  },
  {
    id: "6A", row: 6, col: 1, dir: "across", answer: "UMICH",
    detail: "Computer Science at the University of Michigan, graduating May 2028.",
    linkText: "Resume (PDF)", link: "resume.pdf",
  },
  {
    id: "1D", row: 0, col: 0, dir: "down", answer: "OLGAS",
    detail: "I started serving at Olga's Kitchen as soon as I was legally allowed and stayed three years.",
    linkText: "", link: "",
  },
  {
    id: "3D", row: 2, col: 4, dir: "down", answer: "FANUC",
    detail: "Software & automation intern at FANUC America. The RFQ system was being rebuilt and didn't work, so I built my own quoting tool in the meantime.",
    linkText: "More about my experience", link: "#about",
  },
  {
    id: "4D", row: 3, col: 2, dir: "down", answer: "FILM",
    detail: "rankmymovies takes your Letterboxd export and ranks your films through head-to-head picks. Live on Vercel and Render.",
    linkText: "Try rankmymovies", link: "https://rankmymovies.vercel.app",
  },
];

// The small numbers in the corners of the starting squares.
const numbers = { "0,0": 1, "1,0": 2, "2,4": 3, "3,2": 4, "4,0": 5, "6,1": 6 };

const SIZE = 7;

// ---------- State ----------
// Which words have been filled in, and which clue was clicked last.
const revealed = new Set(["6A"]);
let activeId = "6A";

// ---------- Helpers ----------
// Returns the list of [row, col] squares a word covers.
function cellsOf(word) {
  const cells = [];
  for (let i = 0; i < word.answer.length; i++) {
    if (word.dir === "across") {
      cells.push([word.row, word.col + i]);
    } else {
      cells.push([word.row + i, word.col]);
    }
  }
  return cells;
}

// Build a lookup from "row,col" to the letter that belongs there.
const letterAt = {};
for (const word of words) {
  cellsOf(word).forEach(([r, c], i) => {
    letterAt[`${r},${c}`] = word.answer[i];
  });
}

// ---------- Build the grid once ----------
const gridEl = document.getElementById("grid");
const cellEls = {}; // "row,col" -> the <div> for that square

for (let r = 0; r < SIZE; r++) {
  for (let c = 0; c < SIZE; c++) {
    const key = `${r},${c}`;
    const cell = document.createElement("div");
    cell.className = "cell";

    if (letterAt[key] === undefined) {
      cell.classList.add("empty");
    } else {
      if (numbers[key]) {
        const num = document.createElement("span");
        num.className = "num";
        num.textContent = numbers[key];
        cell.appendChild(num);
      }
      const letter = document.createElement("span");
      letter.className = "letter";
      cell.appendChild(letter);
      cellEls[key] = cell;
    }

    gridEl.appendChild(cell);
  }
}

// ---------- Redraw everything from the current state ----------
const clueButtons = document.querySelectorAll(".clue");
const detailEl = document.getElementById("detail");
const countEl = document.getElementById("solved-count");

function render() {
  const active = words.find((w) => w.id === activeId);
  const activeKeys = active ? cellsOf(active).map(([r, c]) => `${r},${c}`) : [];

  // Squares: show a letter if any revealed word covers it, highlight the active word.
  const shownKeys = new Set();
  for (const word of words) {
    if (revealed.has(word.id)) {
      cellsOf(word).forEach(([r, c]) => shownKeys.add(`${r},${c}`));
    }
  }
  for (const key in cellEls) {
    const cell = cellEls[key];
    cell.querySelector(".letter").textContent = shownKeys.has(key) ? letterAt[key] : "";
    cell.classList.toggle("highlight", activeKeys.includes(key));
  }

  // Clue buttons: mark the active one and the solved ones.
  clueButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.id === activeId);
    btn.classList.toggle("solved", revealed.has(btn.dataset.id));
  });

  // The explanation under the clues.
  detailEl.innerHTML = "";
  if (active) {
    const title = document.createElement("h3");
    title.textContent = active.answer;
    const text = document.createElement("p");
    text.textContent = active.detail;
    detailEl.append(title, text);
    if (active.link) {
      const a = document.createElement("a");
      a.href = active.link;
      a.textContent = active.linkText;
      detailEl.append(a);
    }
  }

  countEl.textContent = `${revealed.size} / ${words.length} solved`;
}

// ---------- Clicks ----------
clueButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeId = btn.dataset.id;
    revealed.add(activeId);
    render();
  });
});

document.getElementById("reveal-all").addEventListener("click", () => {
  words.forEach((w) => revealed.add(w.id));
  render();
});

render();
