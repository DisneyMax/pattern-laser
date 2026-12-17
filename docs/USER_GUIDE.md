# Pattern / laser — step-by-step user guide

For version 0.4.0 · Updated December 12, 2026

Convert leather-pattern PDFs into SVG geometry for xTool Studio. Start with the practice project below, then follow the numbered workflow for your own PDF. Files opened in the utility are processed in your browser. The offline HTML contains its PDF engine and the supplied YOMMY sample.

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

## Practice with the reviewed sample

1. Open the utility and click **Load reviewed YOMMY sample**, or **Explore reviewed sample** in the empty preview. The reviewed project loads directly, including in the offline HTML.
2. Confirm that Export SVG is enabled and there are no unresolved paths. You can also download `YOMMY_reviewed.pattern.json` from Downloads & guide and open it with Open project.
3. Click **Overlay**. You should see five outer contours, 438 stitch-hole contours and one internal cutout. Turn on Reference under Preview layers to inspect excluded artwork.
4. Click **Select**, then left-drag a small box around several stitch holes. Their selection highlights and the inspector count should change. Press Escape to clear the selection.
5. Continue with steps 6–9 below to check scale and export. Use **Open original PDF (needs review)** only for cleanup practice: it loads the original PDF with conservative defaults and seven paths to review. The main sample buttons load the reviewed corrections instead.

## 1. Open your PDF and choose a page

1. Open the hosted utility, or open `Pattern_Laser_Utility.html` in a recent desktop Chrome or Edge browser for offline use.
2. Click **Open a pattern PDF**, or drop your PDF onto the import area.
3. Choose the required **Page**. Instruction pages, photographs and pattern pages may be separate.
4. Check **Conversion engine**. Use Vector extraction for PDFs containing drawing paths. Image-only pages automatically open in Raster trace mode.

Work on one page at a time. **Save project before switching pages**: switching pages resets that page's edits and calibration. This version does not assemble tiled pattern sheets.

## 2. Extract the pattern geometry

### A. Vector PDFs

1. Leave **Remove duplicate geometry** and **Join unambiguous endpoints** enabled initially.
2. Inspect the generated geometry in **Cut paths**, then choose **Overlay** to compare it with the PDF.
3. Check **Inspection notes** and the export review message. Text, clipping and complex artwork may require closer inspection even when paths are present.
4. If there are no useful paths, or the visible pattern is missing, try Raster trace using the next workflow.

Keep the default join tolerance initially. Increase it only after inspecting the actual gap. **Rebuild from source** applies the cleanup settings again and resets manual edits; save your project before experimenting. The utility leaves branches and larger gaps for review.

### B. Scanned or image-based PDFs

1. Choose **Raster trace (image patterns)** if it is not already selected.
2. Click **Select area on PDF** and drag around one pattern piece. Include the whole outline; leave nearby labels, logos and dimension lines outside where possible. For precision, enter X, Y, Width and Height under **Area coordinates · mm**.
3. Start with **Render DPI: 300** and **Darkness threshold: 150**. Click **Preview threshold** to inspect the black-and-white result.
4. Lower the threshold to suppress light watermarks. Raise it if faint outlines disappear. Check that the outline remains continuous.
5. Decide whether to enable **Include small round marks** for stitching/round marks and **Include short open lines / dashes** for guides. These are omitted by default. **Suppress selectable PDF text** helps remove actual PDF text; it cannot reliably identify lettering baked into a scanned image.
6. Click **Trace area**. Inspect the result in Overlay. Changing settings or previewing the threshold does not update existing paths: trace the area again to apply changes.
7. Repeat for the other pieces, using separate areas. Re-tracing substantially the same area replaces that trace; partly overlapping areas are rejected.
8. Finish tracing all pieces before manual editing. Tracing rebuilds the page and resets manual cleanup.

Raster tracing approximates printed lines with single centreline paths. Small round-mark sizes are estimates. If noise remains, adjust **Minimum speck area** or **Remove short branches** cautiously; aggressive cleanup can remove intended detail. **Tolerance · mm** controls path simplification, rather than guaranteeing accuracy against the original pattern.

