# World Insect Encyclopedia

A responsive, multilingual field-guide website built with HTML, CSS and vanilla JavaScript.

## Features

- Search species by common name, scientific name, order, habitat or diet.
- Filter insects by activity: daytime, nighttime, twilight and variable.
- Common names in Russian, Italian and English, plus the scientific Latin name.
- Habitat and diet summaries in the starter catalogue.
- Species photographs discovered through the Wikimedia Commons API. Each photograph links to its Commons source page and displays available author and license information.
- Responsive layout for desktop and mobile.

## Run locally

Open `index.html` through a local development server. The catalogue is loaded from `insects.json`; image search uses the Wikimedia Commons API and therefore requires an internet connection.

## Add a species

Add an object to `insects.json` with these fields:

- `id`: unique lowercase identifier
- `common`: `ru`, `it`, and `en` names
- `scientific`: accepted scientific name
- `order`: taxonomic order
- `activity`: `day`, `night`, `twilight`, or `variable`
- `activityLabel`: translated activity names
- `habitat` and `diet`: descriptions in `ru`, `it`, and `en`
- `emoji`: fallback symbol if a photograph is unavailable

## Image licensing

Images are looked up at runtime from Wikimedia Commons. Always follow the license and attribution requirements shown on the linked file page. Search results are automated and should be checked for correct species identification before treating an image as authoritative.

## Scope and accuracy

This is the first starter edition, not a complete list of all insect species. The insect class contains an enormous number of described species, and taxonomy and common names vary by region. The catalogue should grow in carefully checked batches.
