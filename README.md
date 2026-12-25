# Summits in Light and Shadow

The Himalaya and the Karakoram in 3D, from 1909 to 2026. Each summit lights up at the date of its first recorded ascent. In Nepal, about 400 have been climbed and about 100 are still in shadow.

An independent project by **Vizconti**, a pen name.

Site: https://vizconti.github.io/summits-in-light-and-shadow/

## How it is made

A static page: HTML, CSS and JavaScript, with [three.js](https://threejs.org) for the 3D. No framework, no build step, no server code. Fonts and libraries are served with the page. The only request to another site is the visit counter, GoatCounter, without cookies or personal data.

| File | Content |
|---|---|
| `index.html` | page, styles, texts |
| `app.js` | relief, light, film, free flight, interface |
| `relief.js` | unpacks the relief (wavelets, then gzip) in the background |
| `sound.js` | wind and notes, computed in the browser |
| `wide60.mp4`, `wide.mp4`, `tall.mp4` | the opening film, computed in advance, with the lights and the names of the summits, without sound: 60 and 30 images a second for wide screens, and one file for phones. Where it cannot play, `app.js` draws the same film live |
| `peaks.json`, `years.json`, `alt.json`, `cold.json`, `beyond.json` | what is shown for each summit |
| `relief.json`, `*.webp` and the folders of the same kind | relief, colours and snow, for the whole range and for each massif. The `s` folders are lighter versions for phones |
| `fonts`, `favicon`, `licenses`, `share.jpg` | fonts, icons, third-party licences, link preview |

To run it on your computer, serve the folder and open http://localhost:8000:

```
python3 -m http.server
```

Useful addresses: `#jannu-east` opens on that summit, `?full` forces the full relief on a phone. `?live` draws the opening film live instead of playing the recording. `?film=30` and `?film=60` choose the recording, and `?diag` shows how smoothly it plays.

## Data

Data: The Himalayan Database © ([himalayandatabase.com](https://www.himalayandatabase.com)). Based on the expedition archives of Elizabeth Hawley. This repository holds figures derived from version 2.75, one short line per summit, and not the database itself. To work with the data, download it from its publisher.

All other sources (relief, satellite images, positions, summits beyond Nepal) and the limits of the data are given in the page, under "About".

## Licence

Texts, images and code of this site: [CC BY 4.0](LICENSE), credit "Vizconti". This does not cover:

- the data of The Himalayan Database, which stays under its publisher's terms;
- the relief and the satellite images, which stay under the terms of JAXA, NASA NSIDC, DLR, Airbus and Copernicus;
- the entries for summits beyond Nepal, drawn from Wikipedia (CC BY-SA 4.0);
- three.js (MIT) and the fonts Fraunces and Instrument Sans (SIL OFL 1.1): see `licenses`.

## Contact

An error, a question: vizconti@proton.me. The code, the statistics and part of the text are produced with the help of AI (Claude, by Anthropic).
