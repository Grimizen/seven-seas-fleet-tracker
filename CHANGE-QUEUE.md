# Change queue

## Completed in the cargo-unit batch (16 September 2026)

- GM cargo-unit gun formulas and Sloop capacities of 50/100/150.
- Catalogue for guns, ammunition, supplies and trade goods, with rarity, reference values and treasure ranges.
- Fractional bulk cargo, personal-equipment exclusion, rarity filter and value-per-CU sorting.
- Explicit review of legacy pounds and loaded rounds; metadata preserved through transfer, reload, gun removal and undo.
- Updated GM register: confirmed PDF rules supersede the old poundage placeholder; remaining interpretations keep stable IDs.

## Completed in the load, casualties and sound batch (15 September 2026)

- Direct crew casualties from explicitly chosen assignments, with consistent totals and undo.
- Editable cargo unit weights, gun weight overrides and vessel/template load capacity; unknown and excess load reporting.
- Trimmed sounds for cannon fire, sails, ship damage and casualties, with local volume/mute controls.
- Clear recovered sinking state explicitly after GM confirmation; hull repairs alone do not decide the ruling.
- Class-change logs name the vessel and old/new class.
- Gun assignment, condition, weight and loadout logs use visible slot names.

## Completed in the broadside and ordering batch (17 September 2026)

- Port/starboard batch fire and reload, with eligible-slot previews, atomic ammunition use, stale-state checks, descriptive logs and one-step undo.
- Broadside volley sound assembled at playback from the two supplied cannon clips; local mute/volume and preview retained.
- Officer roles alphabetical; deterministic vessel, template, cargo/category/ammunition and gun-crew ordering, with named-list tie-breakers. Future UI ordering convention documented in README.
- Personal-equipment checkbox aligned with its label in cargo add/edit forms; sound checkbox uses the same layout.

## Completed in the daily provisions batch (29 October 2026)

- Daily ration calculator with exempt crew, extra people, fishing offsets, stock preview, shared deduction, log and undo.
- Add cargo moved above the manifest.
- Back to top control for long pages, with keyboard focus and reduced-motion support.

## Officer provisions correction (29 October 2026)

- Count each filled officer role in daily provisions, with a combined exemption allowance, explicit preview/log totals, and stale officer-count protection. Existing device-local adjustments are preserved; UI warns against including officers twice in Additional people.

## Pending implementation

No minor changes currently queued.

## Completed in the gun-loadout batch (15 September 2026)

- Configure occupied/empty port, starboard, bow and stern slots; install, replace, remove and move cannons.
- All 18 GM gun variants with quick family/poundage labels and individual combat reference values.
- Full saved group-template management: browse, copy, edit, rename and delete.
- Automatic template loading after owner/GM sign-in and live updates that preserve editor input.
- Blue section selection separate from amber damage; stable section order after updates.
- Full cargo transfers remove the empty source row; transfer logs name both ships.
- Ongoing GM assumption register with stable review IDs in GM-ASSUMPTIONS.md.

## Awaiting GM decisions rather than implementation

- See A01–A25 and the open questions in GM-ASSUMPTIONS.md. No guessed rulings are treated as approved.
- Detailed ammunition calibre compatibility and spare-cannon purchasing/storage remain unmodelled (A15–A16).


Officer occupancy (29 October 2026): Crew now has a Filled checkbox per role. Existing names count automatically; unnamed filled roles persist as "Assigned (unnamed)" in the existing officer map. Clearing a checkbox vacates the role. Each filled slot adds one daily ration consumer, dynamically; exemptions remain adjustable.


### Vessel purse and purchases (26 November 2026)

Each vessel has shared funds, starting at zero until entered. 10 cp = 1 sp, 10 sp = 1 gp, 10 gp = 1 pp (https://legacy.aonprd.com/coreRulebook/equipment.html). Change is automatic: the app tracks value, not physical coin piles, and coins add no cargo units pending a GM ruling. Approved players may add/spend funds and purchase goods. Purchases use retail reference times quantity, or an explicit agreed total in gp; unknown/ranged prices require an agreed total. Fractional copper totals require an explicit rounded total agreed at the table. Payment and new inventory row save in one transaction and Undo restores both. Add without payment remains available for loot. Purchases do not install guns or enforce market availability/rarity. No selling or automatic resale valuation yet.

Deployment: publish the updated firestore.rules in Firebase Console before using purse or purchase actions. Existing membership/ownership is unchanged. New rules also reject older clients dropping an existing purse; refresh those clients.


Completed: matching add/purchase cargo increases existing stock; catalogue search filters by name, category and rarity while preserving a current selection. Cargo with different stored metadata remains separate. Existing duplicate rows are not automatically consolidated.