## 3. Compare the result with the PDF

1. Use **PDF** to inspect the source, **Cut paths** to see extracted geometry, and **Overlay** to compare both. Raster mode also offers **Threshold**.
2. Increase **Zoom** to inspect corners, stitch holes, cutouts and open endpoints. Use **Fit** to return to the page view.
3. Toggle **Preview layers** to isolate groups. Enable Reference when checking what was excluded.
4. Look for missing outlines, duplicate cuts, unexpected text or guides, incorrectly classified holes, and gaps or unwanted branches.

Preview visibility controls what you see. Export checkboxes separately control which assigned operations appear in the SVG. Hiding a preview layer does not exclude it from export. Reference artwork is always excluded.

## 4. Select one path or a group

1. In **Cut paths** or **Overlay**, click **Select**.
2. Click a path or its object-list row to select one item. **Shift-click** adds or removes individual items.
3. Hold the **left mouse button** and drag a box to select several paths. Only whole visible paths fully inside the box are selected. You can start on a path or the workspace grid.
4. Use **Shift-drag** to add another group. The live count and blue highlights show the proposed selection.
5. Press **Escape** during a drag to cancel it. After selection, Escape clears the selection.
6. For category-wide editing, choose a category in **Object list**, then click **Select all listed objects**.

To select stitch holes without selecting the surrounding panel, box only the holes. A box does not trim or split a path where it crosses the box edge. Measure and Select area on PDF use their own tools; return to Select for geometry selection. Touch scrolling does not create a selection box.

## 5. Assign operations and repair geometry

1. Choose **Needs review** in Object list to find unresolved paths.
2. Select a path or group and inspect its position in Overlay.
3. Choose the appropriate **Assign operation** entry. Use **Exclude** for labels, construction artwork and other unwanted geometry.
4. Repeat until all review items and any suspected excluded features have been inspected. Use **Review excluded features** when that button appears.

The operation groups are:

- **Red — outer cuts:** the main piece boundaries.
- **Magenta — stitch holes:** stitching contours or marks you intend to process.
- **Purple — fastener / round marks:** hardware holes or position marks; verify their purpose.
- **Orange — internal cuts:** slots, windows and other internal cutouts.
- **Blue — score / fold:** guides intended for scoring.
- **Reference:** artwork excluded from SVG export.
- **Needs review:** unresolved geometry that blocks export.

For guided review, use **Next item** or **Previous item** under Review paths. Each item is selected, revealed and fitted into the preview. Explanations distinguish small gaps, branching endpoints, clipping and features needing operation assignment; gap measurements use source millimetres.

**Preview suggested repair** shows a dashed blue closing/joining proposal over the faded original paths. Inspect it, then choose **Apply repair**, **Cancel preview**, or Escape. Previewing changes no geometry. Applying adds one Undo step and resets raster review acknowledgement. Export and project saving wait until you apply or cancel. Tolerance, view or editing changes discard the pending preview.

Suggestions bridge gaps of at most 0.2 mm without changing the global join tolerance. Ambiguous branches, clipped paths, large gaps and uncertain operations stay manual. Unrelated assignments are preserved: inspect internal-cut roles after joining a new outer boundary. The preview does not guarantee a valid or self-intersection-free cutting contour.

Choose **Group scope**, then click **Find round-mark groups**:

- **Continuous rows** suggests straight rows of at least three positions and gently curved rows of at least four, with similar source diameters and regular spacing.
- **Whole piece · all round marks** groups every eligible automatic round mark inside each recognized closed cut boundary, including disconnected rows, sharp corners, isolated marks and hardware candidates of different sizes. It does not require regular spacing. Separate pieces remain separate; nested boundaries use the smallest containing cut boundary.

Choose a group or piece, explicitly select **Stitch holes** or **Fastener / round marks**, then click **Preview group assignment**. Whole-piece scope can include hardware holes: inspect every highlighted mark before applying. Marks need closed, unclipped circular source paths of 0.25–10 mm diameter in Stitch holes, Fastener / round marks or Needs review. Reference geometry and existing manual assignments are excluded from changes. Changing scope cancels the pending group preview and requires a new scan.

