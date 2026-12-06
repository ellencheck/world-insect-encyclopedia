const grid = document.querySelector("#insect-grid");
const searchInput = document.querySelector("#search");
const activityFilter = document.querySelector("#activity-filter");
const count = document.querySelector("#result-count");
const emptyState = document.querySelector("#empty-state");

const activityNames = {day:"Daytime",night:"Nighttime",twilight:"Twilight",variable:"Variable"};
const flagLabels = {ru:"РУССКИЙ",it:"ITALIANO",en:"ENGLISH"};
let insects = [];

function escapeHTML(value="") {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}

function searchableText(insect) {
  return [insect.scientific,insect.order,...Object.values(insect.common),...Object.values(insect.habitat),...Object.values(insect.diet)].join(" ").toLocaleLowerCase();
}

function insectCard(insect) {
  const names = ["ru","it","en"].map(lang => `<div class="name-item"><small>${flagLabels[lang]}</small><span>${escapeHTML(insect.common[lang])}</span></div>`).join("");
  return `<article class="insect-card" data-id="${escapeHTML(insect.id)}">
    <div class="card-image" id="image-${escapeHTML(insect.id)}"><span class="image-fallback">${insect.emoji || "🪲"}</span><span class="activity-tag">${activityNames[insect.activity]}</span></div>
    <div class="card-body">
      <div class="card-order">${escapeHTML(insect.order)}</div>
      <h3>${escapeHTML(insect.common.en)}</h3>
      <div class="latin">${escapeHTML(insect.scientific)}</div>
      <div class="names">${names}</div>
      <div class="facts">
        <div class="fact"><b>Habitat · </b>${escapeHTML(insect.habitat.en)}</div>
        <div class="fact"><b>Diet · </b>${escapeHTML(insect.diet.en)}</div>
      </div>
      <div class="image-credit" id="credit-${escapeHTML(insect.id)}">Image search: Wikimedia Commons</div>
    </div>
  </article>`;
}

function render() {
  const term = searchInput.value.trim().toLocaleLowerCase();
  const activity = activityFilter.value;
  const filtered = insects.filter(item => (activity === "all" || item.activity === activity) && (!term || searchableText(item).includes(term)));
  grid.innerHTML = filtered.map(insectCard).join("");
  count.textContent = `${filtered.length} OF ${insects.length} SPECIES IN THIS EDITION`;
  emptyState.hidden = filtered.length !== 0;
  filtered.forEach(loadWikimediaImage);
}

// Wikimedia Commons provides freely licensed media. The API returns the source page
// and license metadata so each displayed photograph can be credited.
const imageCache = new Map();
async function loadWikimediaImage(insect) {
  const target = document.querySelector(`#image-${CSS.escape(insect.id)}`);
  const credit = document.querySelector(`#credit-${CSS.escape(insect.id)}`);
  if (!target || target.dataset.loaded === "true") return;
  target.dataset.loaded = "true";
  try {
    let result = imageCache.get(insect.scientific);
    if (!result) {
      const params = new URLSearchParams({
        action:"query",format:"json",origin:"*",generator:"search",
        gsrsearch:`filetype:bitmap ${insect.scientific}`,gsrnamespace:"6",
        gsrlimit:"1",prop:"imageinfo",iiprop:"url|extmetadata",iiurlwidth:"720"
      });
      const response = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`);
      if (!response.ok) throw new Error("Image service unavailable");
      const data = await response.json();
      const page = data.query && Object.values(data.query.pages || {})[0];
      const info = page && page.imageinfo && page.imageinfo[0];
      if (!info) throw new Error("No image found");
      const meta = info.extmetadata || {};
      result = {
        url:info.thumburl || info.url,
        page:info.descriptionurl,
        author:meta.Artist?.value ? meta.Artist.value.replace(/<[^>]*>/g,"").slice(0,100) : "Wikimedia Commons contributor",
        license:meta.LicenseShortName?.value || "See source page"
      };
      imageCache.set(insect.scientific,result);
    }
    const img = document.createElement("img");
    img.src = result.url;
    img.alt = `${insect.common.en} (${insect.scientific})`;
    img.loading = "lazy";
    img.onload = () => {
      const old = target.querySelector(".image-fallback");
      if (old) old.remove();
      target.prepend(img);
    };
    if (credit) {
      credit.replaceChildren();
      credit.append("Photo: ");
      const link = document.createElement("a");
      link.href = result.page;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = `${result.author} · ${result.license}`;
      credit.append(link);
    }
  } catch (error) {
    if (credit) credit.textContent = "Photo not available yet · illustration placeholder";
  }
}

searchInput.addEventListener("input",render);
activityFilter.addEventListener("change",render);

fetch("insects.json")
  .then(response => {
    if (!response.ok) throw new Error("Could not load the species catalogue");
    return response.json();
  })
  .then(data => { insects = data; render(); })
  .catch(() => {
    count.textContent = "The species catalogue could not be loaded.";
    emptyState.hidden = false;
    emptyState.textContent = "Please refresh the page or check that insects.json is available.";
  });
