# Portfolio redesign plan

## Historical vouchers and delivery guidance — 2026-09-22 (in progress)

- Preserved the four original voucher examples and dates instead of inventing new validity periods. Unused samples become expired after the stated local end date; used samples retain their historical state. The page names the device-date reference, makes the historical/non-live nature explicit, and provides native status filters with truthful counts and empty states. All item actions now mean “查看适用商品”, not actual redemption; they neither select a coupon nor debit one.
- Consolidated the unused duplicate voucher modal into the existing voucher page. Product returns preserve the source focus/scroll, including a rebuild after crossing the expiry boundary. Replaced unsupported shipment/fee/pickup-period/customer-service promises with four native disclosures describing the real local-demo behavior and a case-return link. The help dialog uses the shared managed focus/inert/reduced-motion layer; that layer now includes links and summary controls in its focus cycle.
- Added `scripts/emall-member-vouchers-check.cjs` to the runner (31 checks). It passes 1440/390/320 for current-date status counts, filtering/empty states, all four product mappings, unchanged orders/address data, return focus/scroll, keyboard disclosures, link focus containment, reduced motion and viewport bounds. A 320 px date-boundary case verifies the full last valid day and next-day expiration with rebuilt source focus. Navigation and order-state regressions pass; the repeated voucher/checkout regression also terminated successfully, including empty-address/empty-confirmation/denied-storage cases. Inspected the help layout and final 320 px voucher screenshot with the fixed header at the top. Modified-script syntax and `git diff --check` pass. The full enlarged 31-script aggregate suite has not been rerun.
- Product-search controls still have no connected product-search handler in the inspected H5/member scripts and remain a concrete next task. The remaining administrative/prototype/visual scope is unchanged; neither these checks nor the enlarged runner prove whole-project completion.

## Clerk sample lookup and local verification — 2026-09-22 (in progress)

- Replaced arbitrary-order “核销成功” alerts and the always-completed/random-operator list with a fixed-store sample workflow. Only pending pickup examples belonging to the displayed Beijing Zhongguancun store can reach confirmation; unknown IDs, express orders, other stores, completed samples and user-generated `demo` records receive explicit inline explanations. The former camera entry now honestly fills an available sample ID without requesting camera access.
- Confirmation supports Cancel/Escape/backdrop/focus trapping and only updates the local order after explicit application. It records the actual demonstration account and local simulation time, protects against repeat submission, and reports storage failure as session-only. Historical samples without operator metadata are not assigned invented people. Member order state follows the same local record. Clerk cards use text rendering for stored names/IDs/operators; receipt metadata is validated on storage load.
- Added working current-store/status filters, truthful counts/empty states, native three-page clerk navigation with current-page/focus semantics, a reachable demo-account view, unique account element IDs, and reset/focus behavior on logout/reentry. Aligned clerk entry, header, account and controls with the warm member palette; bounded desktop content, long-account overflow protection and reduced motion remain shared.
- Added `scripts/emall-clerk-check.cjs` to the runner (30 checks). Repeated runs pass 1440/390/320 lookup guards, cancel/apply, duplicate protection, filters, account navigation, persistence and member-state synchronization. 320×568 also passes demo/empty/denied-cache states and literal long product/account text. The initial immediate account-name assertion once saw the default label; a subsequent instrumented run passed, and the test now explicitly waits for the active clerk view before asserting its content. The two following full clerk runs passed; the original failure is not counted as passing evidence.
- User-entry and member-order regressions pass. After removing the clerk login's old red inline theme, the final 1440/390/320 × normal/malformed/denied-storage entry run also terminated successfully. Inspected the updated 320 px clerk entry plus mobile clerk record and confirmation screenshots. `git diff --check` and new-script syntax checks pass. This is not a full 30-script aggregate run or whole-project completion: voucher catalog/delivery-help, remaining product controls, administrative list/fulfillment feedback, other prototype applications and composed-page acceptance remain open.

## Member order details and simulated receipt — 2026-09-21 (in progress)

- Rebuilt member order cards/details with text-only rendering of stored values, matching delivery/payment summaries and explicit sample-state labels. Pending pickup now reads “待自提（样例）”, not pending receipt. Detail sections use the member palette, a bounded desktop reading column, independent content scrolling, persistent header/footer, native back controls and the shared modal focus/inert/return/reduced-motion behavior.
- Receipt actions now open a cancelable “模拟确认收货” transaction for eligible express sample orders. Applying changes only local sample state, updates list/detail together, prevents repeated application, restores a useful focus target after rerendering and distinguishes persistent from session-only changes. Pickup credentials display the actual sample product/count/store/id with an unmistakable non-scannable placeholder and no real-redemption instruction.
- Tightened cached order validation to cover the nested product, status/method enums, amounts, optional quantity and optional nested display fields before first render; malformed records fall back to examples without deleting unrelated data. Empty lists remain empty, and stored markup/quotes are displayed as literal text in member list/detail views. This is not a claim about the still-legacy clerk renderer.
- Added `scripts/emall-member-orders-check.cjs` to the runner (29 checks). Repeated checks pass five details × 1440/390/320, list/detail receipt cancellation/application, nested/direct credential entry, focus trapping/return, scroll restoration, reduced motion, refresh persistence, empty/malformed caches, literal long content and denied writes. Checkout and navigation regressions also pass. Inspected the mobile detail/credential layouts.
- One address-regression run reported `renderOrders is not defined`; its independent instrumented repeat passed all widths. The exact transient cause was not reproduced. Added an explicit startup readiness gate so neither member nor clerk entry activates before module initialization, and moved first rendering before session resume. On 2026-09-22 the final order check, including deterministic delayed-module entry for both roles, terminated successfully; entry and address reruns also passed. The earlier failed run is not counted as passing evidence. Shortened the receipt-confirmation button after mobile screenshot review to avoid a lone wrapped character; the repeated order test and updated 320 px screenshot pass. `git diff --check` and modified-script syntax checks are clean.
- Whole-project acceptance is still open: clerk operations, member voucher catalog/delivery-help and remaining product controls, other prototype applications, and final composed-page review remain outstanding. This is not a full 29-script aggregate result.

## Member checkout preview and local order records — 2026-09-21 (in progress)

- Replaced unsupported real-order success claims with an explicit local preview/record transaction. Product delivery/payment options are native pressed-state buttons; quantity is bounded to a stated 1–99 demo range. Confirmation uses reference product amounts and clearly states that neither payment nor coupon validation/debit nor fulfillment occurs. New records use a distinct `demo` state instead of claiming pending delivery; cache failure is shown as session-only persistence.
- Consolidated address/checkout modal behavior in `member-dialogs.js`, including nested focus/inert state, explicit stack layering, Escape/backdrop cancellation, bounded scrolling and reduced motion. The confirmation can manage the default address in a nested dialog; confirmed records hold a snapshot and a consumed transaction prevents duplicate submission. Missing addresses lead to the existing local address editor, not an alert-only dead end.
- Rebuilt the sample-store chooser with native selection buttons, accurate city pressed states, name/address filtering and honest result counts. Selection is pending until explicitly applied; Cancel/Escape discard it. Removed apparent live-distance claims and labeled sample hours. Order details now display the recorded pickup store/address instead of reopening the current product's chooser, and new demo records do not claim actual payment.
- Added `scripts/emall-member-checkout-check.cjs` to the runner (28 checks). The final repeated 1440/390/320 checkout run passes express/pickup, nested address changes/layering, cancellation, quantity bounds, duplicate submission, storage persistence, keyboard/focus and reduced motion; 320×568 also passes empty-address creation, deleting all addresses during confirmation (disables submission and offers address recovery), and denied-storage feedback. Entry/navigation and address regression checks pass separately, with the latter repeated after the shared modal refactor. Inspected the confirmation, 320 px store-picker and final nested-address screenshots. `git diff --check` and script syntax checks pass.
- This is not a full 28-script aggregate run or whole-member acceptance: historical order receipt/voucher actions, order-detail keyboard navigation, clerk flows and the remaining project areas still need work.

## Member address transactions and empty states — 2026-09-21 (in progress)

- Removed the duplicate placeholder `editAddress` that shadowed the real editor, and split the page/modal duplicate list ID. Consolidated rendering and address transactions in `member-address.js`: native buttons, text-only user content, explicit local-demo labels, inline validation and deletion confirmation, editable prefilled regions, canceled-edit discard, exactly one default for a nonempty list, and persistent empty lists after deleting all examples. Existing sample municipality strings are supported without duplicating their names on save.
- Address dialogs retain the warm member palette with bounded scrolling, fixed header/footer, stacked region fields on narrow screens, labeled controls, background inertness, focus trapping/return, Escape/backdrop cancellation and reduced motion. Cache writes now return a result so failed persistence is reported as session-only rather than a successful saved address. No backend or real personal-data submission was added.
- `scripts/emall-member-address-check.cjs` passes 1440/390/320 for edit/cancel/save, validation, default switching, delete/cancel, refresh persistence including zero addresses, literal markup text, keyboard focus, viewport containment and reduced motion, plus a denied-storage check. Inspected the 320 px editor screenshot. Added to the runner (27 checks); this is not a full 27-script aggregate run. Checkout/order actions and clerk flows remain unfinished, as do the other areas in the acceptance ledger.
- Re-ran the member navigation check at all three widths and the member/clerk entry check at all three widths × normal/malformed/denied storage; both terminated successfully after the address changes. `git diff --check` is clean.

## Member navigation history, focus and scroll — 2026-09-21 (in progress)

- Repaired the H5 navigation stack: returning from detail no longer pushes the list again, clearing a category does not create duplicate history, root tabs reset their stack, and address/voucher subpages record their source. New views start at the top; back restores the previous scroll and focus where the source control still exists.
- Added keyboard button semantics and Enter/Space activation to the existing SPA category/cards/profile routes/back/tabs, including dynamically rendered products. Active tabs expose current-page state. Product/page motion and transitions now honor reduced motion across the member application; the existing visual palette is retained.
- `scripts/emall-member-navigation-check.cjs` passes 1440/390/320 with three repeated category → list → detail → list → clear → home cycles, focus and scroll restoration, profile/address/voucher returns, root tabs, reduced motion and no document overflow/page exceptions. Inspected the mobile home screenshot. Runner now contains 26 checks; the last full aggregate run covered 24. These checks do not prove checkout, order actions, address editing or clerk internal flows, which remain unfinished.

## Physical member demo entry and storage isolation — 2026-09-21 (in progress)