The dropdown distinguishes **positions** from **editable paths**: several nearly overlapping circles may occupy one position. Centers within 0.03 mm (or 10% of the smaller diameter, whichever is smaller) and nearly equal diameters share a position for detection only. All source paths remain. Preview and Apply include every eligible automatic copy while protecting manual copies. This feature does not remove duplicate laser paths; inspect overlaps and clean duplicates separately before cutting.

Scan notes report round paths outside recognized closed cut boundaries, unsupported geometry, protected manual assignments, retained overlapping copies and positions that did not form a supported row. These are scan totals, not a count of missing holes. An **Already assigned** note identifies groups whose paths already share a stitching or hardware operation.

**Apply group** changes only the operation of the editable marks and adds one Undo step. Existing manual assignments stay unchanged, including marks used as row anchors. Source commands, sizes and positions are preserved. Export and project saving wait until you apply or cancel the preview; applying requires fresh raster review acknowledgement. The existing optional stitch-hole resize setting still applies to exported stitching and is shown in the group preview. Find groups again after applying to review remaining rows.

For Continuous rows, sharp corners, branches, irregular spacing and isolated marks can split or prevent suggestions; use Whole piece to cover all eligible marks in a piece. In both scopes, clipped or unsupported features, marks outside closed cut boundaries and more than 1,500 candidate paths need boundary repair or manual selection. Group suggestions are temporary; applied operations are retained in saved projects.

Use **Find duplicate paths** under **Duplicate paths** to review the current geometry without rebuilding cleanup. Scanning does not remove anything. Choose a match type and the groups to inspect:

- **Exact command copies** have identical source path commands, compatible styles and the same processing operation. Reversed paths, different starting points or different segment structures are not recognized as exact copies by this review.
- **Near-overlapping round paths** have source centers within 0.03 mm or 10% of the smaller diameter, whichever is smaller, and diameter differences within 0.005 mm or 2% of the smaller diameter, whichever is larger. Only circles of 0.25–10 mm diameter are compared. Groups use pairwise bounds, so a chain of nearby paths cannot absorb a wider area. These paths can represent intentional differences; compare them with the PDF.

Exact matches initially target all compatible groups. Near matches initially target one individual group; choose **All compatible groups** explicitly to preview several together. Near groups can also contain exact copies. Conflicting operations/styles, clipped, faint, dashed, unresolved and reference geometry stay manual.

Manual paths are protected by default. **Allow matching manual copies** permits redundant copies with matching operations and styles to be removed while retaining an original manual path and its operation. Changing this option clears the scan and pending removal preview. Different manual operations are never combined.

**Preview removal** shows retained source paths in green and proposed removals in dashed red, with before/after counts and source center/diameter differences for near matches. The overlay uses source geometry; output hole resizing is unchanged. Export and project saving wait until **Apply removal**, **Cancel removal**, or Escape. Applying removes only the previewed copies, keeps retained commands and operations unchanged, adds one Undo step and requires fresh raster acknowledgement. Changing match type, group, view, selection or geometry cancels the pending preview. Save a project to retain the result; rebuilding cleanup, switching PDF pages or retracing starts from source geometry and can reintroduce copies. Saved projects do not retain Undo history.

This review scans up to 20,000 current paths and compares up to 3,000 round paths per page. A successful scan is not a guarantee that every possible repeated laser path has been detected.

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

For geometry repairs:

- **Join selected paths** joins selected open paths when their endpoints match unambiguously within the current tolerance. Selected closed paths keep their geometry and assignments. Review the joined result and assign its operation.
- **Close gap** closes an open path only when its endpoint gap fits the current join tolerance. Inspect the closing segment before keeping it. Supported join tolerance is at most 0.2 mm.
- **Split segments** breaks selected paths into individual segments and returns those segments to Needs review. Use it to isolate an unwanted spur, then exclude or rejoin the necessary segments.
- **Undo** restores the previous geometry edit. The session retains up to 25 edits. Ctrl+Z or Command+Z works when you are not typing in a field.

