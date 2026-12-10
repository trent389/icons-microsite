# ICONS microsite

One-page site for **ICONS**, a photography exhibition by Jill Steinberg at Bureau Gallery, presented with National Sawdust.

## Editing

- **Copy** lives in `_data/site.yml`. In the long text fields, **bold** text shows in the big condensed capitals.
- **Artist photos and names** live in `_data/artists.yml`, and the photos are in `assets/img/artists/`.
- Both can be edited at [pagescms.org](https://pagescms.org) by signing in with GitHub and opening this repository.

Every change saved to the `main` branch goes live automatically within a minute or two.

## How it's built

Plain HTML, CSS and JavaScript, assembled by GitHub Pages (Jekyll).

- `index.html` is the page.
- `assets/css/site.css` holds the styles. The two font tokens at the top set the type everywhere.
- `assets/js/site.js` shuffles the artist photos, runs the top scroller, and handles the bio arrows.

Fonts load from the Adobe Fonts kit `oba5gda` (Swiss 721). They are not stored in this repository.