- Replaced misleading SMS countdown/real-login success dialogs with explicitly labeled user/clerk demonstration entries, sample credentials and inline feedback. Role switches are native buttons, inputs are labeled, Enter works, and focus follows role/entry changes. Added no-script case-return guidance, reduced-motion-aware entry styling, a bounded desktop login column and unrestricted browser zoom. No SMS or real authentication was added.
- Moved this H5 prototype's reads/writes to `jackie-emall-h5:v1:` storage keys. Generic legacy keys are neither read nor deleted. Malformed/invalid-shaped or denied storage falls back to built-in examples without preventing entry; writes remain local. The storage notice makes that fallback visible. Member and clerk entry clear the alternate demo role to avoid ambiguous resume state.
- `scripts/emall-member-entry-check.cjs` passes 1440/390/320 × normal/malformed/denied storage, both roles, invalid/missing input, demo code disclosure, keyboard focus, generic-key preservation, no page exceptions/overflow and native no-script return. Repeated after desktop sizing/zoom changes and inspected desktop/320 px screenshots. Added to the runner (now 25 scripts); the previous clean aggregate result was the 24-script suite, not a run of this enlarged suite.
- The strengthened prototype inventory completed 100 entries × 1440/390 with exit 0 and 200 report records, with no reported empty pages, overflow, local missing resources or script exceptions. Member-entry edits overlapped that inventory window and were independently verified afterwards; do not treat it as a frozen post-edit snapshot of every screen. Login does not prove member product/cart/payment/address/clerk workflows complete, which remain next coverage areas.

## Cross-area regression and legacy member entry — 2026-09-21 (in progress)

- Rechecked the authoritative scope ledger and refreshed physical-mall/member evidence without treating individual passing flows as whole-project acceptance. The full sequential `scripts/check-ui.cjs` run terminated successfully: **24/24 check scripts passed**, including main/case reading and motion, prototype dialogs/forms, member flows and all 20 case/width folder-anchor combinations. This is one clean aggregate run of the current behavioral suite, not proof of untested UI states.
- Found that tracked `projects/prototypes/physical-mall/emall/h5.html` was a zero-byte file in both HEAD and the worktree. Preserved that URL by redirecting to the existing `h5-new.html` with native fallback links. Verified both canonical and old `projects/emall/h5.html` entry paths with scripts enabled/disabled: all four reach the nonempty current demo. No new HTML path, deployment change or invented member flow was introduced.
- The prototype inventory previously logged overflow/request/script errors but did not reject blank pages. It now records missing-title/empty-body states and returns failure for observed errors, missing resources, overflow or emptiness; syntax check passes. This strengthened inventory has not yet been rerun across every prototype, so its broader outcome remains unproven.
- Inspected fresh mobile contact/lab-entry screenshots during regression; this is limited visual evidence, not final desktop/mobile review of every case figure, table or prototype. Remaining member H5 states, admin actions, non-dictionary app forms and experimental interactions remain in the ledger.

## Product detail image preview flow — 2026-09-21 (in progress)

- Replaced alert-only upload/success behavior with a named local-preview dialog and native file input. Validates JPG/PNG type, 5MB size, decodability and existing 9/20 image limits before adding to the page; no remote upload or publication occurs. Cancel/Escape/backdrop closure clears the pending file; versioned decoding prevents a canceled read from populating a reopened dialog.
- Converted image actions to real buttons and exposed keyboard add/scroll regions with visible controls. Setting the cover moves that image first, making subsequent non-cover removal preserve the chosen cover. Last-carousel removal is blocked with inline guidance; detail images may be empty. Object URLs are released on cancel/removal/normal navigation without invalidating back-forward-cache restoration.
- `scripts/emall-product-images-check.cjs` passes 1440/390/320 for dialog focus/containment/reduced motion, cancel/reopen, valid/invalid/oversized files, add/cover/delete/minimum behavior and deliberately delayed-decode cancellation. The 320 px run also reaches and rejects overflow at both image-count limits. Inspected the mobile upload-preview dialog. Added this test to the runner (24 checks). Other project areas, no-script prototype action presentation and final composed-page verification remain outstanding; overall acceptance is not complete.

## Association preview transactions — 2026-09-20 (in progress)

- Brand/store/benefit dialogs now initialize from their main-page associations rather than inconsistent static checkbox defaults. Applying commits a local accepted selection, updates the summary/table and explicitly reports unsaved preview state. Cancel/Escape/reopening restore the accepted selection; main-page removal updates that same state and offers an empty association message.
- Replaced stale selected-tag/table content with accessible selected-item summaries and remove buttons. Original row details remain where available; new store rows use only known candidate values and mark absent hours as “未提供” rather than inventing data. Sample association timestamps are retained for existing rows; newly previewed rows do not claim a server timestamp.
- Extended the product-dialog test at 1440/390/320 with all three association cancel/apply/reopen transactions, local removal/empty states, focus return and sample-only result messages alongside the previous filter, basic-info and description checks. The actual operation is explicitly local and does not configure inventory or publish products. Detail image operations and remaining project areas still require verification; overall acceptance remains open.

## Association sample filtering — 2026-09-20 (in progress)

- Activated code/name filters and reset in brand, store and benefit association dialogs using only their existing sample rows. Replaced unsupported large totals/pagination with accurate shown/total/selected sample counts, and added readable empty-result guidance. Filtering preserves choices outside the current result set; row controls have descriptive accessible names.
- Store/benefit select-all now explicitly targets the current filtered rows, supports partial selection and disables on empty results. This also removes the store header's call to an undefined legacy function. Initial testing found a click-level counter refresh could reset the header before its change event; limiting that refresh to remove/clear buttons resolved it.
- The extended product-dialog check passes all three association filters at 1440/390/320: Enter/search, no-match, reset, counts, filtered selection, hidden-choice preservation, indeterminate/disabled states and dialog containment, alongside prior basic/description transaction checks. Applying associations to the main detail page is still unfinished; passing filters does not establish that operation or whole-project completion.

## Product description preview consistency — 2026-09-20 (in progress)

- Replaced the read-only description textarea with a native formatted reading region so the existing rich-text controls have a corresponding output. Description/summary application is explicitly a local preview, with accepted-state restoration on reopen, canceled-edit discard and refresh reset matching the basic-information transaction.
- Added editor-selection restoration, accessible toolbar names/pressed states and focus treatment. Preview application retains only supported text/list/inline formatting and left/center/right alignment; event attributes, arbitrary styles, embedded media and links are not carried into the reading region.
- Combination testing initially failed intermittently: bold state was reported active but the next list operation contained unformatted text. Source-DOM diagnostics located this before preview sanitation. Capturing selection synchronously on keyup/pointerup/focusout, cloning it before refocusing, and refreshing it after each command resolved the tested keyboard transition; failed runs are not counted as passed evidence.
- Extended `scripts/emall-product-dialog-check.cjs` at 1440/390/320 with keyboard bold/list activation, formatted output, summary application, Escape discard, accepted-content restoration, removal of injected event/link/layout attributes, refresh reset and focus return. All three widths pass alongside existing five-dialog/basic-info checks. Brand/store/benefit application and detail image operations still require work; overall goal remains incomplete.

## Product basic-information preview transaction — 2026-09-20 (in progress)

- Replaced the inert basic-info save action with “应用到本页预览”. Validated nonblank product name, required nonnegative two-decimal price and at least one purchase/delivery method. Invalid fields receive focus and inline feedback; no backend save or publication is implied.
- Applying updates the existing detail summary and keeps a local accepted snapshot. Reopening restores that snapshot; Cancel/Escape discard unaccepted edits. Refresh restores original sample values, and a visible result note distinguishes local preview from server persistence and unchanged sample dates. Status toggle text and badge now follow the chosen state.
- Extended the five-dialog test with invalid/valid apply, summary updates, reopening, Cancel/Escape rollback, focus restoration and refresh reset at 1440/390/320. Tests exposed the original zero-size status-checkbox hit area; it now covers its visible switch and retains focus styling. All three widths pass after the fix. Brand/store/benefit application, description editing and image upload remain separate unfinished detail-page work; overall acceptance remains open.

## Product detail dialog presentation — 2026-09-20 (in progress)

- Replaced text-only edit actions with keyboard-focusable buttons and connected five detail/association dialogs to the established workbench layer: named dialogs, background inertness, bounded scrolling, focus trapping/return, Escape and reduced-motion-aware entrances. Removed fixed dialog widths, labeled basic/search fields and switch/editor controls, and made dense configuration tables named keyboard-scrollable regions.
- Replaced external placeholder-image requests with the local sample artwork. Added explicit local-configuration context to the dialogs. This pass does not implement dead save/search/association handlers or the placeholder upload flow; those remain outstanding rather than being treated as working operations.
- `scripts/emall-product-dialog-check.cjs` passes five visible dialog entry paths × 1440/390/320, keyboard entry/Tab/close/focus return, viewport and body containment, reduced motion and page exceptions. The 320 px test found overflow from the legacy pagination controls; computed bounds isolated that row and wrapping resolved it. Inspected the resulting mobile association dialog. Runner now includes 23 checks. Product-detail action semantics and the overall project audit remain incomplete.

## Product media boundaries and rich-text states — 2026-09-20 (in progress)

- Added saved editor-selection restoration for toolbar activation, accessible pressed states and a consistent selected-button treatment. All eight existing formatting commands preserve the selected description text and return focus to the editor when invoked by keyboard. Unsupported commands are disabled rather than advertised as available.
- Image selection snapshots its files and blocks concurrent picker activation while decoding. Successful batch previews report a compact count instead of repeating every filename; validation errors still identify the rejected file. No external upload was added.
- Extended the product check across 1440/390/320: files larger than 5MB are rejected, an exactly 5MB decodable PNG is accepted, corrupt PNG content is rejected, and carousel/detail arrays stop at 9/20 images. Tests also exercise all eight formatting commands with actual keyboard selection/activation, pressed state, editor focus and list DOM output. Existing configuration, image reorder/removal, no-script return and overflow checks continue to pass. These results strengthen the editor evidence but do not establish complete project acceptance or all paste/undo/browser combinations.

## Product creation editor pass — 2026-09-20 (in progress)

