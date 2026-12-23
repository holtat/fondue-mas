import { songs } from "./songs.js";
import { qrcode } from "./assets/qrcode.js";

const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const element = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
};
const key = "fondue-mas:";
function read(name) {
  try {
    return localStorage.getItem(key + name);
  } catch {
    return null;
  }
}
function save(name, value) {
  try {
    localStorage.setItem(key + name, value);
  } catch {
    /* Private mode */
  }
}
let timeout;
function notify(message) {
  clearTimeout(timeout);
  $("#toast").textContent = message;
  timeout = setTimeout(() => ($("#toast").textContent = ""), 2500);
}

function theme(light) {
  document.documentElement.classList.toggle("light", light);
  $('meta[name="theme-color"]').content = light ? "#fff8ea" : "#07192e";
  for (const button of all(".theme")) {
    button.querySelector("use").setAttribute("href", light ? "#moon" : "#sun");
    button.title = "Switch to " + (light ? "dark" : "light") + " mode";
    button.setAttribute("aria-label", button.title);
    button.onclick = () => {
      save("theme", light ? "dark" : "light");
      theme(!light);
    };
  }
}
theme(read("theme") === "light");

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function snowfall() {
  const on = !reduced.matches && read("snow") !== "off";
  $("#snow").setAttribute("aria-pressed", on);
  $("#snow").disabled = reduced.matches;
  $("#snow").title = reduced.matches
    ? "Off for reduced motion"
    : "Turn snowfall " + (on ? "off" : "on");
  $("#flakes").replaceChildren();
  if (!on) return;
  for (let i = 0; i < 65; i++) {
    const snow = element("i");
    const size = 1 + Math.random() * 3;
    Object.assign(snow.style, {
      width: size + "px",
      height: size + "px",
      left: Math.random() * 104 + "%",
      opacity: Math.random() * 0.52 + 0.23,
      animationDuration: 8 + Math.random() * 13 + "s",
      animationDelay: -Math.random() * 21 + "s",
    });
    $("#flakes").append(snow);
  }
}
$("#snow").onclick = () => {
  const on = read("snow") === "off";
  save("snow", on ? "on" : "off");
  snowfall();
  notify("Snowfall " + (on ? "on" : "off"));
};
reduced.addEventListener("change", snowfall);
snowfall();

let size = Math.max(
  18,
  Math.min(
    40,
    Number(read("size")) ||
      (innerWidth < 370 ? 20 : innerWidth < 415 ? 22 : 24),
  ),
);
function setSize(value) {
  size = value;
  $("#lyrics").style.fontSize = size + "px";
  $("#smaller").disabled = size <= 18;
  $("#larger").disabled = size >= 40;
}
setSize(size);
function resize(delta) {
  const anchor = all(".line").find(
    (line) =>
      line.getBoundingClientRect().bottom > $("#reader header").offsetHeight,
  );
  const before = anchor?.getBoundingClientRect().top;
  setSize(size + delta);
  save("size", size);
  if (anchor && scrollY > 0)
    scrollBy(0, anchor.getBoundingClientRect().top - before);
}
$("#smaller").onclick = () => resize(-2);
$("#larger").onclick = () => resize(2);

const wake = $("#wake");
let keepAwake = false,
  lock = null,
  requesting = false;
wake.hidden = !navigator.wakeLock;
async function updateLock() {
  if (!keepAwake || document.hidden) {
    const old = lock;
    lock = null;
    wake.setAttribute("aria-pressed", false);
    await old?.release().catch(() => {});
    return;
  }
  if (requesting || lock) return;
  requesting = true;
  try {
    const current = await navigator.wakeLock.request("screen");
    if (!keepAwake || document.hidden) {
      await current.release();
      return;
    }
    lock = current;
    wake.setAttribute("aria-pressed", true);
    current.addEventListener("release", () => {
      if (lock !== current) return;
      lock = null;
      wake.setAttribute("aria-pressed", false);
      if (!document.hidden) {
        keepAwake = false;
        notify("Screen wake lock released");
      }
    });
  } catch {
    keepAwake = false;
    notify("Can’t keep the screen awake on this device");
  } finally {
    requesting = false;
  }
}
wake.onclick = async () => {
  const wanted = (keepAwake = !keepAwake);
  await updateLock();
  if (wanted === keepAwake)
    notify(wanted ? "Screen will stay awake" : "Screen can sleep");
};

