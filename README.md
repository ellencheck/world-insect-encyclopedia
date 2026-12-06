# World Nature Field Encyclopedia

A multilingual educational field guide for young naturalists, built with HTML, CSS and vanilla JavaScript.

## Current catalogue
The starter catalogue includes insects, arachnids, myriapods and a terrestrial isopod. Each record includes common names in Russian, Italian and English, a scientific name, activity pattern, habitat, diet, population notes, an educational fact and related taxa.

## Browse
- Search across names, scientific names, orders and descriptions.
- Filter by arthropod group and daily activity.
- Sort alphabetically by Russian, Italian, English or scientific name.
- Species photographs are discovered from Wikimedia Commons at runtime. Photo links lead to the source file page and show available author/license information.

## Population information
A precise global count of individuals is unavailable for most species. The catalogue therefore uses cautious descriptive notes and does not invent numerical population estimates. Conservation status should be added only with a checked, species-specific authoritative assessment.

## Add a species
Add a record to `insects.json` with:
`id`, `common` (ru/it/en), `scientific`, `order`, `group`, `activity`, `activityLabel`, `habitat`, `diet`, `population`, `article`, `related`, `distribution`, `size`, and `emoji`.

Allowed groups: `insect`, `arachnid`, `myriapod`, `crustacean`.
Allowed activity values: `day`, `night`, `twilight`, `variable`.

## Image licensing and verification
Images are searched through Wikimedia Commons. Automated search results may be mislabeled or show a related species rather than the exact species. Verify the photograph and its license on the linked Commons page before using it in printed or educational materials. Replace any mismatched result with a manually checked image.

## Scope
This is an expanding educational catalogue, not an exhaustive list of arthropod diversity. Scientific names, taxonomy, regional common names and conservation assessments should be checked as the catalogue grows.