- Replaced dead save with explicitly local configuration checks (existing required name, purchase and delivery choices, nonnegative two-decimal price), labeled fields/groups and inline feedback. Added native list-return links and no-script explanation. This does not save or publish products, and the page states that edits are temporary.
- Implemented local JPG/PNG previews with decoding, 5MB validation and existing 9/20 image caps, keyboard upload entry, accessible move-forward/removal controls, cover reassignment and minimum-one-carousel behavior. Removed external placeholder requests and an empty avatar image. Image object URLs are cleaned up without breaking browser back/forward cache restoration. No file uploads or server writes occur.
- Added shared editor spacing/responsive rules, named horizontal preview regions and persistent image controls (not hover-only). Inspected the 320 px layout and corrected cramped section spacing and hidden image controls. `scripts/emall-product-editor-check.cjs` passes 1440/390/320 for empty/invalid/valid configuration, image preview, move/cover/removal behavior, unsupported file type, no broken images/overflow/page errors and native no-script return. Runner now contains 22 checks. Image size/count boundaries and all rich-text formatting states still need additional testing; this is not whole-project completion.

## Physical address filtering and empty states — 2026-09-20 (in progress)

- Replaced inert address search/reset with a labeled native form and local filtering of the five existing sample rows. Name/visible phone fragments and dependent region filters compose; changing a parent clears lower-level selection. Results and empty-state guidance are announced inline. Removed the unsupported 50-record/10-page UI and clearly stated the sample-only scope without changing source records.
- Kept native table reading/navigation when scripts are absent, with the unavailable filter hidden and explained. Preserved wide columns inside a named keyboard-scrollable region. Added a brief reduced-motion-aware empty-state entrance. Mobile screenshot review found truncated three-level region controls, so narrow screens now stack those controls.
- `scripts/emall-address-check.cjs` passes 1440/390/320: name and phone filtering, Guangdong/Beijing and city/district combinations, empty results, reset, parent-option clearing, table keyboard scrolling, reduced motion, no-script fallback, no document overflow or page exceptions. Testing caught reset running before browser default values were restored; dependent options/results now refresh on the next task. The sequential runner includes this check (21 total). Order action feedback and product forms remain unverified; the full-project objective is still open.

## Physical order dialog and selection pass — 2026-09-20 (in progress)

- Found and repaired a real selection bug: the table-header checkbox read the separate toolbar checkbox instead of its own state. Both select-all controls now synchronize checked/indeterminate states and the batch action initializes disabled. Individual rows have accessible selection names.
- Reused the established workbench dialog layer for order details, shipping, verification and batch import: named dialogs, inert background, Tab containment, Escape/close focus return and reduced-motion-aware entrance. Removed fixed/percentage inline widths that narrowed details and overflowed the batch panel on phones; long details scroll inside the panel with the footer retained. Added form labels and a keyboard file-picker trigger; kept narrow detail values left-aligned and toolbar actions unbroken.
- The first test caught focus loss when closing batch import cleared selection and disabled its trigger. Closing the demo now preserves the selected orders and restores focus. `scripts/emall-order-dialog-check.cjs` covers six distinct order details plus verification, shipping and batch entries at 1440/390/320, both select-all controls, partial selection, dialog containment, keyboard/file-picker behavior and reduced motion. The existing brand/store/staff dialog suite also passes all three widths after the shared enhancement extension. Runner now includes 20 scripts.
- This pass verifies dialog presentation/navigation, not real fulfillment: legacy simulated verification/shipping/upload feedback, search/export/pagination, address actions and product forms still require review. The unused cancellation dialog has no visible trigger and is not counted among the nine tested entries. Whole-project acceptance remains open.

## Member profile and help interactions — 2026-09-20 (in progress)

- Replaced all four profile menu mouse-only handlers with native links, including explicitly returning to the login demonstration rather than pretending to end an authenticated session. Added a visible sample-account qualification and proper primary headings on profile/help.
- Converted all three FAQs to native details/summary disclosures, preserving the white-card/coral design, keyboard Enter/Space operation, directional arrow feedback and reduced-motion-aware answer entrances. Updated answer links and cancellation instructions to match the actual example screens, and qualified the inherited contact number/hours as unverified sample content instead of a real service channel.
- Extended `scripts/member-flow-check.cjs`: all four profile routes work by keyboard, all FAQs expand/collapse with keyboard and pointer with scripts enabled/disabled, and answer destinations resolve. The full eight-page member check passes 1440/390/320 with scripts on/off and reduced-motion checks. Inspected the expanded 320 px help view and removed a duplicate disclosure indicator caused by an overly broad shared selector. Other member/admin variants and whole-project acceptance remain incomplete.

## Member subscription flow clarity — 2026-09-20 (in progress)

- Corrected the main member page's nested card navigation: “管理订阅” is now a native link without a conflicting card handler. Gold details have a specifically named entry; the other three tier cards expose native disclosures explaining the unimplemented detail scope instead of opening the wrong gold product. Kept existing sample pricing and dates, explicitly labeled as static demonstration data.
- Added shared, scoped member interaction styling and native back/bottom-tab links across eight screens. Retained the coral visual language, added visible focus, reduced-motion-aware disclosure entrances and fixed-footer scroll clearance. The first no-script test exposed a footer interception after expanding cards; the clearance fix resolved it. Inspected desktop and 320 px screenshots.
- Removed simulated payment/subscription-success assertions from the active flow: package detail links to the post-opening example, cancellation explains the sample rule and actual limitation, and coupon claiming gives inline, disabled-after-use demo feedback without pretending to issue a coupon. The coffee-coupon card explicitly links to the existing McDonald's flow as an example rather than misidentifying its content. Removed a repeated coupon instruction.
- Added `scripts/member-flow-check.cjs` to the sequential runner (now 19 scripts). It passes eight screens × three widths (1440/390/320) × scripts on/off, including keyboard subscription entry, order/package/benefit transitions, disclosure expansion, demo claim feedback, reduced-motion behavior, document overflow and page exceptions. This is not comprehensive member UI completion: alternative home variants, profile menu controls, FAQ interactions, remaining administrative actions and final content consistency still need review. No backend/payment behavior or verified commercial terms are claimed.

## Spatial motion preference regression — 2026-09-20 (in progress)

- Retrieved the prior running test's terminal result: waiting longer for the reduced-motion button did not resolve the failure. Instrumented the actual Edge sequence (map → panorama → pause → article → resume → Escape → reduced motion). The query repeatedly read by animation frames reported `matches=true` without delivering its registered change event; a separate event-only query did deliver the transition. This evidence supersedes the initial assumption that only an early assertion was involved.
- Separated the system-preference change observer from the query used by animation frames, preserving immediate motion checks and existing UI behavior. Versioned the script. `scripts/spatial-system-check.cjs` now passes its four responsive route sets, native reading sets, and three repeated preference-toggle cycles during view transitions; every reduced-motion cycle disables the control and leaves no running animation, and restoring the preference restores the enabled control.
- Cross-suite outcome: the prototype group and argument/network checks passed; sequential rechecks of home motion, project questions, all 54 case readers and all 20 case/width folder-anchor combinations passed. The spatial check passed after the above implementation change. Earlier intermittent missing-enhancement failures remain recorded rather than silently discarded; added request-failure diagnostics and the documented runner executes checks sequentially. This is not a single clean run of the new aggregate runner, nor proof that untested UI states are complete.

## Acceptance ledger — 2026-09-19 (not complete)

The goal still covers visual consistency, meaningful motion, coherent content, suitable presentation and usable navigation across the whole repository. Passing entry-page checks alone does not meet that goal. Current evidence and remaining work are separated below.

| Area | Evidence already available | Still requires evidence |
| --- | --- | --- |
| Main site | Responsive root-page inventory; home/About motion; menu/focus; project questions; native reading; source qualifications | Final composed-page visual review after the cumulative edits; unresolved historical figures remain qualified, not verified |
| Five case studies | Every material reader, article modes/chapters, deep links, close/focus return; authored-source records | Final visual review of long-form figures/tables and all-section presentation, not just first-screen geometry |
| Experimental pages | 15-entry responsive inventory; spatial-system routes; argument-folders interaction suite; network-model invariants | Other archived experiment interactions and active folder variants need their own state-level evidence |
| Rights-management apps | All linked routes loaded; scoped mobile layout fixes; three production builds; startup fallbacks; dictionary CRUD demonstration | Non-dictionary dialogs, conditional forms and feedback across Depot/Omni/CEL are not comprehensively verified |
| Physical mall | Eight administrative navigation pages; brand/store/staff and order dialog presentation; address filtering; product creation/media checks; product-detail local edit/association/image transactions; member entry/navigation/address/checkout and order-detail/receipt/credential sample flows; fixed-store clerk lookup/filter/local verification; historical voucher views and delivery guidance | Administrative fulfillment/import feedback; remaining list operations; member product search and remaining product controls; no-script action presentation and final composed-page review. The empty legacy H5 entry now redirects to the actual member demo |
| Multi-tenant mall | Route inventory; package-date layout; login clarity; main member subscription/example flow; native profile navigation and FAQs | Administrative forms; alternative member home variants; remaining content/state consistency and final visual review |
| Charging | Twelve administrative navigation pages; equipment modal; create/edit basic configuration checks; 34 member-prototype route states | Remaining administrative action feedback and internal controls in the compiled member prototype are not proved by route loading |

Next state-level passes should prioritize multi-tenant administration, the physical member H5/order-feedback flows and non-dictionary rights-app dialogs, then finish experimental variants and composed-page visual review. This ledger was refreshed on 2026-09-21 from the individual verification records above; it is not a reduction of the original goal or a claim that only automated checks remain.

## Unified UI regression entry — 2026-09-19 (in progress)

- Added `npm run check:ui` / `scripts/check-ui.cjs` to run the 18 existing behavioral/model checks sequentially, report failures and return a failing exit status without stopping the remaining checks. `--list` is available for inspection. README documents runtime prerequisites, temporary outputs and separate entry-page inventories; no new dependency or deployment behavior was introduced.
- A parallel cross-suite run passed the prototype group but exposed intermittent missing-enhancement timeouts in the main/case group. Standalone reproduction of the Zhishu text-mode switch passed. Added failed-request diagnostics to the two case tests instead of suppressing failures or silently retrying them. Missing-enhancement failures are not conclusively explained yet.
- The spatial reduced-motion assertion read the disabled state before the media-query change handler necessarily ran. It now explicitly waits for the actual disabled state before asserting cancellation. Test evidence is reported separately from implementation correctness; final rerun outcomes follow below when available.

## Charging configuration form feedback — 2026-09-19 (in progress)