const link = (song) => "#song/" + song.id;
const number = (i) => String(i + 1).padStart(2, "0");
const normalize = (text) =>
  text
    .toLowerCase()
    .replace(/\b(?:[a-z]-){2,}[a-z]\b/g, (word) => word.replaceAll("-", ""))
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
$("#start").href = link(songs[0]);
function sectionsFor(song) {
  if (song.sections) return song.sections;
  return song.verses.flatMap((text, n) => {
    const verse = { label: "Verse " + (n + 1), text };
    return song.refrain
      ? [
          verse,
          {
            label: song.refrainLabel || "Refrain",
            text: song.refrain,
            chorus: true,
          },
        ]
      : [verse];
  });
}
const entries = songs.map((song, i) => {
  const li = element("li");
  const row = element("a", null, "ticket");
  row.href = link(song);
  const image = element("img");
  image.src = "./assets/icons/" + song.icon + ".webp";
  image.alt = "";
  const arrow = $("#start svg:last-child").cloneNode(true);
  const name = element("span", song.title);
  if (song.artist) name.append(element("small", song.artist, "artist"));
  row.append(element("b", number(i)), image, name, arrow);
  li.append(row);
  $("#list").append(li);
  const lamp = element("span");
  lamp.style.setProperty("--bulb", ["#ff7365", "#ffd477", "#6ee1b0"][i % 3]);
  $("#route").append(lamp);
  const sections = sectionsFor(song);
  return {
    li,
    lamp,
    sections,
    text: normalize(
      [
        song.title,
        song.artist,
        ...sections.map((section) => section.text),
      ].join(" "),
    ),
  };
});
function filter() {
  const term = normalize($("#query").value);
  let count = 0;
  for (const { li, text } of entries) {
    li.hidden = !text.includes(term);
    if (!li.hidden) count++;
  }
  $("#empty").hidden = !!count;
  $("#matches").textContent = count + (count === 1 ? " carol" : " carols");
}
$("#query").oninput = filter;
$("#clear").onclick = () => {
  $("#query").value = "";
  filter();
  $("#query").focus();
};

let index = -1;
function stanza(heading, lines, chorus = false) {
  const block = element("section", null, chorus ? "chorus" : "verse");
  block.append(element("h2", heading));
  const p = element("p");
  for (const line of lines.split("\n")) {
    const lyric = element("span", null, "line");
    for (const part of line.split(/(\([^)]*\))/)) {
      lyric.append(
        part.startsWith("(") ? element("strong", part, "echo") : part,
      );
    }
    p.append(lyric);
  }
  block.append(p);
  return block;
}
function showSong(i) {
  const song = songs[i],
    next = songs[i + 1];
  $("#route img").style.left = (100 * i) / Math.max(1, songs.length - 1) + "%";
  entries.forEach(({ lamp }, j) => lamp.classList.toggle("lit", j <= i));
  $("#number").textContent = number(i);
  $("#reader h1").textContent = song.title;
  $("#artist").textContent = song.artist || "";
  $("#position").textContent = i + 1 + " of " + songs.length;
  $("#preview").textContent = next
    ? "Next: " + next.title
    : "Last stop: Candlelight Service";
  $("#prev").href = i ? link(songs[i - 1]) : "#songbook";
  $("#prev span").textContent = i ? "Previous" : "Songbook";
  $("#next").href = next ? link(next) : "#arrived";
  $("#next span").textContent = next ? "Next" : "Finish";
  $("#lyrics").replaceChildren();
  for (const { label, text, chorus } of entries[i].sections) {
    $("#lyrics").append(stanza(label, text, chorus));
  }
  save("last", song.id);
}

// Remember a line and its offset so changing orientation doesn't lose the place.
let scrollTimer;
function remember() {
  if (index < 0) return;
  const top = $("#reader header").offsetHeight;
  const lines = all(".line");
  const n = lines.findIndex((l) => l.getBoundingClientRect().bottom > top);
  if (n >= 0)
    save(
      "place:" + songs[index].id,
      n + "," + (lines[n].getBoundingClientRect().top - top) + "," + scrollY,
    );
}
addEventListener(
  "scroll",
  () => {
    clearTimeout(scrollTimer);
    if (index >= 0) scrollTimer = setTimeout(remember, 180);
  },
  { passive: true },
);
addEventListener("pagehide", remember);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) remember();
  updateLock();
});
function resumeAt(song) {
  const [n, offset, y] = (read("place:" + song.id) || "")
    .split(",")
    .map(Number);
  const line = all(".line")[n];
  if (line && y > 0)
    scrollBy(
      0,
      line.getBoundingClientRect().top -
        $("#reader header").offsetHeight -
        offset,
    );
}