“Ambiguous branches remain separate” means a junction offers more than one possible continuation. The tool leaves those paths separate for you to inspect. It is a review message. Remove an unwanted construction branch or select only the intended open segments before trying Join again. Assigning an open path does not close it; export can retain explicitly assigned open cuts.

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

## Follow cut edge: consistent corner inset

Select the confirmed holes in one continuous **open** seam, choose **Follow cut edge · inset** under Stitching route, and choose the surrounding **Outer cut to follow**. Select only the holes; choose the outer cut from the separate control.

Set **Edge inset to hole center · mm** (for example, 4 mm) and **Requested spacing · mm** (for example, 5 mm) separately. Inset is measured to hole centers in final output millimetres. It must exceed the hole radius. The green route offsets the working cut inward, including its rounded corners. Endpoints move onto that inset; corner pins are disabled so the seam uses one continuous spacing section.

Confirm the green route, click **Preview spacing**, inspect the blue proposed holes and actual fitted pitch, then **Apply spacing** or **Cancel**. Undo restores the original row. Apply changes only the selected holes; it preserves cut commands. Inset metadata survives project and local-library saves and can be used with Matching seams.

Raster outlines and flattened curves remain approximate. The route follows their actual geometry, without correcting the design or adding kerf compensation. Invalid/open/clipped cuts, disconnected rows, collapsed or split insets, internal-cut intersections and hole overlaps are rejected. Select at least three holes already following the edge at a roughly consistent margin. Internal fold rows mixed into an edge selection are rejected; use combined mode for a straight fold row joined to one edge section, or a curve/guide for other internal rows. This mode does not create a full closed inset stitching loop.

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

## 6. Verify physical scale

1. Find a printed dimension or another known distance on the pattern.
2. Click **Measure**, then click the two endpoints of that distance in the preview. The source distance appears in **Measured in PDF · mm**.
3. Enter the intended size in **Known distance · mm**. For example, if a printed 100 mm feature measures 99.5 mm, enter Known = 100 and Measured = 99.5.
4. Click **Apply calibration ratio**. The utility scales the output uniformly. Check another dimension to confirm the result.
5. For precise geometry dimensions, select the path and inspect its reported width and height; mouse measurements are approximate. Use **Reset to PDF size** to return to the original scale.

Calibration cannot correct a stretched or distorted scan independently in each direction. In raster mode, finish editing and calibration, then confirm **I checked the overlay and verified scale**. Further tracing, geometry edits or calibration changes require a fresh review.

## 7. Save your editable project

1. Click **Save project** and save the `.pattern.json` file through the save dialog.
2. Keep the original PDF with it. The project is a current-page snapshot containing geometry, edits, calibration, export choices and a reference image.
3. To resume, click **Open project** and select the saved file.
4. To continue tracing a restored raster project, click **Attach original PDF to continue tracing** and select the same PDF. The utility checks its identity and page size. Restored raster projects require fresh overlay and scale review before export.

An SVG is the exported geometry. Use the project file when you want to resume editing in this utility. Browser theme and hover-hint preferences are saved separately from projects.

## 8. Export the SVG and report

1. In **Export setup**, choose which operation groups to include. Check the inventory's included and total counts, including any omissions.
2. Leave **Resize circular stitch holes** off to preserve the source holes. If enabled, enter the desired final output **Diameter · mm**. This affects recognized circular stitch holes, not the separate fastener layer.
3. Choose **SVG canvas: Full page** to retain the page canvas, or **Fit geometry** to reduce the canvas around the included geometry.
4. Resolve remaining review items. For raster traces, confirm the overlay/scale review checkbox after the final edit.
5. Click **Export SVG**. To export a single recognized closed outer piece with its contained assigned features, use that piece's **SVG** button when available. Page-wide review requirements still apply.
6. Click **Download geometry report** to save the JSON inventory and inspection information. Keep it with the project and SVG for reference.
7. Click **Download 100 mm calibration SVG** for the xTool import check in step 9.