- Found unimplemented save buttons in both charging-rights forms and an inert cancel button in creation. Replaced misleading save affordances with explicitly local “检查配置” actions and real list-return links. Added a persistent demo notice and live feedback distinguishing required/numeric checks from storage and backend business-rule validation; no persistence or server behavior was invented.
- Linked static and dynamically added field labels, exposed radio groups and rich-text inputs semantically, used existing required markers and numeric bounds for checks, focused the first invalid visible field, and kept hidden conditional fields from blocking validation. Cleared stale error feedback after edits. Narrow-screen groups and radio options remain contained.
- `scripts/teld-form-check.cjs` passes creation/editing at 1440/390/320: empty-name feedback/focus, validity-type toggling, coupon addition/removal, populated-field checks, honest unsaved feedback, list return, no document overflow or page exceptions. Native no-script return works and the unavailable check action is hidden with an explanation. Inspected the mobile feedback view. Business-rule/persistence implementation is explicitly outside these checks; remaining prototype UI states still need review.

## Charging equipment dialog — 2026-09-19 (in progress)

- Converted the live station-equipment overlay to a native dialog with a named heading, a real close button, Escape behavior and browser-managed focus return/background inertness. The wide device table is an explicitly labeled, keyboard-focusable scroll region. Five station triggers still open the same demo, now clearly labeled as a shared equipment example rather than real-time data for the chosen station.
- Kept the existing administrative palette and added a short reduced-motion-aware entrance. Responsive content sizing initially left excess blank height due to the legacy fixed positioning; screenshot review caught it and the dialog now fits its content while staying within the viewport.
- `scripts/teld-dialog-check.cjs` passes all five triggers at 1440/390/320, entry focus, no tab focus into the underlying page, keyboard table scrolling, Escape and close-button focus return, viewport/content sizing and no script errors. Inspected the corrected 320 px screenshot. Preview was restarted only after a refused connection and no listening process were confirmed.
- Other charging form feedback and remaining prototype internal states are not implied complete by this dialog check; the overall audit continues.

## Charging administration navigation and narrow layouts — 2026-09-19 (in progress)

- Replaced text-only JavaScript menus across all 12 charging-administration pages with native, keyboard-operable links to the five actual operational sections, the member flow and parent case. Added mobile native disclosure navigation and explicit current-page/parent-location semantics. Replaced the unrelated remote generated-logo request with a textual identity and marked the pages as demonstration data. Main page titles are now h1 elements.
- The 320 px pass exposed four detail grids whose 300 px minimum exceeded their available content width. Made their minimum responsive. Visual review also caught vertically fragmented table labels and a footer overlapping long content: preserved dense table width inside local scroll containers, allowed pagination to wrap and removed the desktop-height constraint on mobile containers.
- `scripts/teld-navigation-check.cjs` passes 12 pages × 1440/390/320 × scripts on/off (72 checks): heading, visible native navigation, current location, keyboard page transition, no document overflow or page exceptions; all seven menu destinations resolve. Inspected the updated station-management mobile screenshot with readable table columns and footer below content.
- These changes do not implement operational search/export/payment services. Remaining form/dialog feedback and other prototype internals still require review; the full-project goal remains active.

## Main-site keyboard and motion continuity — 2026-09-19 (in progress)

- About entrances now cancel when focus enters their content, stop when the page is hidden or left, and skip focused/hidden content. Missing Web Animations support leaves all native reading and method disclosures usable. Existing motion timing and reduced-motion behavior are preserved.
- Applied the same progressive-animation guards to the project question-directory reveals without disabling its tab/navigation enhancement. Focus entering an animated example cancels that example's animation; canceled handles are released. Versioned both affected scripts.
- `scripts/about-motion-check.cjs` passes desktop/mobile focus cancellation, native method disclosure, live reduced motion and a browser session without Web Animations. `scripts/project-questions-check.cjs` passes all question tabs with normal/missing animation APIs at 1440/768/390/320, arrow/Home/End navigation, selected panel/hash correspondence, visible example content, example destination HTTP status, view switching and reduced motion. Native no-script question reading is checked separately. These checks establish main-site reading behavior, not untested prototype internals.

## Main-site tablet and evidence consistency — 2026-09-19 (in progress)

- Extended `scripts/ui-audit.cjs` with optional width and full-screenshot settings. Rechecked all 27 root/case/lab entry pages at 768 and 1024 px (54 observations): no document overflow, page exceptions, duplicate IDs or broken images; each resolved page has one visible main heading. Inspected the main home/project-index/About compositions at tablet width. These entry checks do not substitute for interaction-state review.
- Cross-checked About against the content audit and the confirmed 2026-09-08 scope record. Its inherited quantitative claims lacked the uncertainty qualification already present in case material. Added a visibly distinct, palette-consistent evidence note before the work timeline, and an adjacent qualification for the AI efficiency estimate. Preserved historical figures rather than choosing unsupported replacements.
- Updated the operator-platform adoption statement to the explicitly confirmed 28 second-level units, clarifying platform adoption versus individual contribution and workflow coverage. Other historical metric definitions, dates and contribution scopes remain pending; `docs/CONTENT_AUDIT.md` records that qualification is not verification.
- About evidence/layout checks pass at 1440/1024/768/390/320, and the 390 px note was visually inspected. `git diff --check` passes. The whole-project goal remains active; remaining internal prototype states and content/interaction evidence are not all verified.

## Charging prototype entry and state directory — 2026-09-19 (in progress)

- Confirmed the carlife prototype's 34 desktop menu actions produce 34 hash routes. The previously flagged `#/…` links are application routes, not missing HTML anchors. Checked each desktop state and direct loading at 390/320 px, including agreement between the app's active state and the external directory selection.
- This folder contains a prebuilt application, not its editable framework source. Left its hashed bundles/assets intact. Added a separate native context header with a case-return link, honest demonstration notice and grouped flow/state links available on mobile as well as desktop. Directory selection collapses the disclosure, moves focus to the preview and updates its current-location semantics and browser title.
- Added readable fallback content inside the mount point, replaced by the app on successful startup. With scripts disabled the inactive flow directory is hidden; with the application bundle blocked, the explanation and case link remain usable. No charging, location, payment or refund service was added or represented as live.
- `scripts/carlife-route-check.cjs` verifies 34 desktop states, 68 mobile direct-route loads, current-state labels, no document overflow, keyboard directory selection/focus and disabled/blocked-script return links. Inspected collapsed/expanded directory screenshots at 390 px. This is route/entry evidence, not proof that all controls within every prebuilt state are accessible or functional; that internal-state review remains outstanding alongside the broader full-project audit.

## Spatial experiment reading and route verification — 2026-09-19 (in progress)

- Exercised all seven topic routes, the project panorama and five article routes in `lab/spatial-system.html`. The hash links are real script routes, not missing native content IDs in enhanced mode. Tablet screenshots exposed overlap between topic nodes and the project card; focused views at widths up to 1000 px now use a sequential description, theme grid and project entry while larger screens retain the spatial map. DOM reading order matches the narrow-screen visual order.
- Added seven native topic summaries/links for no-script reading, preserving the existing stated limitations on research, notes and architectural interpretation. Changed the skip link to target the currently displayed main content, and prevented its hash from being misinterpreted as a request to reset the route. Exploration breadcrumbs scroll to keep the current destination visible.
- A screenshot review caught old mobile `!important` positions outranking the new grid, despite the first non-overlap check passing. Corrected specificity and strengthened verification to require every node to stay inside its grid. Inspected updated 768/320 px screenshots after the fix.
- `scripts/spatial-system-check.cjs` covers keyboard topic/article routes, current location, focus, Escape, history return, skip links, overflow and narrow-screen non-overlap/containment at 1440/768/390/320; seven native topics and five readable articles at 1440/390/320; and motion pause/resume/live reduced-motion cancellation. Script/style references are versioned. This does not complete the broader audit of remaining prototype states and full-site content presentation.

## Physical-mall workbench dialogs — 2026-09-18 (in progress)

- Fixed brand/store/staff action columns that used flex layout on table cells and wrapped short button labels. Restored table-cell layout, retained readable button widths and local horizontal table scrolling, and increased narrow-screen action targets.
- Added scoped workbench dialog enhancements: named dialog semantics, labels linked to form controls, inert page background, keyboard focus containment, Escape through the original close handler and focus restoration on cancellation/close. Logo/import pickers are now keyboard-operable. Existing demo business handlers remain unchanged; this is not backend or persistence implementation.
- Dialog headers/actions stay visible while long form bodies scroll within the viewport; field spacing and switch focus indicators are explicit. Added a short entrance transition disabled under reduced motion. Disabled the staff import/export buttons with visible “未实现” labels after the interaction check confirmed neither had a handler or workflow.
- `scripts/emall-workbench-check.cjs` passes at 1440/390/320: all three create/edit dialogs, both existing import dialogs, focus trap/return, Escape/cancel, native image-picker keyboard activation, viewport containment, normal/reduced motion, no document overflow or page exceptions. Inspected desktop store and narrow-screen brand/store dialogs. Earlier navigation/no-script coverage remains separate; full-project content/action verification is still incomplete.

## Physical-mall native navigation — 2026-09-18 (in progress)

- Replaced inconsistent, partly nonfunctional sidebars across all eight physical-mall administrative HTML pages with the same set of real destinations: listings, orders, brands, stores, staff, addresses, member preview and the parent case. Existing page URLs and product-detail associations are unchanged. Product creation/details identify listings as their parent location rather than falsely marking it as the current page.
- Added a native mobile details menu because the shared administrative stylesheet hides the desktop sidebar below 760 px. Its links, disclosure, keyboard focus, current-location indication and demo-data notice work without JavaScript. Scoped navigation styling follows the existing dark-sidebar/blue-action language, with reduced-motion support; the public member UI remains separate.
- Clarified the navigation identity as “万象 · 实物商城”, corrected the three standalone cloud-warehouse browser titles in this navigation context, and removed a duplicate page heading on staff management. Existing upstream cloud-warehouse associations and historical footer content were not rewritten.
- `scripts/emall-navigation-check.cjs` passes all eight pages at 1440/390/320 px with scripts enabled and disabled (48 page-state checks). It verifies unique main headings, current location, native keyboard disclosure/navigation, every menu destination's HTTP status, no document overflow and no page exceptions. Inspected desktop/mobile brand-page screenshots. The screenshots still show cramped table action labels and inherited placeholder logos; table/dialog/action presentation requires further review. No whole-project completion claim is made.

## Reading links and prototype entry clarity — 2026-09-18 (in progress)

