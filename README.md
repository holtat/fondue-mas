# Fondue-mas

[Open the songbook](https://holtat.github.io/fondue-mas/) · [Download the printable QR code](./fondue-mas-qr.png) · [Open the first song](https://holtat.github.io/fondue-mas/#song/emmanuel)

A Christmas caroling songbook for the bus ride to candlelight service in Philadelphia. Each singer controls their own phone. The site has no sign-in, tracking, synchronization, or backend.

## Before boarding

1. Open the link on Wi-Fi. Let the first load finish, then open a song. To check offline readiness, turn on airplane mode and reload. Restore connectivity afterward.
2. To install on an iPhone, use **Share → Add to Home Screen** in Safari. In Android Chrome, use **Install app** or **Add to Home screen** in the browser menu. Open the installed app once while online too.
3. Print the QR image with the white margin intact, or tap the QR button on the homepage to show it on a phone. Guests need a connection for their first visit.

## On the bus

**Start Singing** begins the first carol. A ticket opens a particular song. Search includes verses and refrains. Use **Next**, **Previous**, a horizontal swipe across the lyrics, or the arrow keys. The bus marks the current stop and the footer previews the next song. **Finish** opens the Christmas greeting.

Use **A−** and **A+** to resize the lyrics. The phone with a lightning bolt requests a screen wake lock where supported. Battery settings can override it. Returning to the songbook releases the lock. The sun or moon toggles the reading theme. The snowflake controls snowfall unless the device requests reduced motion.

The homepage's **Resume singing** link returns to the saved line. Finishing clears the resume link. Font size, theme, last song, line positions and snowfall are stored in the browser. Clearing browser data may remove these settings and the offline copy. The Share button sends the current song or the songbook. When native sharing is unavailable, it copies the link or lets you select it manually.

## Publish on GitHub Pages

The live site publishes directly from the root of `main`. No build or package installation is required to host it.

1. For a new deployment, put the repository contents, including `.nojekyll`, in the root of a GitHub repository on `main`. Keep the relative paths and file names intact.
2. In **Settings → Pages**, select **Deploy from a branch**. Choose **main** and **/ (root)**, then save. See [GitHub’s publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
3. When the deployment finishes, open the HTTPS URL shown in Pages. Test a direct link such as `#song/angels`. Fragment routes work without redirects under a repository subdirectory.
4. If the site URL changes, replace the absolute canonical and social image URLs in `index.html`. All song links use the same preview artwork. The on-screen QR uses the current site address automatically. For a different deployment, regenerate the printable PNG and update the links at the top of this README. With Node.js 22 and the development packages installed, run `node tools/qr.mjs https://OWNER.github.io/REPO/`. The script decodes the PNG and checks the URL before saving it.
5. Commit and push subsequent edits to `main`. **Change the cache version in `sw.js` for every release that changes a cached file** (for example, change `v1` to `v2`). An existing installation downloads updates when opened online. Close all songbook windows and reopen to activate a waiting version.

## Change the songbook

Edit [songs.js](./songs.js) in a UTF-8 text editor. Keep at least one song. Each object is a complete song. The order in the array controls the numbers, route lights, navigation and final stop.

- **Edit** the title or the multiline text between backticks. Each physical line is a sung line. Each item in `verses` is one verse. Keep an existing `id` unchanged to preserve bookmarks.
- **Add** a song by copying a complete object, including its trailing comma. Choose a unique lowercase ID using letters, digits and hyphens. Choose an icon name from [assets/icons](./assets/icons) without the extension. For a new icon, put its WebP in that folder and add its name to the icon list in `sw.js`.
- **Repeat a refrain** by defining `refrain` once. The reader inserts it after every verse. Set `refrainLabel` to `"Chorus"` if desired. Omit both properties for a song with no repeated section.
- **Follow a recording** with an optional `artist` and an ordered `sections` array instead of `verses` and `refrain`. Each section has a `label`, multiline `text` and optional `chorus: true`. Put choir responses in parentheses. See the finale in `songs.js`.
- **Remove** the whole object and its following comma. **Reorder** by moving intact objects. After changing the count, update the description in `index.html`.
- Save, update the service worker version and test. Only publish music you have permission to distribute.

```js
{
  id: "snowy-road",
  title: "The Snowy Road",
  icon: "bells",
  verses: [
    `Snow upon the window,
Candles down the lane.`,
    `Every voice together,
Homeward once again.`,
  ],
  refrain: `Sing along, sing along!`,
},
```

## Local preview and tests

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000/). ES modules and the service worker require a web server. Use HTTPS or localhost.

For the automated suite, use Node.js 22 or newer.

```sh
npm ci
npx playwright install chromium webkit
npm test
node tools/check.mjs
node tools/test.mjs https://holtat.github.io/fondue-mas/
```

The local tests serve the app under a repository path. They check search, QR decoding, preferences, resume, history, Chromium touch swipes, progress, repeated refrains, completion, reduced motion and layout at widths from 320 to 1440 pixels. They reload offline and open an uncached tab using the installed service worker. Chromium uses offline emulation. In both engines the local test shuts down its HTTP server. The live test connects through a temporary localhost tunnel restricted to the target HTTPS host, then closes it. Both tests check that an uncached request fails. Share and copy payloads are checked with test doubles. The screenshot script writes to ignored `qa/`. Browser simulations do not measure real battery behavior or native sharing.

## Text and artwork credits

Traditional texts vary across hymnals. These are sing-along editions with American spelling, normalized punctuation and familiar variants. The following references were used to check verse coverage and wording.

| Carol                         | Verses | Text references                                                                                                                                                                                                                                                                                                                                |
| ----------------------------- | -----: | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| O Come, O Come, Emmanuel      |      7 | [Neale’s five stanzas in The Hymnal, 1916](https://hymnary.org/hymn/EH1916/66) and [Coffin’s Wisdom and Desire of Nations stanzas](https://hymnary.org/hymn/CGH2010/79)                                                                                                                                                                        |
| God Rest Ye Merry, Gentlemen  |      7 | [Traditional English text collected by Sandys](https://www.hymnsandcarolsofchristmas.com/Hymns_and_Carols/god_rest_you_merry_gentlemen.htm) and the [seven-verse variant](https://schola-editions.com/files/2717/3168/0966/CH2314E_GodRestYeMerryGentlemenTTBB_SPEC.pdf#page=6)                                                                |
| Joyful, Joyful, We Adore Thee |      4 | [Henry van Dyke, The Hymnal](https://hymnary.org/hymn/HPAG1933/5), without a refrain                                                                                                                                                                                                                                                           |
| Angels We Have Heard on High  |      4 | [Chadwick translation, standard four stanzas and Gloria](https://www.hymnary.org/hymn/CYBER/186)                                                                                                                                                                                                                                               |
| O Come, All Ye Faithful       |      8 | [Oakeley and Brooke texts](https://www.hymnsandcarolsofchristmas.com/Hymns_and_Carols/o_come_all_ye_faithful.htm), including Brooke’s 1885 rendering of the less common stanza and ending with the Christmas morning verse                                                                                                                     |
| J-I-N-G-L-E Bells             |      1 | [Frank Sinatra’s recording](https://music.amazon.com/tracks/B000VTU0B4) with the [traditional sleigh verse and chorus](https://www.hymnsandcarolsofchristmas.com/Hymns_and_Carols/jingle_bells.htm). Short choir cues mark the opening and ending in [performance order](https://lyricsweb.com/song/frank-sinatra/frank-sinatra-jingle-bells). |

[Wide sharing card](./assets/fondue-mas.jpg) · [Square sharing card](./assets/fondue-mas-square.jpg) · [App icon](./assets/fondue-512.png)

The [illustration prompts](./tools/artwork.md) document the custom artwork in [assets/philly.webp](./assets/philly.webp) and [assets/icons](./assets/icons). Lobster, Fraunces and Nunito Sans are bundled under their [font licenses](./assets/licenses). The [QR encoder](./assets/qrcode.js) is Kazuhiko Arase’s MIT-licensed qrcode-generator. No external asset requests are needed.