history.scrollRestoration = "manual";
// All local selection events end here. A future transport could select the same stable song IDs.
function render(resume = false) {
  clearTimeout(scrollTimer);
  const hash = location.hash;
  index = songs.findIndex((s) => link(s) === hash);
  const done = hash === "#arrived";
  const home = index === -1 && !done;
  $("#home").hidden = !home;
  $("#reader").hidden = index === -1;
  $("#finish").hidden = !done;
  if (index === -1) {
    keepAwake = false;
    updateLock();
  }
  let target;
  if (index >= 0) {
    showSong(index);
    target = $("#reader h1");
  } else if (done) {
    save("last", "");
    target = $("#finish h1");
  } else {
    const last = songs.find((s) => s.id === read("last"));
    $("#resume").hidden = !last;
    if (last) {
      $("#resume").href = link(last);
      $("#resume").textContent = "Resume singing · " + last.title + " ›";
    }
    target = hash === "#songbook" ? $("#book-title") : $("#home h1");
  }
  document.title = home
    ? "Fondue-mas • Christmas Caroling"
    : target.textContent + " • Fondue-mas";
  scrollTo(0, 0);
  if (hash === "#songbook") $("#songbook").scrollIntoView();
  if (hash) target.focus({ preventScroll: true });
  if (resume && index >= 0) resumeAt(songs[index]);
}
let pendingLink;
document.addEventListener("click", (e) => {
  const a = e.target.closest("a");
  if (
    !a ||
    !a.hash ||
    e.metaKey ||
    e.shiftKey ||
    e.ctrlKey ||
    e.altKey ||
    e.button !== 0
  )
    return;
  e.preventDefault();
  pendingLink = a;
  location.hash = a.hash;
});
addEventListener("popstate", () => {
  remember();
  render(!pendingLink || pendingLink.id === "resume");
  pendingLink = null;
});
render(performance.getEntriesByType("navigation")[0]?.type === "reload");

let start;
const article = $("article");
article.addEventListener(
  "touchstart",
  (e) => {
    const t = e.touches[0];
    start =
      e.touches.length === 1 && t.clientX > 25 && t.clientX < innerWidth - 25
        ? { x: t.clientX, y: t.clientY }
        : null;
  },
  { passive: true },
);
article.addEventListener("touchcancel", () => (start = null));
article.addEventListener(
  "touchend",
  (e) => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x,
      dy = e.changedTouches[0].clientY - start.y;
    start = null;
    if (
      Math.abs(dx) > 70 &&
      Math.abs(dx) > 2 * Math.abs(dy) &&
      !getSelection().toString()
    )
      $(dx < 0 ? "#next" : "#prev").click();
  },
  { passive: true },
);
addEventListener("keydown", (e) => {
  if (index < 0 || e.altKey || e.ctrlKey || e.metaKey || $("dialog").open)
    return;
  if (e.key === "ArrowLeft") $("#prev").click();
  if (e.key === "ArrowRight") $("#next").click();
});

const dialog = $("dialog");
const root = new URL("./", location.href).href;
function showCode(url) {
  const code = qrcode(0, "M");
  code.addData(url);
  code.make();
  $("#code").innerHTML = code.createSvgTag({ cellSize: 6, scalable: true });
  $("#url").value = url;
  $("#dialog-title").textContent =
    url === root ? "Join the songbook" : "Share this song";
  $("#copy").textContent = "Copy link";
  if (!dialog.open) dialog.showModal();
}
async function copy(url) {
  try {
    await navigator.clipboard.writeText(url);
    if (dialog.open) $("#copy").textContent = "Link copied!";
    else notify("Link copied!");
  } catch {
    showCode(url);
    $("#url").select();
    $("#copy").textContent = "Select and copy the link above";
  }
}
$("#show-qr").onclick = () => showCode(root);
$("#copy").onclick = () => copy($("#url").value);
$(".dismiss").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog && !dialog.matches(":hover")) dialog.close();
};
for (const button of all(".share")) {
  button.onclick = async () => {
    const url = index < 0 ? root : root + link(songs[index]);
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url });
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }
    await copy(url);
  };
}
if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => notify("Offline storage is unavailable"));