- Added `scripts/local-reading-links-check.cjs`: parsed 68 canonical HTML files and 671 anchor links; all local file destinations existed. The report separates placeholders and unmatched static fragments; unmatched fragments are candidates for investigation, not proof of broken JavaScript routes. Remaining candidates include lab hash navigation, carlife routes and legacy prototype menu toggles.
- Fixed five article return links that lacked a native `#project` destination without scripts. Added one stable anchor before each case's content without changing public URLs or enhanced reading behavior.
- Replaced two nonfunctional quality-pricing download links with explicit “待提供” text; no source/template files were invented. Disabled labels no longer inherit the link hover affordance.
- Member login now explicitly identifies itself as a local demonstration. The code action supplies a labeled demo code and live status instead of implying a real SMS; social entries are keyboard-operable buttons labeled as demonstrations. Replaced empty agreement links with a native explanatory disclosure, and added a usable member-home link when scripts are disabled. No formal agreement text or authentication service was invented.
- Corrected undefined gradient tokens on the login branding/action, aligned coral gradients with the existing member palette, stacked the code controls on narrow screens and respected reduced motion. `scripts/reading-entry-check.cjs` passes login feedback, keyboard navigation, native disclosure, visible action background and widths 1440/390/320; it also checks native login navigation and all five article returns. Inspected the resulting 390 px login screenshot.
- Full-project visual/content verification is still in progress; the remaining candidate links and unreviewed prototype states need further evidence.

## Script fallback and shared motion control — 2026-09-18 (in progress)

- Added readable startup content inside the three application root containers. If JavaScript is unavailable or the application bundle fails, visitors can understand Supply/Service/Growth responsibilities and follow real links to the relevant authored case chapter or native prototype directory. Successful framework mounting replaces the fallback automatically. A shared, scoped stylesheet matches the administrative canvas, typography and link treatment.
- All three Vite production builds passed and tracked dist outputs were refreshed. `scripts/fallback-ui-check.cjs` passed 13 main/case/app pages at 1440 and 390 px with JavaScript disabled, including article availability, overflow and fallback-link HTTP checks; additionally blocked the three app bundles and followed fallback links to articles. Normal app mounting passed with no duplicate startup content or page exceptions. Inspected homepage desktop, about mobile and startup desktop screenshots.
- Found a real homepage motion mismatch: the AI module ignored the homepage pause control and both `home-motion.js` and `home-ai-motion.js` targeted some of the same content. Assigned AI entrances solely to its own script, made that script follow the shared motion event and stored preference, and suppressed AI hover displacement while paused. Added cancellation when focus enters animated content or the document becomes hidden; feature detection preserves content without Web Animations support.
- Versioned homepage asset references. `scripts/home-motion-check.cjs` passes at 1440 and 390 px: paused first visit, paused hover transforms, resumed entrances without duplicate animation calls, live reduced-motion cancellation and priority over keyboard activation, and pause persistence on reload. `git diff --check` passes.
- Remaining full-goal evidence: systematic visual review of the still-unreviewed sections/states and content relationships, prototype controls/dialogs and cross-page links beyond the already verified workflows. The current goal remains incomplete; successful loading and overflow checks are only part of UI consistency verification.

## Dictionary interaction verification — 2026-09-18 (in progress)

- Resumed the unbuilt dictionary source from the interrupted previous pass. The prior build request was rejected because the approval service reported a usage limit; no alternate execution bypass was used. The current build request succeeded.
- Dictionary selection now filters entries by type. The existing order-status examples are deduplicated and placed under their matching type; other types show an explicit empty state instead of unrelated order data. Names, type identifiers and item values remain visibly distinct.
- Implemented page-local add/edit/delete feedback, required-field and duplicate-code/value validation, immutable type identifiers during editing, protection against deleting populated types and selection recovery after deleting an empty type. The page clearly states that these are transient demonstration changes, reset on reload.
- A browser test exposed deletion popovers outside the viewport after horizontally scrolling a table. Replaced them with centered, keyboard-accessible confirmation dialogs. Source is in `DictionaryWorkbench.jsx`, re-exported through the existing route module so the public route stays unchanged.
- Omni production build passed and its tracked dist was regenerated. `scripts/dictionary-ui-check.cjs` passes at 1440/390 px: type selection, matching data and empty states, adding types/items, editing items, duplicate-value rejection, cancellation and confirmation of deletion, selection recovery, no document overflow and no page script exceptions. Screenshot generated for both widths. `git diff --check` passes.
- The full project audit remains active. These results cover the dictionary workflow, not all prototype forms, actions or all-site visual/content verification.
- Screenshot follow-up: rapid operations stacked notifications over mobile content. Limited messages to one visible notice, rebuilt, and reran both viewport checks including reload/reset assertions. Inspected the clean mobile default state after reload; tables retain internal horizontal scrolling.

## Case navigation and prototype layout audit — 2026-09-17 (in progress)

