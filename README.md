# Pattern / laser

Browser-based utility for converting leather-pattern PDFs into SVG cut geometry for xTool Studio. Current version: **0.4.0**.

The utility supports original vector extraction, selected-area raster centreline tracing, duplicate cleanup, manual operation assignments, box selection, calibration and SVG export. Files are processed locally in the browser.

## Use the tool

Open [the public GitHub Pages utility](https://disneymax.github.io/pattern-laser/), use [the private ChatGPT Site](https://pattern-laser.juicyweaver4.chatgpt.site/) with the Site owner account, or download and open [`standalone/Pattern_Laser_Utility.html`](standalone/Pattern_Laser_Utility.html) in recent desktop Chrome or Edge. The standalone HTML embeds PDF.js and the supplied YOMMY sample; it needs no server or CDN.

Follow the [step-by-step user guide](docs/USER_GUIDE.md), or download the [PDF guide](docs/Pattern_Laser_User_Guide.pdf).

## My local pattern library

1. Expand **My local pattern library**. Use **Save destination** to choose browser storage or a local folder.
2. Click **Choose library folder** in recent desktop Chrome or Edge and grant read/write access. The utility creates a `PatternLaserLibrary` subfolder for its catalog, project revisions and source-PDF copies. You can later select that managed folder directly. A disconnected folder stays selected until you reconnect or deliberately switch destinations.
3. Open a PDF/project and click **Save current page to library**. Saving an opened library project updates it; **Save a copy** creates an independent entry. The displayed destination is used for every save. Attached PDFs are retained locally for more tracing.
4. Use **Add existing projects** to add one or more compatible project JSON files. Each valid file is copied separately; invalid files are reported. Legacy projects and snapshots without attached PDFs remain editable. **Import library folder** imports the earlier downloaded offline-library format and preserves existing saved entries.
5. Search for and select a saved page. **Open saved page** replaces current editor work, so save that work first. Stored source PDFs are attached only after fingerprint/page-size validation. **Download backup** downloads the selected saved snapshot; the toolbar's **Save project** downloads current editor work.
6. Use **Rename saved project** to change a stored title. **Copy browser library here** copies browser projects into the connected folder while keeping their browser originals.
7. If folder access expires, use **Reconnect folder**. **Refresh library** reads changes made by another window. A conflict blocks an overwrite; refresh or use **Save a copy**. **Recover unlisted projects** can recover valid snapshots left by interrupted writes or copied into the managed project folder.
8. **Remove page** deletes that saved entry after confirmation. Browser source PDFs are removed when unused; folder PDFs remain as local backups. Current editor work, imported originals and unrelated files are retained.

Browser storage belongs to this profile and site address. Clearing browser data can remove its projects and remembered folder permission, but does not delete folder-library files. Choose the folder again to reopen them. Keep your profile/folder private to your OS account and keep backups. No project/PDF uploads, account storage, Git commits or synchronization occur when using the library. Folder picking may be blocked inside embedded browsers; open the utility in a supported browser tab. Existing browser storage and project downloads remain available.

## Try the reviewed sample

1. Open the utility and click **Load reviewed YOMMY sample** (or **Explore reviewed sample** in the empty preview).
2. The reviewed project loads with five outer contours, one internal cutout, 438 stitch holes and no unresolved paths. The project JSON remains available at [`examples/YOMMY_reviewed.pattern.json`](examples/YOMMY_reviewed.pattern.json) for manual import.
3. Inspect **Overlay** and verify dimensions before export. **Open original PDF (needs review)** loads the unedited PDF with conservative 0.03 mm joining and its seven unresolved paths for cleanup practice.
4. Use [`examples/100mm_calibration.svg`](examples/100mm_calibration.svg) to check xTool Studio import scale. Its rectangle geometry should measure **100 × 20 mm**; its canvas includes margins.

The reviewed YOMMY project contains five outer contours, 438 stitch-hole contours and one internal cutout. Sample SVGs, individual-piece exports and the geometry report are in [`examples/`](examples/). The source PDF is included as `CARD HOLDER YOMMY.pdf` for the bundled demo and build.

## Adjust straight-row stitch spacing

1. Select at least three confirmed round **Stitch holes** in one continuous straight row. Manual stitch assignments are supported. Include interior holes and resolve overlapping duplicates first. Whole-piece groups may contain several rows and hardware, so narrow the selection before spacing edits.
2. In **Selected geometry → Stitch spacing**, inspect the current count, row length and estimated spacing. Enter **Requested spacing · mm** in final-output millimetres.
3. Click **Preview spacing**. The first and last centers remain fixed; a whole number of intervals is fitted between them. Inspect the dashed blue proposed holes and the requested/actual spacing and before/after counts. Diameter remains an independent setting.
4. Click **Apply spacing** or **Cancel**. Escape cancels a preview. Apply creates one Undo step; Undo restores the original row and prior raster acknowledgement.
5. Check the overlay and matching seams, then save the project to a file or either library destination. Spacing metadata is included in project snapshots and the geometry report. SVG export includes the resulting holes only.

Straight mode supports compatible round holes; mixed sizes and hardware need separate edits. Curves and loops use the route workflow below. Generated endpoint-only two-hole rows can be respaced again. Exact requested spacing may not fit fixed endpoints; the preview always shows the actual result. Calibration is included in placement. Changing scale or diameter later changes output dimensions normally; the report distinguishes spacing at the edit scale from current spacing.

Raster-derived edits require a fresh overlay/scale acknowledgement. Independent spacing edits do not change other pieces; use Matching seams to link them. Rebuild from source, retracing and conversion-engine changes can reset these working-geometry edits; save before experimenting.

## Curves, corner anchors and closed loops

1. Select confirmed round Stitch holes in one seam. For a PDF stitching guide, also select exactly one guide path and choose **Selected stitching guide**. The guide must follow the holes; selecting an inset row with its outer cut edge is rejected.
2. Choose **Hole-center curve · approximate**, **Closed loop · approximate**, or **Selected stitching guide** under Stitch spacing. The green line shows the proposed route. Fitted hole-center routes approximate the missing original design line; an explicit guide is preferable when available.
3. Inspect **Corner anchors**. Candidate pins come from turns in the source-hole positions. Ctrl/Command adds or removes pinned holes. Open endpoints always stay fixed. Pins divide the row into sections with separate whole interval counts.
4. For a loop, choose **Loop start hole** and its traversal direction. The start is generated once, without a duplicate end hole.
5. Check **I checked the green route, start and corner anchors**, enter target spacing, and preview. Distances are measured along the route, rather than as straight chords between holes. Inspect actual spacing for every pinned section before Apply.
6. Apply or cancel normally. Geometry, pins, route definition and spacing metadata survive project and library saves; Undo restores the original row. Changes to selection, route, calibration or diameter invalidate the pending preview/review.

Branches, disconnected selections, competing rows, unselected holes on the route, excessive geometry and proposed overlaps are rejected. Narrow the selection or supply an explicit guide instead of relying on a guessed connection.

## Follow a cut edge at a fixed inset

For evenly inset rounded corners, select the confirmed holes in **one continuous open seam**, choose **Follow cut edge · inset**, then choose the surrounding **Outer cut to follow**. Do not include the cut in the hole selection. Set **Edge inset to hole center · mm** separately from **Requested spacing · mm** (for example, 4 mm inset and 5 mm target spacing).

The green route follows an inward offset of the cut. Endpoints move onto that inset; this mode uses one section without corner pins. Review the complete route, confirm it, then Preview and Apply. The blue preview and summary show the proposed holes, fitted actual pitch and endpoint movement. Cut commands and unselected holes stay unchanged. Apply has one Undo step; raster geometry requires fresh review. Save projects or use the local library to retain inset metadata. Matching seams can pair two inset routes with shared counts; verify corresponding pieces before cutting.

Inset is measured to **hole centers** in final millimetres. It must exceed the hole radius. Curves are flattened within 0.003 mm at the edit scale; raster outlines remain approximate. The inset follows the working cut geometry, not an inferred ideal circle or laser kerf. Open/clipped cuts, disconnected rows, collapsed/split offsets and proposed collisions with internal cuts or round marks are rejected. Select at least three holes already following the edge at a roughly consistent margin. Internal fold rows mixed into an edge selection are rejected; use combined mode for a straight fold row joined to one edge section, or a curve/guide for other internal rows. Full closed inset stitch loops are not supported in this mode.

## Combine an internal straight row with a cut edge

For an L-shaped seam that crosses an internal fold before following an outer corner, select the **entire continuous seam** and choose **Internal straight row + cut edge**. Choose the surrounding outer cut and inset, then inspect the green route and **Start**, **Join** and **End** markers. Confirm the route, enter target spacing, Preview, and Apply or Cancel.

The internal straight line and its endpoint are retained. A smooth, approximate transition connects it to the edge inset; the other endpoint moves onto the inset. One interval count covers the complete seam, so the join does not force an extra hole or a short last interval. Corner pins are disabled. Use Reverse direction to swap Start and End. The Join marker is a route boundary, not a pinned stitch hole.

Initial selections need at least three holes on the internal straight portion and three on an edge-following portion. Disconnected rows or a curved internal portion are rejected. Inspect the transition: fixed inset applies after the blend, while the internal row keeps its original line. Undo, complete project and local-library saves, re-editing, geometry reports and Matching seams retain the combined definition. Insets remain approximate against raster/flattened cut geometry; check actual spacing and corresponding pieces before cutting.

## Matching seams across pieces or pages

1. Select seam A and configure/confirm its stitching route. Expand **Matching seams** and click **Pin selected seam A**.
2. Select its corresponding seam B. You may open another PDF page or project while A is pinned. Configure B's route and click **Pin selected seam B**.
3. Compare both mini previews, including the starts and numbered corner pins. Their open/closed types and corresponding anchor counts must match. Use **Reverse B relative to its pinned route** when necessary, then confirm the correspondence.
4. Enter **Requested paired spacing · mm** and click **Preview both seams**. Every corresponding section gets the same hole/interval count. Different lengths can have different actual spacing; the preview shows both. Matching counts alone do not guarantee alignment or leather fit.
5. **Apply both seams** updates both rows in one transaction and one Undo step, including across pages. All other geometry stays. **Clear pinned selection** cancels a proposed pairing without unlinking saved pairs.
6. Use **Open seam A page** and **Open seam B page** to switch retained working pages. Review operations and physical scale on every linked page. Reopened raster snapshots require fresh acknowledgement; review A, then B, and use the paired export buttons to export either reviewed page without reopening it again.
7. **Export A page SVG** and **Export B page SVG** export complete pages after all connected pages pass review. Missing or independently edited linked holes block export until the pair is re-previewed or explicitly unlinked. Changing a linked page’s scale or hole-diameter override also requires a paired preview at the new settings.
8. Save the complete project before leaving the assembly. Project snapshots retain linked page geometry/previews and pair definitions (up to 12 pages within the 40 MB project limit). Browser and folder libraries also retain available original PDFs for all linked pages. JSON backups retain geometry, not embedded original PDF bytes; keep the PDFs too.
9. Choose a saved pair to change its pitch or reverse B. To redefine its route or corner pins, unlink it first and pin both rows again. **Unlink pair · keep holes** removes the relationship from both pages while retaining positions, with Undo. A page whose assembly data is missing can be explicitly unlinked to recover independent editing.

Use the matching-page buttons to navigate an applied assembly. Opening an unrelated PDF/project normally starts another editing session; save first. Link metadata and actual per-page spacing are included in the geometry report. All assembly and PDF data stay local; no uploads or synchronization are added.

## Develop and build

Requires Node.js compatible with PDF.js 5.6.205 (Node 22.13+ or Node 24+) and Python 3.

```sh
npm ci
npm test
npm run build
```

The build writes `dist/Pattern_Laser_Utility.html`. Open that file directly in the browser. Build options include `--sample`, `--output` and `--pdfjs-dir`:

```sh
python3 build.py --output dist
```

The source modules, `index.template.html`, `styles.css`, `theme-init.js`, build scripts and tests live at the repository root. `standalone/` contains the current prebuilt utility; rebuild it after making changes. `docs/START_HERE.md` retains the historical release and validation notes from the distribution bundle; its original folder references describe that bundle.

## Validation and limits

The default suite covers geometry, raster tracing, downloads, UI state, appearance, selection, runtime assets, stitching spacing and local-folder writes/recovery. Optional real-pattern fixtures can be supplied through the environment variables documented in the test files. Automated state tests use DOM doubles. User testing confirmed that 4–5 exports looked correct in xTool Studio, with correct physical dimensions for patterns containing a 1-inch calibration square. Those manual results are not automated fixtures; Chromium UI automation now covers the main hosted and offline workflows; machine processing remains unverified.

Raster tracing approximates the printed design. Review the overlay, operation assignments and physical scale before exporting. SVG colours do not include laser power, speed or processing assignments. This version does not assemble tiled sheets, nest pieces or calculate kerf.

## Dependencies and sample rights

PDF.js is pinned to 5.6.205 and licensed under Apache 2.0. Clipper is pinned to 6.4.2 and licensed under Boost 1.0. Both licenses are included in [`THIRD_PARTY_LICENSES/`](THIRD_PARTY_LICENSES/) and embedded in the standalone HTML. The offset engine is bundled locally in both builds. Sample patterns retain their original rights. No license for the original application or pattern artwork is granted by this repository.

## Automated tests and GitHub Pages

The [Test, build and deploy Pages workflow](https://github.com/DisneyMax/pattern-laser/actions/workflows/pages.yml) runs on pushes and pull requests targeting `main`, and can also be started manually.

- Every run installs locked dependencies on Node.js 24 and Python 3.12, runs the regression suite, builds the app, checks generated JavaScript and local download/guide links, opens the emitted sample using the emitted PDF engine/worker, and runs the Playwright UI suite before deployment.
- Successful pushes to `main` deploy the tested `_site/` artifact to GitHub Pages. Pull requests validate the build without publishing.
- Failed tests or builds stop deployment. The previously deployed site stays available.

Commit and push source changes to `main`; rebuilding tracked HTML by hand is no longer required. For local verification:

```sh
npm ci
npm test
npm run build:pages
python3 verify-pages.py
node verify-runtime.mjs
npx playwright install chromium
npm run test:ui
```

`_site/` contains the hosted app, a freshly built standalone HTML download, guides and samples. The hosted HTML loads separate CSS, theme bootstrap and app JavaScript, plus separate PDF engine, worker, original sample PDF and reviewed-project assets. Asset filenames contain content hashes so browsers can cache unchanged files independently. All assets use relative URLs compatible with the `/pattern-laser/` project path. The offline download still embeds its CSS, JavaScript, PDF engine, worker, original sample PDF and reviewed project; it needs no companion files. It is generated and ignored by Git. The tracked `standalone/` HTML is a prebuilt snapshot; the workflow always rebuilds both hosted and offline versions from the source modules. Download the latest offline utility from the live site's Downloads & guide page.

**One-time owner setup:** in [Settings → Pages](https://github.com/DisneyMax/pattern-laser/settings/pages), choose **GitHub Actions** under Build and deployment → Source. The connected integration and workflow token cannot change this setting (GitHub returns HTTP 403). Then rerun the workflow from its Actions page. Deployment checks this setting to prevent the legacy branch publisher from bypassing the tests. The private ChatGPT Site remains separate and requires its own deployment.

## Playwright UI regression tests

The 58 Chromium scenarios exercise the built site at `/pattern-laser/`, matching the deployed project path. They cover real PDF/sample import and worker loading, reviewed YOMMY SVG contours and scale, calibration/report downloads, pointer box selection and Shift-click, cancellation, bulk edits and Undo, project save/reopen, image-only PDF tracing and its review gate, physical calibration, round-mark group preview/apply/Undo, protected manual assignments, output hole resizing, preview/export inclusion, persisted themes and hover preferences, delayed and keyboard help, download/guide navigation on a narrow viewport, failed sample requests, and standalone/offline operation.

```sh
npm ci
npm run build:pages
npx playwright install chromium
npm run test:ui
```

The test runner starts its own local static server and uses isolated browser contexts. Tests interact through the UI rather than changing application state from test code. The image-only PDF and selection projects are generated fixtures; reviewed YOMMY files are the existing repository sample. Run `npm run test:ui:headed` for a visible browser, or `npx playwright show-report` to inspect the HTML report.

CI installs Chromium and its operating-system dependencies, runs all UI tests, and retains reports, downloads and failure screenshots/traces for 14 days. A UI failure blocks Pages deployment. Pull requests run the same checks without publishing. One retry is allowed in CI to capture intermittent failures, but flaky tests still fail the job.

To use an already-installed Chromium, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`. Managed environments that explicitly block `file://` navigation can set `PLAYWRIGHT_SKIP_FILE_URL=1` locally; this skips only the direct-file case. The network-disconnected standalone test still runs. CI does not set that flag and must pass the direct-file test as well.

## Guided path review

Use **Next item** or **Previous item** in Review paths to select, reveal and fit each unresolved or possibly excluded path. The explanation reports endpoint gaps and the current join tolerance in source millimetres, or identifies clipping, branching and operation-assignment issues.

For an eligible open path, **Preview suggested repair** shows a dashed blue contour over faded originals. Suggestions close a small gap or join a uniquely connected component into one closed contour, with a maximum bridged gap of 0.2 mm. They do not change geometry, consume Undo history, or alter the global cleanup tolerance. Export and project saving pause while a preview is pending.

Inspect the overlay and resulting operation, then choose **Apply repair**, **Cancel preview**, or Escape. Applying records one Undo step and invalidates raster overlay/scale acknowledgement. Changing geometry, tolerance, view or editing tools discards the pending preview. Stale previews cannot be applied.

Branches, clipped/unsupported paths, ambiguous connections, large gaps and closed unassigned features remain manual decisions. No paths are automatically excluded. Repairs preserve unrelated assignments: after joining a new outer contour, check the operations of its internal features. Preview does not validate arbitrary self-intersections or guarantee cutting suitability.

## Open-boundary inspection

Use **Inspect open boundaries** below the object list to group unresolved open paths by connected boundary. The scan does not edit geometry. Choose a **Boundary component** or click **Show boundary** to select, reveal and fit its paths into the preview:

- **Orange rings** locate nearby endpoint gaps; the panel reports their distances in source millimetres.
- **Red dots** mark ambiguous endpoint junctions or endpoints meeting another path's sampled interior.
- **Blue rings** mark free endpoints without a continuation within the 0.2 mm source limit.

Standalone assigned open guides are omitted from this scan. If an assigned guide meets an unresolved boundary, it is included for context and blocks automatic joining so its operation stays protected. Closed features needing operation assignment remain in Review paths. Connected components are not guaranteed to correspond to entire physical pieces; disconnected fragments may belong together, so compare the PDF.

For an eligible component, click **Preview boundary repair**. Dashed blue shows the proposed closed contour over the original paths. The summary reports the resulting cut operation, largest bridged gap and unchanged source bounding dimensions. Inspect the result, then **Apply boundary repair** or **Cancel repair**. Each application creates one Undo step and requires fresh raster acknowledgement. Global join tolerance is unchanged. Save a project to retain repairs; switching PDF pages or rebuilding from source can discard edits.

Branches, large gaps, clipped/dashed/faint paths, mixed styles or vector/raster origins, assigned open guides, compound subpaths and degenerate contours need manual editing. The panel explains the blocker and lists source path IDs and measurements. Select only intended segments for manual Join, or explicitly exclude a construction spur after verifying its purpose, then rescan. Repairs bridge at most 0.2 mm and must preserve source bounds; they do not validate arbitrary self-intersections, remove overruns or guarantee machine-ready contours. Curved-path junction diagnostics use sampled geometry. The scan supports at most 500 open paths and 20,000 sampled points; use manual review for more complex pages.

For a branching boundary, click a red junction marker or choose **Junction to inspect**. Markers also work with keyboard focus and Enter/Space. The connected-path list shows IDs, operations, manual-assignment status and source bounding dimensions. Hover or focus a row to trace its entire path in blue while the other boundary paths fade. This changes selection/highlighting only; the tool does not decide which path is construction geometry.

Activate a row's **Preview exclusion** action to inspect excluding that whole path. Dashed red shows the proposed exclusion; the remaining junction markers show the predicted boundary after it. The summary reports the operation change to Reference and whether the remaining component(s) have repair previews. A path may contain intended cuts, so verify its entire extent against the PDF. Excluding an existing manual operation is allowed only through this explicit action and is called out in the summary; other assignments are unchanged.

**Apply exclusion** assigns the selected path to Reference, omitting it from SVG while retaining its geometry. The boundary scan refreshes automatically and selects the affected remaining component. If the exclusion splits a component, inspect the other remaining components too. A newly available **Preview boundary repair** is a separate action and Undo step. No other paths are excluded or repaired automatically.

**Cancel exclusion** or Escape returns to the junction list without editing. Changing junction, view or selection cancels the preview. Saving and export wait until Apply/Cancel. Applying creates one Undo step and resets raster acknowledgement. Saved projects retain the Reference assignment; Undo history and junction selection are session-only. Rebuilding from source can restore excluded construction paths, so save your project before rebuilding.

A geometry report downloaded after scanning includes the current boundary components and measurements. Scans and diagnostic overlays are temporary; applied geometry and manual operations are retained in saved projects, while Undo history is session-only.

## Round-mark group review

Choose **Group scope**, then click **Find round-mark groups**:

- **Continuous rows** suggests straight rows of at least three positions and gently curved rows of at least four, with similar source diameters and regular spacing.
- **Whole piece · all round marks** groups every eligible automatic round mark inside each recognized closed cut boundary, including disconnected rows, sharp corners, isolated marks and hardware candidates of different sizes. It does not require regular spacing. Separate pieces remain separate; nested boundaries use the smallest containing cut boundary.

Choose a group or piece, explicitly select **Stitch holes** or **Fastener / round marks**, then click **Preview group assignment**. Whole-piece scope can include hardware holes: inspect every highlighted mark before applying. Marks need closed, unclipped circular source paths of 0.25–10 mm diameter in Stitch holes, Fastener / round marks or Needs review. Reference geometry and existing manual assignments are excluded from changes. Changing scope cancels the pending group preview and requires a new scan.

The dropdown distinguishes **positions** from **editable paths**: several nearly overlapping circles may occupy one position. Centers within 0.03 mm (or 10% of the smaller diameter, whichever is smaller) and nearly equal diameters share a position for detection only. All source paths remain. Preview and Apply include every eligible automatic copy while protecting manual copies. This feature does not remove duplicate laser paths; inspect overlaps and clean duplicates separately before cutting.

Scan notes report round paths outside recognized closed cut boundaries, unsupported geometry, protected manual assignments, retained overlapping copies and positions that did not form a supported row. These are scan totals, not a count of missing holes. An **Already assigned** note identifies groups whose paths already share a stitching or hardware operation.

**Apply group** changes only the operation of the editable marks and adds one Undo step. Existing manual assignments stay unchanged, including marks used as row anchors. Source commands, sizes and positions are preserved. Export and project saving wait until you apply or cancel the preview; applying requires fresh raster review acknowledgement. The existing optional stitch-hole resize setting still applies to exported stitching and is shown in the group preview. Find groups again after applying to review remaining rows.

For Continuous rows, sharp corners, branches, irregular spacing and isolated marks can split or prevent suggestions; use Whole piece to cover all eligible marks in a piece. In both scopes, clipped or unsupported features, marks outside closed cut boundaries and more than 1,500 candidate paths need boundary repair or manual selection. Group suggestions are temporary; applied operations are retained in saved projects.

## Duplicate-path review

Use **Find duplicate paths** under **Duplicate paths** to review the current geometry without rebuilding cleanup. Scanning does not remove anything. Choose a match type and the groups to inspect:

- **Exact command copies** have identical source path commands, compatible styles and the same processing operation. Reversed paths, different starting points or different segment structures are not recognized as exact copies by this review.
- **Near-overlapping round paths** have source centers within 0.03 mm or 10% of the smaller diameter, whichever is smaller, and diameter differences within 0.005 mm or 2% of the smaller diameter, whichever is larger. Only circles of 0.25–10 mm diameter are compared. Groups use pairwise bounds, so a chain of nearby paths cannot absorb a wider area. These paths can represent intentional differences; compare them with the PDF.

Exact matches initially target all compatible groups. Near matches initially target one individual group; choose **All compatible groups** explicitly to preview several together. Near groups can also contain exact copies. Conflicting operations/styles, clipped, faint, dashed, unresolved and reference geometry stay manual.

Manual paths are protected by default. **Allow matching manual copies** permits redundant copies with matching operations and styles to be removed while retaining an original manual path and its operation. Changing this option clears the scan and pending removal preview. Different manual operations are never combined.

**Preview removal** shows retained source paths in green and proposed removals in dashed red, with before/after counts and source center/diameter differences for near matches. The overlay uses source geometry; output hole resizing is unchanged. Export and project saving wait until **Apply removal**, **Cancel removal**, or Escape. Applying removes only the previewed copies, keeps retained commands and operations unchanged, adds one Undo step and requires fresh raster acknowledgement. Changing match type, group, view, selection or geometry cancels the pending preview. Save a project to retain the result; rebuilding cleanup, switching PDF pages or retracing starts from source geometry and can reintroduce copies. Saved projects do not retain Undo history.

This review scans up to 20,000 current paths and compares up to 3,000 round paths per page. A successful scan is not a guarantee that every possible repeated laser path has been detected.

## Pattern corpus regression coverage

`npm run test:patterns` runs 15 end-to-end PDF pipeline checks using original, programmatically generated artwork. These checks are also part of `npm test` and public CI. They cover A4/Letter equivalence, filled stitch dots, fasteners, internal cuts, a 25.4 mm calibration square, hole sizing, duplicate painting, nested transforms, page rotation, CropBox origins, rectangular clipping, small gaps/branches, and multi-panel raster tracing with light watermark suppression and optional round marks. Four additional browser scenarios exercise these PDFs through import, page selection, tracing, review and export.

Vector dimensions have a 0.002 mm tolerance; raster dimensions/mark positions use a 0.3 mm tolerance. At lower raster resolution, mark diameters and inferred operation roles can vary: the low-resolution test requires preservation of all positions rather than assuming every round mark is stitching. The 300 DPI baseline retains all 12 stitch suggestions.

The optional supplied-PDF corpus is separate. See [tests/patterns/README.md](tests/patterns/README.md) for local setup and provenance. Only hashes, aggregate counts and measurements are committed. Additional third-party PDFs and derived artwork are not included in public CI, the Pages build or test artifacts. No individual supplied file is represented as machine-tested merely because its automated baseline passes.