Each save opens **Save your file**. Click **Download file**, or **Save as…** where supported. If downloading is blocked, use **Open file** and save from the new tab, or **Copy contents** into a plain-text editor and save with the correct `.svg` or `.json` extension. The dialog also offers a link to open the utility in a browser tab. Check the saved file: a download request alone cannot confirm that your browser saved it.

## 9. Import into xTool Studio

1. Import the calibration SVG first. Select its rectangle and confirm that the **geometry measures 100 × 20 mm**. The SVG canvas is 110 × 30 mm because of its margins.
2. If the rectangle imports at another size, check Studio's SVG import DPI and sizing settings. Keep original dimensions instead of fitting to the machine bed, then repeat the check.
3. Import your pattern SVG and verify a known piece dimension as well. Studio may report selected geometry bounds rather than the SVG canvas size.
4. Select each colour group and assign the appropriate processing operation and settings for your material and machine. SVG colours do not carry laser power, speed, passes or automatic Cut/Score assignments.
5. Where supported, use processing **By layer** and place stitch holes and internal cuts before outer boundaries.

For the reviewed YOMMY sample, the upper-right rounded panel measures approximately **77.500 × 105.000 mm**. Its full-page SVG canvas measures 215.9 × 279.4 mm. These are different measurements; compare the matching geometry or canvas value.

This guide describes the utility's export workflow. Import into xTool Studio and machine processing have not been validated here; verify dimensions in your installed Studio version before processing.

## 10. Appearance and help

- Click **Dark theme** to switch appearance. The utility follows your system until you choose a theme, then remembers the choice in this browser.
- Leave **Show hover hints** on for short hints after an 800 ms pause, or turn it off for quieter navigation.
- Click **?** beside a setting, or focus a control and press **F1**, for its full explanation. Click the question mark again, click outside, or press Escape to dismiss help.

## Troubleshooting

### “Paths still need review” blocks export

Choose Needs review in Object list, select the relevant paths, and assign an operation or exclude them. Review suspected exclusions when prompted. If many stitching holes are unresolved, box-select a group and assign it together after checking the overlay. Finish the raster review acknowledgement when applicable.

### A pattern produces no cut outlines

Confirm that you chose the pattern page. Try Raster trace if the PDF is an image or vector extraction misses the visible design. Select one complete piece, inspect the threshold and trace it. Check whether a recovered outline is under Needs review instead of an assigned cut operation.

### The box misses a path or selects nothing

Use Select in Cut paths or Overlay, make the relevant preview layer visible, and enclose the complete path. Dragging across only part of a large contour does not select it. Zoom out if necessary. The object list is another way to select a difficult path.

### Stitching marks are missing from raster traces

Enable Include small round marks and trace the affected area again. Inspect the threshold to make sure the marks survive. Finish tracing before reapplying manual edits; the retrace resets manual cleanup.

### A logo, watermark or dimension line becomes geometry

Tighten the raster area, lower the threshold for pale artwork, or enable selectable-text suppression where applicable, then retrace. Inspect remaining unwanted paths and Exclude them. A threshold cannot separate overlapping marks of the same darkness reliably.

### A closed outline remains broken after Join

Inspect endpoints, the current join tolerance and possible branches. Join does not guess through ambiguous junctions or bridge large gaps. Use Split segments only when needed to isolate a spur, and compare every repair with the PDF.

### The SVG is the wrong size

Recheck Known and Measured distances, the output calibration ratio and Studio's import settings. Test the calibration rectangle separately. Resizing the SVG canvas and checking a selected object's bounds are different operations.

### Limits to keep in mind

This version does not assemble tiled pages, nest pieces, calculate kerf, repair arbitrary self-intersections or turn PDF text into precise cutting outlines. Clipping and composited artwork can prevent faithful vector extraction. Raster tracing provides approximate geometry and needs comparison against the source. Keep the original PDF and an editable project alongside your exported files.