- Revalidated the existing local changes; continued from the previous pass without resetting them.
- Added `scripts/case-reading-check.cjs`: exercised all 54 material cards across five cases at 1440 and 390 px, closing each dialog and checking focus restoration, then checked chapter entry, text disclosure, view switching and material deep links. Found and fixed the shared reader leaving the canvas hidden when a material fragment was entered from article mode. Versioned the shared script reference on all five case pages. All ten case/viewport combinations pass.
- Added `scripts/prototype-ui-audit.cjs`, discovering 100 canonical static/app-route entries from the filesystem and the native rights-management directory. The initial desktop/mobile inventory found four desktop overflow routes, one mobile package form overflow and two missing Vite icons. Entry-page checks do not prove every action or modal works.
- Fixed application/table containment in shared rights-management styles; changed the dictionary master/detail layout to responsive columns; made package effective dates stack on mobile; replaced the two broken icons with the portfolio favicon. Preserved the existing flat administrative style as distinct from the portfolio's folder/paper presentation.
- All three Vite builds passed and tracked dist files were regenerated. Existing pnpm workspace files had a non-boolean placeholder for esbuild approval; replaced it with `esbuild: true`, limited to that required build dependency. Builds still report large chunks (and the Vue app's Vite CJS deprecation); these are not UI validation failures.
- Post-build repeat: 100 entries × 1440/390 px = 200 observations, with framework page content awaited. Zero document overflow, page script exceptions, local HTTP errors or navigation failures. Also inspected the resulting package form mobile screenshot. This proves entry layout/load coverage, not hidden dialog or action completeness.
- Screenshots reviewed: rights article desktop, physical-mall article mobile, dictionary desktop. Further content issues remain in prototype demonstration states (for example dictionary selection/data correspondence), and full visual/action/keyboard/no-JavaScript validation is still outstanding. Do not mark the whole-project objective complete from route/overflow checks alone.

## Whole-project UI audit — 2026-09-17 (in progress)

- Goal: review the entire project for consistent visual design, appropriate motion, coherent content and presentation matched to the content. Completion remains unproven; this entry records the first implementation pass.
- Confirmed current `main` was up to date and clean before starting. Inventoried 27 top-level, case/demo and lab HTML entry pages in Edge at 1440, 390 and 320 px. The initial 81 observations found mobile overflow in the data dashboard and three early lab experiments; no page script exceptions were observed. This inventory does not cover all prototype routes or interactive states.
- Matched the contact page and lab directory to the existing folder/paper vocabulary. Added explicit email affordance, corrected contact heading hierarchy and added cancellable one-time entry motion. Shared mobile navigation now restores focus when breakpoint changes hide the focused navigation or menu button.
- Replaced the early experiments' blocking desktop-only mobile overlay with sequential narrow-screen layouts. The canvas retains desktop panning while allowing native mobile scrolling. Desktop experimental visual directions remain available for comparison. Marked historical numeric placeholders as unverified rather than project results.
- Fixed the dashboard's narrow-screen grid sizing and independently scrollable comparisons, added a real h1, keyboard focus styling and reduced-motion CSS, and labeled the displayed data/AI output as a demonstration.
- Verification: reran the 81-observation inventory; the remaining 320 px supplier-table overflow was then fixed and checked directly. `scripts/ui-interactions-check.cjs` passes mobile menu/Escape, desktop-to-mobile focus restoration, live reduced motion, all four formerly overflowing pages at 390/320 px, and no-JavaScript contact/lab/canvas reading. Inspected resulting contact, editorial and canvas mobile screenshots. Dashboard charts debounce resizing, so verification waits for the resulting layout. `git diff --check` passes.
- Reusable checks: `scripts/ui-audit.cjs` and `scripts/ui-interactions-check.cjs`; set `PLAYWRIGHT_PATH` to an installed Playwright package and optionally `UI_AUDIT_DIR` for screenshots/report, with the preview server on port 8080.
- Outstanding: visually review remaining main/case pages across desktop/tablet/mobile, verify every case's folder/detail/article/text navigation, audit semantic content and source boundaries, inspect all canonical HTML and three Vite prototype route families, verify links, dialogs, keyboard interaction, motion and reduced-motion across those states. Review non-JavaScript prototype fallbacks and experimental relationship readability. Do not declare the full goal complete based on entry-page overflow checks.

## 2026-09-15 — Tablet Hero heading row

- At 720–1000px, placed the central introductory heading and author signature in one aligned row, followed by the full-width topic grid. Phones retain the stacked reading order and desktop retains the spatial map.

## 2026-09-15 — Mobile Hero reading order

- Moved the author signature above the six topic cards at widths up to 1000px, following the central introductory statement. Shifted the circular backdrop down with the topic grid; desktop composition and interaction order remain unchanged.

## 2026-09-15 — Varied card composition and inset signature

- Reworked the desktop map into an asymmetric ring: larger modeling and decisions cards above, a smaller collaboration card on the right, and open questions drawn inward below. Card widths scale with the viewport; the existing mobile grid is preserved.
- Inset the author signature 4% from the right and lifted it 35px. Added staggered signature entrance after the cards begin opening, plus a fine rule that extends and a small name movement on hover/keyboard focus. Existing animation cancellation, pause and reduced-motion controls apply.
- Reviewed the desktop composition and checked open material geometry at 1001, 1287, 1680 and 390px: no card/signature/panel overlap or horizontal overflow. Verified paused name translation and zero rule transition, clean console, script syntax and whitespace. Changes remain local.

## 2026-09-15 — Balance the Hero's right side

- Moved the collaboration card into the middle-right gap above the signature, moved open questions to the lower centre and slightly lowered the experience card. Preserved the background, signature and mobile grid; relationship paths follow the existing geometry observer.
- Reviewed the updated composition and checked 1001, 1287, 1680 and 390px layouts with a material disclosure open: no card/panel/signature overlap or document overflow. Changes remain local.

## 2026-09-15 — Lower-right signature and homepage continuity

- Restored the circular Hero backdrop as requested and placed the smaller name at the lower right. The relationship map now connects to the central introductory statement; material disclosures replace that statement while the author signature stays visible. On smaller screens, the signature follows the topic/material area in normal flow.
- Extended the approved UI work below the Hero: layered featured-project previews, two-column project cards with decorative diagrams, a timeline board, four pastel method cards, staggered AI notes and a soft contact panel. Moved the existing background introduction into the timeline section; retained project links and existing claims.
- Added progressive, one-time viewport entrances with cancellation on focus, hidden tabs and reduced motion. The existing pause control now controls the whole homepage. Static content stays visible without animation support or JavaScript. No dependencies or deployment changes.
- Checked 320, 390, 768, 1001, 1054 and 1440px widths: no document/card overflow or topic overlap with the signature/material panel. Reviewed desktop and mobile screenshots and verified the shared motion switch. Existing unrelated About-page changes remain intact; this is a local trial.
- Rechecked all six topic disclosures (two material links each) and Escape, homepage local references/fragment targets and unique IDs, both scripts' syntax and Git whitespace. Browser console remained clear. System reduced-motion handling was reviewed in CSS/JavaScript; manual motion-off/on was verified in the browser.

## 2026-09-15 — Hero composition after reducing the name

- Rebalanced the composition around the smaller, left-aligned identity. Removed the large circular backdrop, tightened identity spacing and fitted its width to its content so SVG endpoints follow the actual text group. Identity, reading caption and material panel now share a left edge.
- Reduced the desktop minimum Hero height from 800px to 760px, softened card rotations and lowered the default opacity of cross-topic paths. Adjusted the upper modeling card on wide screens to keep it clear of the selected identity; retained the existing small name size and interactions.
- Browser-verified 320px, 390px, 1001px, 1440px and 1680px: no document overflow or topic overlap with identity/material panel, matching left edges, working disclosure/Escape and no console errors/warnings. Reviewed mobile and desktop screenshots; JavaScript syntax and whitespace checks passed. Local trial only.

## 2026-09-15 — Hero identity typography follow-up

- Applied the browser annotation: left-aligned the identity, role label and introduction link; reduced the name to 48–62px on desktop (50px at the annotated width) and 44–52px on smaller screens. Removed the separate selected-state font size so opening materials does not enlarge the name.
- Checked the rendered desktop identity and material panel; confirmed computed left alignment, 50px desktop / 44px phone title sizes and no document overflow at 390px. This is a CSS-only adjustment to the existing Hero trial.

## 2026-09-15 — Homepage relationship Hero trial

- Added a finite, approximately 1.5-second opening sequence, shallow pointer depth and one-shot signals along selected reading paths. Chinese topic names lead the cards; English labels remain secondary. Kept the pastel palette and static site architecture.
- Topic hover/focus highlights an editorial reading association and shows its question. Native disclosure buttons progressively replace fallback links; activation opens existing project materials, retains the identity above the panel and supports Close/Escape with focus restoration. These associations are proposed reading routes, not claims of measured business causality.
- Added a persistent motion pause control, live reduced-motion preference handling and suspension outside the viewport / in hidden tabs. The animation loop stops when motion settles. At 1000px and below, topics use two columns and the panel stays in document flow.
- Browser-checked 320px, 390px, 768px, 1000px, 1001px, 1024px and 1440px layouts. Verified all six disclosures and two material links each, Enter/Space/Escape, focus restoration, pause/resume persistence and clean homepage console. Fixed tablet and 1001px panel collisions. A sandboxed iframe confirmed native links, visible content/navigation and hidden motion controls without scripts; reviewed reduced-motion CSS and the live preference/cancellation code in source.
- Checked 57 homepage/script link references for local targets, unique IDs, JavaScript syntax and Git whitespace. Confirmed that all homepage content from the project collections onward is unchanged. Existing unrelated About-page and plan edits were preserved. No dependencies, commit, push or deployment.
- Implementation notes: `docs/plans/2026-09-15-home-hero-motion.md`.

## 2026-09-14 — About page annotation follow-up

- Replaced the working-method tiles with four native disclosure folders, using the project collection's tab silhouettes and layered paper. Methods are initially open and can be collapsed/reopened by mouse or keyboard without JavaScript.
- Reorganized core capabilities into three numbered rows with their associated lists. Differentiated AI content as a tool inventory, a tabbed practice sheet and a taped note, retaining the shared pastel palette and existing content.
- Reviewed the three revised areas in desktop and mobile previews. Verified folder click/Enter behavior, 390 px and 320 px document overflow, and a clean browser console. Existing shared no-script and reduced-motion behavior is retained; no new JavaScript, dependencies, commit or deployment.

## 2026-09-14 — About page visual refinement

- Added an About-specific stylesheet while retaining the shared portfolio navigation, palette and typography. Rebuilt the opening around a personal statement and a four-stage path drawn from the existing education and employment entries.
- Kept the original biography, experience and results text; separated supporting introduction paragraphs, strengthened the method section and experience timeline, and refined capability and education cards. Existing figures were retained, not newly verified.
- Linked five project names to their case pages, expanded the native chapter navigation, and added project/lab links at the end. No new JavaScript or dependencies.
- Browser-reviewed desktop and mobile layouts, including 390 px and 320 px overflow checks, native chapter links and keyboard Enter navigation; console showed no warnings/errors. Verified all local links, fragment destinations, unique IDs and Git whitespace. No-script and reduced-motion behavior use the existing static HTML and shared CSS. No commit or deployment performed.

## 2026-09-14 — Lab styling and project reading modes

- Unified `/lab/index.html` with the portfolio's shared navigation, font, gray-blue canvas, pastel cards, footer, keyboard focus and reduced-motion rules. Kept all ten experiment destinations intact.
- Replaced the outer bottom disclosure on five project pages with a text-directory section. A shared progressive script places the directory beside the canvas in reading order and provides “卡片浏览 / 文字目录” controls above both views. Individual articles retain native expand/collapse behavior; the complete text remains available without JavaScript.
- Removed obsolete outer-disclosure scripts and preserved `#materials`, legacy rights-case anchors and existing article dialogs. All 54 article bodies were compared with HEAD and remain unchanged; local links in the six edited pages resolve and section/disclosure tags balance.
- Browser-verified all five projects' directory switching, article expansion/collapse and return to cards, with no console warnings/errors. Checked keyboard Enter-to-collapse on the rights case, desktop and mobile visuals, and no horizontal overflow at 320 px for the lab and text directory. No-JavaScript and reduced-motion behavior reviewed in source. JavaScript syntax and Git whitespace checks passed. No commit, push or deployment performed.

## 2026-09-14 — Branch workflow update

- Removed the requirement to develop on `redesign/v2`. Work may proceed on the current branch, including local changes on `main`, unless the user requests another branch.
- Updated `AGENTS.md`, `README.md`, and the active plan below. Earlier dated progress entries retain their historical branch references and do not define the current workflow.
- GitHub Pages settings and deployment configuration still require explicit approval to change.

## 2026-09-11 — 主题岛屿草图

- 用户否定文件夹标签式呈现后，新增 `lab/topic-islands.html` 及配套 CSS/JS，保留上一版。更新 lab 入口与 README。
- 三组主题错开排列，通过轻背景、主卡与次卡呈现材料集合；跨主题虚线和解释性入口提供阅读线索。主题关系聚焦只改高亮，不移动内容。
- 复用原卡片与文章滚动恢复；修正关联阅读出发主题取值，使其来自实际点击卡片而不是当前聚焦主题。
- 已成功拉取 redesign/v2；仅新增实验页和文档，未提交、未发布。
- 浏览器验证主题聚焦、多步关联阅读、返回上一篇及 Escape；页面 scrollY 410px、原卡片视口顶部 108.984375px 均准确恢复，聚焦状态保留。JS 语法检查通过；390px 与 320px 无横向溢出，390px 排版截图检查通过，控制台无错误或警告。兼容路径生成器已运行并撤回无关变化。

## 2026-09-11 — 主题文件夹与跨主题阅读草图

- 在 redesign/v2 新增独立实验页 `lab/folder-relations.html`，配套同目录 CSS/JS；不改正式项目页。
- 设计约束：主题入口保持原位，材料通过解释性问题跨主题关联；阅读层不切换背景主题，关闭时恢复原卡片焦点与页面滚动位置，返回上一篇时恢复文章内部滚动位置。
- 使用六份已有案例材料的摘要演示；关联解释为待确认的组织提案，不代表已经验证的因果或成果。
- 原生链接及展开正文支持无 JavaScript 阅读；原生 dialog 支持 Escape 和焦点约束，减少动态效果遵循系统设置。
- 当前分支与 redesign/v2 的远端拉取均在重试后因 GitHub 网络连接失败，基于本地版本制作；未提交、未发布。
- 已执行兼容跳转生成器；其产生的无关历史路径变化已撤回，lab 页面无需额外兼容路径。
- 本地浏览器验证桌面、390px、320px 无横向溢出；主题切换、跨主题打开、返回上一篇、Escape 和焦点恢复通过。实测页面滚动 593px 恢复至 593px，文章内部滚动 34px 恢复至 34px。控制台无错误或警告，JS 语法检查通过；无 JS 与 reduced-motion 通过源码检查。

## Objective

Evolve the current portfolio into a clearer, more credible product-management case archive while keeping the existing production site available throughout the work.

The redesign should reuse the strongest editorial qualities of the Chinese serif demo as visual reference, but the GitHub repository remains the only source of truth for production code and content.

## Current baseline

- The production entry is a static HTML/CSS/JavaScript site at the repository root.
- There is no required root compilation step and no GitHub Actions workflow in the repository.
- The main navigation pages and the representative rights-management case run from a simple local HTTP server.
- The repository also contains React, React + TypeScript, and Vue prototype applications.
- Source code exists for the three Vite prototypes, and their compiled `dist/` files are tracked.
- Several older supporting prototypes contain missing internal links or starter asset references. These are legacy risks, not blockers for the main portfolio shell.
- `README.md` previously contained no usable setup guidance.

## Branch protection strategy

```text
main          current production site
archive/v1    frozen snapshot before redesign
```

Use the current branch unless the user requests another branch; a dedicated redesign branch is not required. Verify content and visuals before release. Do not change the GitHub Pages publishing source without explicit approval.

## Phase 1: content and evidence audit

- Inventory every public case, prototype, metric, date, and ownership claim.
- Classify each item as verified, needs confirmation, private, or removable.
- Select one representative case with enough evidence for a complete narrative.
- Preserve useful material from the old computer later through a separate backup branch; do not merge its structure wholesale.

Deliverable: a confirmed content matrix and a short list of pages for the first release.

## Phase 2: redesign the core experience

- Refine the homepage hierarchy and positioning statement.
- Build a focused selected-work section.
- Rework one representative project detail page around problem, constraints, product decisions, contribution, and results.
- Maintain accessible navigation, keyboard use, reduced motion, and no-JavaScript readability.
- Validate desktop and mobile layouts before expanding scope.

Deliverable: homepage, project index, and one complete case on the working branch.

## Phase 3: migrate remaining material

- Apply the approved system to About, Experience, Contact, and remaining cases.
- Repair or retire broken legacy prototype links.
- Rebuild tracked prototype output only when its source changes.
- Add redirects if any public URL must move.

Deliverable: a coherent portfolio with no knowingly broken public navigation.

## Phase 4: release

- Crawl internal links and verify all published destinations.
- Test representative desktop, tablet, and mobile widths.
- Check keyboard navigation, focus, reduced motion, console errors, metadata, and social sharing fields.
- Review the final diff against `archive/v1`.
- Release verified changes from `main`, merging the working branch first if a separate branch was used; verify GitHub Pages and tag the release.

## Known risks and decisions still needed

- Confirm whether GitHub Pages is configured directly from `main` in repository settings before release; the repository contents strongly indicate direct static publishing, but settings are not stored in Git.
- Decide whether the three large Vite prototypes remain public portfolio evidence or should be replaced by lighter curated demonstrations.
- Confirm unsupported metrics and role descriptions before retaining them in public copy.
- Reconcile any unique assets or uncommitted work from the old computer through a dedicated backup branch.

## Definition of done for the first redesign slice

- The homepage communicates role, specialty, and representative work without relying on decorative claims.
- One case study clearly separates business context, product decisions, personal contribution, and verified outcome.
- All links in the slice resolve locally.
- The slice works at desktop and mobile widths and remains readable without JavaScript.
- Changes pass content and visual review before release; no particular development branch is required.

## Progress update — 2026-08-22

- Translated the Chinese serif demo into a reusable dark editorial system: near-black canvas, four-column guide grid, warm-white serif typography, mono metadata, and a single orange-red accent.
- Rebuilt the homepage opening frame and extended the same visual language through evidence, featured work, project archive, profile, contact, and footer sections.
- Applied the system to About, Experience, Projects, Contact, all four standard case pages, and the rights-management interactive atlas without changing their public URLs.
- Unified the navigation order and Chinese labels across all ten portfolio pages.
- Verified the ten redesigned pages and shared assets over the local HTTP preview; all returned HTTP 200 and all referenced local files resolved.
- Kept the redesign isolated to `redesign/v2`; no publishing configuration or `main` branch changes were made.

## Repository structure update — 2026-08-22

- Moved shared CSS and JavaScript into `assets/styles/` and `assets/scripts/`, with rights-management assets nested under `cases/`.
- Kept top-level navigation pages and `projects/*.html` case-study URLs unchanged.
- Consolidated all supporting prototypes under `projects/prototypes/`, grouped by the case they support.
- Added generated compatibility pages for the former `projects/omni`, `projects/depot`, `projects/cel`, `projects/emall`, `shoppingMall`, and `teld` public paths.
- Moved the multi-server Windows launcher into `scripts/` and updated it for the canonical prototype paths.
- Added `projects/README.md` as the page-to-prototype map and `npm run generate:redirects` for maintaining legacy URLs.

## Rights-management prototype unification — 2026-08-22

- Audited the three supporting applications and documented 59 meaningful routes in `docs/RIGHTS_MANAGEMENT_PROTOTYPES.md`.
- Added `/projects/prototypes/rights-management/index.html` as the human-readable prototype directory and linked it from the case evidence dialog.
- Kept the existing React, React + TypeScript, and Vue architectures while introducing a shared visual foundation in `projects/prototypes/rights-management/shared/`.
- Standardized the application shell, navigation language, colors, spacing, card, table, form, focus, responsive, and reduced-motion behavior across all three systems.
- Exposed previously unreachable prototype work: the Omni write-off pages and the CEL member, app-config, user, role, and log pages.
- Preserved the canonical entry URLs and generated legacy redirects; no publishing configuration was changed.

Follow-up navigation review removed the Omni write-off menu and the CEL member and role menu entries while retaining their direct prototype routes for reference.

## Static admin prototype unification — 2026-08-23

- Added `projects/prototypes/shared/admin-ui.css` as a common visual foundation for the travel-equity, multi-tenant mall, and physical-mall management prototypes.
- Applied the shared shell, navigation, cards, forms, tables, buttons, focus states, responsive behavior, and reduced-motion behavior to 23 existing HTML pages without introducing a framework.
- Repaired the physical-mall case-study buttons to target the canonical prototype paths rather than legacy redirect pages.
- Repaired travel-equity detail/edit destinations, multi-tenant admin exit destinations, physical-mall staff navigation, and product association detail links.
- Verified 23 pages, ten representative button/menu navigation flows, desktop layouts, 390 px layouts, and browser consoles through the local HTTP preview.

## Homepage editorial motion refinement — 2026-08-23

- Shifted the homepage body to a warm paper-led editorial system with navy-black type and one red signal color while retaining a dark typographic opening and dark featured-case chapter.
- Retained the serif-led typography requested for the portfolio while reducing oversized homepage, interior-page, case-study, experience, contact, and results headings.
- Restored the opening frame as a full-width, dark display-type composition at a restrained maximum size and moved the role-rule-relationship system diagram into the following working-statement module.
- Added `assets/styles/motion.css` and `assets/scripts/motion.js` as a progressive motion layer using pinned Lenis and GSAP CDN builds on the homepage only.
- Added a shared animation-frame loop for smooth desktop scrolling, restrained hero parallax, section heading reveals, and a scroll-linked featured architecture sequence.
- Kept native touch scrolling on mobile, preserved static content when animation libraries are unavailable, and disabled non-essential motion for `prefers-reduced-motion`.
- Verified the homepage at desktop and 390 px widths, confirmed mobile menu focus and Escape behavior, checked the representative rights-management case, and confirmed HTTP 200 responses for all ten redesigned portfolio pages and the new motion assets.

## Project reading experiment — 2026-09-12

- Added `/lab/project-reading.html` and an entry on `/lab/`, using the existing rights-management case as the content source. Existing project pages and prototype builds are unchanged.
- Tested a chapter-based layout with continuous text, a sticky table of contents, supply comparison, object relationships, and source notes. Mobile moves the contents to a horizontal sticky bar and notes below each section.
- Preserved confirmed practice versus analysis and pending evidence; no new metrics or ownership claims. This is a selected reading path, not a replacement for the complete 12-material collection.
- HTML contains all text, native anchor navigation and native disclosure controls. JavaScript only tracks the current chapter. Reduced-motion CSS disables smooth scrolling.
- Verified desktop at 1440 px, mobile at 390 px, and overflow at 320 px; checked chapter navigation, Enter-to-expand disclosure and visible keyboard focus. Browser console showed no warnings or errors. All local links, assets and fragments on the experiment and lab index passed path and HTTP checks; JavaScript syntax and git whitespace checks passed. No-JavaScript and reduced-motion fallbacks were reviewed in source, not browser-emulated.
- Continue by reviewing this reading direction before applying it to public case pages. Work is on `redesign/v2`, with no publish or deployment changes.

## Folder focus refinement — 2026-09-16

- Supply detail pilot: replaced the repeated cover preview with a concrete scenario, qualitative supplier comparison, manual selection steps, evidence boundaries and contextual prototype/model links. Shared this content with enhanced text/article reading while retaining the native fallback and legacy supply anchor.
- Added an article-reading mode to the five folder-based project pages through the shared materials switch. It reuses existing source sections with continuous chapters and a linked contents list, accessible through `#article`. This is an initial continuous presentation of existing material, not a fully rewritten project narrative. All five mode switches and direct article links passed in Edge; supply detail desktop/mobile screenshots were inspected. Versioned changed assets to avoid the previously observed stale browser scripts.
- Revised interaction per user clarification: opening now docks the folder cover 32 px from the canvas left edge, preserving vertical context and animating the transition for 380 ms. Closing restores the pre-open title position. Mobile retains vertical anchoring; reduced-motion skips the pan animation. Bumped the script version and verified in the user's actual tab: the middle supply folder moved from title x=580.94 to cover x=31.94, with material cards visible on its right. Updated regression expectations from fixed horizontal coordinates to docking and return behavior.
- In-app verification found the user's existing tab still executing the old unversioned script even after a reload: the folder grid never received the new anchor transform, and the title jumped 460 px horizontally. Added an explicit version query to the case script in `projects/rights-management.html`, reloaded the same user tab, and verified the new transform appeared. Repeated opening and closing of the supply folder then preserved the title at x=580.9375, y=400. An initial 13 px outer-page scroll adjustment was also observed; the prior headless-only zero-drift claim did not cover this live browser state.
- Anchor correction after user retest: scroll compensation alone was clamped at canvas edges, allowing large horizontal jumps. Repacking now reserves temporary canvas space and translates the folder layer when needed before scrolling, preserving the title on both axes. Real pointer-click checks at 1440/1024/768/390 px showed zero-pixel drift across repeated open/close cycles. Added `lab/tests/rights-folder-anchor-check.cjs` for keyboard regression coverage. Branch synchronization was attempted but GitHub reset the network connection; work remains local.
- Existing project interaction fix: folder open/close now measures the activated title before repacking and compensates canvas scrolling immediately afterward (document scrolling on mobile). At canvas boundaries, the title stays visible when exact coordinate preservation is constrained. Existing folder appearance and card animations are retained. Checked open/close across all three folders at 1440/1024/390 px; ordinary vertical anchor drift is zero, with bounded movement when scroll limits are reached.
- Follow-up correction: restored the dossier silhouette after user feedback that the merged version resembled an accordion. Open folders now retain a left cover and protruding tab, with a layered main sheet, supporting notes and a margin question. Mobile places the cover above the paper bed. Verified 1440/768/390/320 px, material focus and folder navigation; inspected desktop/mobile screenshots.
- User approved combining the dossier structure with a clearer reading order. Added `/lab/folder-focus.html` using shared collection typography and colors, native folder/material disclosures, a dominant central statement, supporting evidence and practice, and a lower cost question.
- On folder opening, the statement appears before supporting materials and the question. Material disclosures highlight relevant neighbors without repositioning them. Reduced-motion users receive no animation; native disclosures and source links remain usable without JavaScript.
- The earlier visual comparisons remain available. Public project files are unchanged. Verified desktop/mobile overflow, folder toggling, material focus, cross-folder navigation and JavaScript syntax locally.

## Static visual comparison — 2026-09-16

- Following user feedback on the argument-folder experiment, added `lab/visual-directions.html` with two approved static directions using the same existing project material: an open dossier and a lightweight typographic idea graph.
- Added a lab entry and scoped CSS/JS. Only the direction switch and normal links are interactive; folder expansion remains a future design decision. No public project page changes.
- Verified both directions in headless Edge at 1440, 768, 390 and 320 px with no horizontal overflow; inspected desktop and mobile screenshots. Direction switching, browser Back and no-JavaScript visibility passed, with no page script errors.
- These are local visual drafts for comparison, with no commit or deployment.

## Folder argument graph experiment — 2026-09-15

- User requested a separate `/lab` validation after reviewing History of Philosophy. Added `lab/argument-folders.html`, scoped CSS/JS, and a lab index entry. Public case pages and prototype builds are unchanged.
- Three topic folders contain nine concise nodes drawn from existing rights-management material. The default supply group shows five nodes plus a cross-folder portal. Labeled edges describe explanatory relationships and costs; they do not claim system execution order or undocumented historical decision reasons.
- Selecting a node highlights its immediate neighborhood without moving cards; further connections expand that neighborhood. Detail dialogs show static source excerpts. Cross-folder portals, explicit return, browser history, and URL fragments support continuing and recovering the reading position.
- Mobile stacks cards and includes textual relationship captions. Static folders and source links remain usable without JavaScript. Reduced motion disables animations/transitions; focus is restored on dialog dismissal.
- Verified using headless Edge: selection and clearing, expanded neighborhoods, cross-folder return, browser Back, deep links, Escape and focus return, widths 1440/1024/768/390/320, no horizontal or graph-node vertical overflow, reduced motion, no-JavaScript source access, and relevant HTTP links. No page script errors. Inspected desktop, focused, and mobile screenshots; adjusted labels and removed node fade-in to keep text stable.
- This remains a reading experiment for user review. The connection labels are editorial interpretations grounded in existing materials, not new claims of project results. No publish or commit.
## Project article rewrite — 2026-09-16

- Added persistent full-article links and authored five continuous narratives in the featured project pages, replacing runtime concatenation of card content. Kept folder browsing, native disclosures, chapter fragments and public URLs.
- Read relevant product requirements and operating manuals in the user-provided source directory without editing it. Source selection and version boundaries are recorded in `docs/PROJECT_ARTICLE_SOURCES.md`.
- Calibrated redemption-only physical-mall phase, subscription versus payment versus delivery records, changing review workflows, manual payout export, and charging-flow version differences. No new performance metrics or ownership claims.
- Articles include native linked contents, source notes and a return to folder browsing. Shared assets are versioned to avoid stale browser code.
- Verified all five pages at 1440 px and 390 px with reduced motion: keyboard entry, five chapters, contents navigation, return to cards, text/article switching, legacy chapter anchors, duplicate IDs and horizontal overflow. No page errors during those checks. Verified native articles without JavaScript and HTTP availability of their evidence links. Inspected desktop/mobile screenshots, corrected inherited global header/navigation styles, and refreshed the existing in-app tab to confirm the new article title and contents.
## Contextual prototype links — 2026-09-17

- Added prototype links beside the corresponding chapters in all five authored articles. Rights-platform links open exact hash routes for supplier products, specifications, inventory, equity configuration, orders and SMS templates; other cases link to the matching configuration, fulfilment, billing and operations pages.
- Links open in new tabs to preserve the article reading position. Zhishu keeps the existing external management prototype entry and labels the pricing prototype as a separate exploration; no unsupported deep routes were invented.
- Branch pull was attempted but the remote connection reset; continued with the current local working tree without changing unrelated work.
## Folder reading position across projects — 2026-09-17

- Applied the existing rights-project folder anchor correction to charging, membership, physical mall and Zhishu pages. Opening docks the cover 32 px from the canvas left edge while preserving vertical reading position; closing restores the previous title position. Mobile preserves the reading position vertically, and reduced-motion skips the pan animation.
- Reset temporary canvas dimensions before each layout and versioned all four case scripts to prevent stale cached behavior.
- Expanded the existing folder regression check to all five cases at 1440, 1024, 768 and 390 px, covering repeated opening/closing and keyboard focus. All combinations passed without page errors. Pointer checks also passed with reduced motion on all four changed cases. In the user's current charging tab, opening the middle folder gave a measured 32 px left inset with its cards visible.
## Homepage contact correction — 2026-09-17

- Removed the misleading “其他联系方式” link from the homepage contact section: the contact page only lists the same email address. Kept the direct email action and the existing navigation to the contact page.
## Question-led project index — 2026-09-17

- Replaced the three rights-only question cards on `projects.html` with four cross-project reading routes: system boundaries, status and user actions, operational collaboration, and human judgment.
- Retained the site's soft folder palette and typography. A question index opens an editorial reading panel containing a concrete relationship/sequence/comparison, one suggested starting chapter, two comparative cases, and a follow-up question. All five featured projects are represented; links target authored article chapters.
- Added scoped CSS and progressive tab enhancement. Without JavaScript all four routes and their links remain readable. Tabs support arrows, Home/End and Space; URL fragments restore the selected question. Switching from a scrolled panel returns its opening to view. Reduced-motion skips the transition. Existing project browsing and the homepage remain unchanged.
- Verified 1133/768/390 px layouts, all four tabs, keyboard selection, reload state, parent-view switching, no horizontal overflow and no page errors. Checked no-JavaScript content and every target chapter. Inspected desktop/mobile screenshots.
## Concrete examples in question routes — 2026-09-17

- Expanded each of the four question routes into three project examples (12 total). Each names the business situation, documented handling and design focus, followed by a cross-project comparison and a chapter link.
- Examples cover supplier association, channel-specific sales suspension, shipping/pickup, unknown charging results, subscription/payment/delivery records, claiming rules, review-list context, onboarding dependencies, store verification, commercial selection, quality-pricing exploration, and cancellation/refund distinctions.
- Source-type labels distinguish manual requirements, current proposals, confirmed practice and later exploration. Scenario walkthroughs do not claim measured incidents or outcomes. Original source files remain untouched.
- Verified all four routes at 1133 and 390 px, 12 examples, chapter destinations, horizontal overflow and page errors; inspected the desktop example layout.
## Equal-weight project examples — 2026-09-17

- Removed the featured-first example treatment. All three examples in each question now use the same full-width card, border, background, title size and internal structure. Desktop places situation and handling side by side within every card; narrow screens stack those fields uniformly. Text and chapter links are preserved.
## Shared collection design and motion — 2026-09-17

- Unified question browsing with project browsing through protruding folder tabs, the same mint/blue/lime/lilac cover palette, white paper inserts, rounded corners, light shadows and pill-shaped reading links. All examples retain equal visual weight and identical structure.
- Added staggered title/diagram entry, viewport-triggered example reveals, folder hover lift and link-arrow feedback. Animation is cancellable during rapid switching and disabled under reduced-motion; content remains visible without animation or JavaScript. Reading layout does not depend on animation completion.
- Corrected hash restoration order so external question-fragment navigation retains the intended tab. Checked entry animation, rapid switching, keyboard, direct links, project-view switching, mobile overflow, equal example styles and zero animations under reduced-motion. Inspected desktop, example and mobile screenshots.
## Contextual reading button colors — 2026-09-17

- Updated all 12 question-example reading actions to use the surrounding folder palette, including background, text, border, hover and keyboard focus. Blue, olive and lilac topics no longer inherit the mint action color. Applied a consistent 12 px corner radius and 42 px minimum target height while preserving links and reduced-motion behavior.
## Underlined reading links — 2026-09-17

- Replaced filled reading actions with underlined text links across question examples and case-study prototype/reading links. Removed backgrounds and enclosing borders, retained theme-aware text and visible keyboard focus, and spaced adjacent article links for wrapping on mobile. Verified all five article pages and question-link hover styles.
## About-page motion — 2026-09-17

- Added staggered first-view text and timeline entry, one-time viewport reveals for existing sections/cards, method-paper opening motion and restrained hover feedback on interactive folders and links. Content, layout and links are unchanged.
- Content stays visible without JavaScript. Live reduced-motion changes cancel running animations and disconnect reveals; subsequent folder toggles remain immediate. No continuous animation or scroll interception.
- Verified entrance/scroll motion, keyboard disclosure, live reduced-motion cancellation, mobile overflow, no-JavaScript readability and absence of page errors.
## Featured project hover — 2026-09-17

- Added whole-folder hover lift and shadow feedback to the featured project on the project index, with a slight coordinated spread of its two preview sheets. Individual sheet hover retains its stronger lift. Effects are scoped to fine-pointer hover devices; reduced-motion removes transforms and transitions. Existing links and hit areas are preserved.
## Question-folder selected colors — 2026-09-17

- Matched each question folder's selected inset marker, text and keyboard focus to its mint, blue, olive or lilac palette. Hover preserves the selected marker.
## Complete question text palettes — 2026-09-17

- Extended each dossier's theme to instance labels, body copy, field labels, source notes, diagram captions, highlighted conclusions and supporting rules. Replaced residual fixed green text in blue, olive and lilac modules while retaining neutral headings and existing reading-link styling.
## About profile folder styling — 2026-09-17

- Restyled the profile timeline and two introductory notes using shared folder tabs, white paper inserts, light shadows and mint/blue/lilac covers. The two notes remain equal peers; their labels follow their cover colors. Kept content and existing entrance motion unchanged, and retained an underlined timeline link.
- Verified 1241/848/390 px layouts with no horizontal overflow or page errors; inspected timeline and note screenshots. Remote pull was attempted but GitHub connection failed; changes use the existing local checkout.
## About-page card hover coverage — 2026-09-17

- Unified hover lift and shadow across profile, introductory notes, method folders, experience descriptions, capability sheets, AI sheets/callout, education cards and the closing panel. Capability-row hover animates its colored sheet. Limited hover motion to fine pointers and removed displacement/transitions under reduced-motion; informational cards retain their normal cursor.
## Homepage AI practice motion — 2026-09-17

- Added whole-module hover lift/shadow, subtle background-circle movement, individual note hover and link-arrow feedback to the homepage AI practice section. Intro and notes reveal once as they enter view, with a short stagger when visible together.
- Preserved content and normal visibility without JavaScript. Reduced-motion cancels active reveals and suppresses hover displacement; touch devices do not receive hover effects.
## Lab introduction — 2026-09-17

- Expanded the lab's introductory paragraph to explain the exploratory purpose of its interactive drafts and invite visitors to compare versions. Existing structure and links are unchanged.
