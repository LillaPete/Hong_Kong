# Hong Kong bird identification tests

[Read the results](results.md) · [Compare models](results.csv) · [Inspect photos and clues](photos.csv) · [Review every profile](profiles.csv) · [Find sensitive settings](settings.csv)

## What to try next

The strongest change to test in the field is to measure size error relative to the nearest end of the species’ length range. The current rule uses the observer’s estimate as the denominator, so an underestimate attracts a larger penalty than the equivalent overestimate. With seven correct clues and a 30% underestimate, the top-five rate rose from 11.1% to 71.2% with the revised size rule alone. The corresponding overestimate result went from 76.0% to 75.8%.

The revised size rule plus the proposed weights performed well when one or two observations were wrong. Giving rare clues more influence put four extra birds in the first five cards in the 50-photo sample, but did slightly worse than the live rule with two simulated errors. A rare colour that was misread can give a misleadingly strong signal. Keep the experimental rules out of production until tested on fresh sightings.

Review the largest misses in photos.csv before changing weights. For example, an observer can see an eyebrow on a bird recorded only with wing bars. Perching and insect eating also describe different aspects of behaviour. A single recorded option can disagree with a valid observation. The mismatch list flags items for inspection, not automatic corrections.

## Reproduce

From a trusted checkout of this repository, run `sh testing/test.sh` with Node 24 and Python 3.11 or newer. No network, images or package installation are needed. The script reads the scoring functions directly from app.js and evaluates them locally with the current data. It stops if the source sections it modifies cannot be found. The variants only change the code in memory. Intermediate JSON files are ignored. The Markdown and CSV summaries are regenerated. The baseline used for this report was commit d46c3f34215e46e9dec4e49e7ded0420ebc2bbfe.

## Methods

Each rule runs the same 19,006 synthetic observations across 442 species. The pseudo-random generator restarts at seed 1741. Results measure recovery of stored profiles under specific assumptions. They are not probabilities of correct identification in the wild.

- Draw six shuffled sets of known fields per species. Use the first three, five or eight. Each eight-clue test also runs with the first one or two fields replaced by plausible alternatives from the available choices. Incorrect colours come from other species’ main colours, excluding any valid colour for that patch. A wrong length changes by 35% within the slider bounds. Exact profile size uses the midpoint. Where multiple colours are recorded, randomly pick one. An alternative can earn partial credit.
- Test all known fields, all except colour, the nine shape controls alone and all eleven patch colours alone. These scenarios use different numbers of observations. A high rate with all eleven colours does not imply colours are easier to observe.
- In the dedicated size trials hold bill ratio, bill shape, tail tip, wing shape and the main colours of the wing, bill and legs correct. Shift midpoint length in both directions by 10%, 20%, 30% and 40%, limited to 7–183 cm. The ± rows pool the two directions without adding trials.
- Compare scores, exact match counts and size distance before alphabetical ordering. For a tie covering places four through seven the top-five credit is 2/4 and average rank is 5.5. A hidden zero-score target gets no credit and rank 443. Shown top five uses the app’s alphabetical tie-break. The test samples detailed comparison totals against the live ranking every 29 calls.
- profiles.csv checks all 12 trait fields, 11 colour fields, lengths, notes, comparison and thumbnail URL against the CSV and reports shared profiles. The accuracy columns cover the 30 randomly sampled trials per species. An internally consistent file may still contain an inaccurate description.
- In 1,768 additional simulations start with three random non-size clues excluding markings. Compare a random fourth clue with the unused field with the highest Shannon entropy among the first 20 positive results, scaled by data coverage. A species splits its vote across recorded colours. Missing target data leaves the list unchanged. This assumes an observer can see the suggested feature and enter it correctly.

## Photo exercise

50 different guide thumbnails were sampled from the 428 records hosted by the Hong Kong Bird Watching Society. The observer was an AI assistant. It recorded visible features from numbered photos before the names were revealed or any scores were shown. The pictures come from the same guide and some had already appeared in development. This is a single-observer check of the guide, not a held-out field trial. The sample is small. Do not infer a reliable improvement from a few changed ranks.

No actual length was supplied. Photo rows with simulated size separately add the known midpoint or perturb it in both directions. The sensitivity check removes each recorded setting in turn and reranks the photo. A rank change may reflect a misleading observation, a limitation in the categories or a profile error.

photos.txt stores the bird index, twelve trait positions in data.js order, and eleven palette codes in zone order. Positions start at zero, A denotes position ten and a dash means unseen. Sliders use their five screen positions. The original photos are not included. The source account links in photos.csv allow review.

## Scoring variants

All retain the same 16-point size maximum, 10% full-credit band, opposite-bill penalty and multi-select behaviour.

| Model | Length rule | Weights |
|---|---|---|
| live | Observer-relative, close through 25%, other evidence fades to zero by 50% | Current |
| soft | Observer-relative, close through 35%, other evidence fades by 70% | Current |
| proposed | Current | Proposed |
| combined | Soft | Proposed |
| rarity | Soft | Proposed with a frequency multiplier |
| balancedLive | Species-relative, credit tapers to zero at 40%, other evidence fades by 65% | Current |
| balanced | Species-relative as above | Proposed |

Proposed points are 12 each for bill ratio, bill shape and marks, 9 for bill colour, 8 for leg colour, wing shape, tail tip, crown and face, 7 for throat and breast, 6 for wing colour, 5 for neck, feet and legs, 4 for other patches, tail length, place and action, and 2 for build. Rarity scales each non-size weight by the information content of the exact observation in the checklist divided by 2.5, limited to 0.75–1.6. This is frequency in the profile catalogue, not local abundance.

The size variants were developed after inspecting earlier errors. No model was deployed as part of the tests. For independent validation, repeat on new, labelled February sightings with different observers and leave invisible settings blank.
