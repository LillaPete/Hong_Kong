# Bird Identifier test results

The live model is the baseline. The other six versions run only in the test harness. [Methods and rerun instructions](README.md).

## Photo observations without a size estimate

These are the guide’s own photos with names hidden. Each of the 50 observations was recorded once before running the models. Positions in the displayed list include the alphabetical tie-break. The percentages below split ties equally.

| Model | Shown in first five | Top 1 | Top 3 | Top 5 | Mean rank |
| --- | --- | --- | --- | --- | --- |
| live | 25 / 50 | 25.7% | 38.0% | 51.1% | 22.1 |
| soft | 25 / 50 | 25.7% | 38.0% | 51.1% | 22.1 |
| proposed | 26 / 50 | 28.0% | 45.0% | 51.5% | 18.0 |
| combined | 26 / 50 | 28.0% | 45.0% | 51.5% | 18.0 |
| rarity | 29 / 50 | 32.0% | 51.4% | 56.5% | 16.1 |
| balancedLive | 25 / 50 | 25.7% | 38.0% | 51.1% | 22.1 |
| balanced | 26 / 50 | 28.0% | 45.0% | 51.5% | 18.0 |

## Current scoring across 442 species

| Scenario | Trials | Top 1 | Top 3 | Top 5 | Mean rank |
| --- | --- | --- | --- | --- | --- |
| Three | 2652 | 22.3% | 43.7% | 55.6% | 10.09 |
| Five | 2652 | 50.8% | 74.9% | 84.2% | 3.45 |
| Eight | 2652 | 74.1% | 91.6% | 96.1% | 1.7 |
| One error | 2652 | 55.0% | 77.2% | 84.6% | 8.03 |
| Two errors | 2652 | 33.2% | 55.0% | 65.6% | 18.04 |
| No colours | 442 | 73.7% | 94.5% | 98.5% | 1.49 |
| Shape only | 442 | 23.8% | 47.5% | 62.0% | 8.45 |
| Colour only | 442 | 84.7% | 96.4% | 98.2% | 1.33 |
| All known | 442 | 95.9% | 100.0% | 100.0% | 1.05 |
| Size 0% | 442 | 79.8% | 96.6% | 99.5% | 1.33 |
| Size -10% | 442 | 68.6% | 89.2% | 95.8% | 1.77 |
| Size ±10% | 884 | 68.1% | 89.5% | 96.0% | 1.76 |
| Size 10% | 442 | 67.5% | 89.7% | 96.2% | 1.76 |
| Size -20% | 442 | 40.7% | 65.5% | 75.2% | 5.28 |
| Size ±20% | 884 | 50.3% | 74.9% | 83.5% | 3.8 |
| Size 20% | 442 | 60.0% | 84.3% | 91.7% | 2.32 |
| Size -30% | 442 | 3.3% | 8.6% | 11.1% | 78.31 |
| Size ±30% | 884 | 20.8% | 37.1% | 43.5% | 41.63 |
| Size 30% | 442 | 38.3% | 65.7% | 76.0% | 4.96 |
| Size -40% | 442 | 1.4% | 1.8% | 2.3% | 370.65 |
| Size ±40% | 884 | 9.2% | 19.3% | 24.2% | 193.4 |
| Size 40% | 442 | 17.1% | 36.7% | 46.1% | 16.14 |
| Photos | 50 | 25.7% | 38.0% | 51.1% | 22.08 |
| Photo + simulated size 0% | 50 | 40.5% | 62.2% | 75.0% | 8.26 |
| Photo + simulated size 20% | 100 | 34.5% | 49.0% | 64.8% | 11.98 |
| Photo + simulated size 30% | 100 | 15.0% | 25.0% | 32.0% | 47.74 |

## Top-five rate by scoring rule

| Test | live | soft | proposed | combined | rarity | balancedLive | balanced |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Three | 55.6% | 55.6% | 55.6% | 55.6% | 55.6% | 55.6% | 55.6% |
| Five | 84.2% | 84.2% | 84.2% | 84.2% | 84.2% | 84.2% | 84.2% |
| Eight | 96.1% | 96.1% | 96.1% | 96.1% | 96.1% | 96.1% | 96.1% |
| One error | 84.6% | 85.2% | 86.1% | 86.8% | 84.5% | 84.9% | 86.8% |
| Two errors | 65.6% | 66.2% | 68.1% | 69.1% | 64.6% | 65.7% | 68.9% |
| No colours | 98.5% | 98.5% | 98.5% | 98.5% | 98.5% | 98.5% | 98.5% |
| Shape only | 62.0% | 62.0% | 62.0% | 62.0% | 62.0% | 62.0% | 62.0% |
| Colour only | 98.2% | 98.2% | 98.2% | 98.2% | 98.2% | 98.2% | 98.2% |
| All known | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% |
| Size 0% | 99.5% | 99.5% | 99.5% | 99.5% | 99.5% | 99.5% | 99.5% |
| Size -10% | 95.8% | 95.8% | 95.8% | 95.8% | 95.8% | 95.8% | 95.8% |
| Size ±10% | 96.0% | 96.0% | 96.0% | 96.0% | 96.0% | 95.9% | 95.9% |
| Size 10% | 96.2% | 96.2% | 96.2% | 96.2% | 96.2% | 96.0% | 96.0% |
| Size -20% | 75.2% | 85.5% | 76.1% | 85.6% | 84.3% | 89.8% | 89.9% |
| Size ±20% | 83.5% | 89.5% | 84.0% | 89.7% | 89.0% | 90.5% | 90.7% |
| Size 20% | 91.7% | 93.6% | 91.9% | 93.9% | 93.6% | 91.1% | 91.4% |
| Size -30% | 11.1% | 43.9% | 12.2% | 46.6% | 50.9% | 71.2% | 71.8% |
| Size ±30% | 43.5% | 64.9% | 44.4% | 66.4% | 67.9% | 73.5% | 74.3% |
| Size 30% | 76.0% | 86.0% | 76.5% | 86.2% | 84.8% | 75.8% | 76.7% |
| Size -40% | 2.3% | 5.2% | 2.0% | 5.2% | 6.1% | 47.9% | 54.2% |
| Size ±40% | 24.2% | 41.5% | 26.2% | 42.0% | 41.3% | 50.4% | 55.0% |
| Size 40% | 46.1% | 77.7% | 50.3% | 78.7% | 76.5% | 52.9% | 55.7% |
| Photos | 51.1% | 51.1% | 51.5% | 51.5% | 56.5% | 51.1% | 51.5% |
| Photo + simulated size 0% | 75.0% | 75.0% | 80.0% | 79.0% | 74.0% | 74.0% | 77.0% |
| Photo + simulated size 20% | 64.8% | 65.8% | 70.0% | 68.7% | 69.0% | 65.8% | 69.0% |
| Photo + simulated size 30% | 32.0% | 48.0% | 33.3% | 55.3% | 59.7% | 50.0% | 58.3% |

## Which observation to ask for next

| Scenario | Trials | Top 1 | Top 3 | Top 5 |
| --- | --- | --- | --- | --- |
| Start | 1768 | 18.9% | 38.0% | 49.8% |
| Random | 1768 | 32.5% | 56.4% | 68.3% |
| Suggested | 1768 | 44.1% | 72.9% | 84.2% |

## Settings most sensitive to an error

Each trial has seven correct clues and one incorrect clue. The error type and sample size vary between settings.

| Incorrect clue | Trials | Top 1 | Top 3 | Top 5 |
| --- | --- | --- | --- | --- |
| Length | 101 | 12.9% | 21.8% | 28.5% |
| Bill vs head | 125 | 23.2% | 35.7% | 42.6% |
| Legs colour | 109 | 23.3% | 54.4% | 68.9% |
| Bill colour | 95 | 38.2% | 68.8% | 76.1% |
| Face colour | 118 | 52.4% | 73.8% | 81.0% |
| Throat colour | 123 | 45.9% | 75.6% | 83.1% |
| Breast colour | 109 | 50.8% | 73.3% | 84.8% |
| Wings | 111 | 49.2% | 73.4% | 85.0% |
| Wing colour | 103 | 58.5% | 81.0% | 87.9% |
| Crown colour | 106 | 63.8% | 83.4% | 88.1% |
| Bill shape | 123 | 54.1% | 80.4% | 88.6% |
| Mark | 67 | 56.4% | 82.3% | 90.2% |
| Build | 109 | 65.7% | 86.1% | 91.6% |
| Feet | 111 | 64.4% | 86.0% | 91.7% |
| Belly colour | 109 | 59.5% | 84.0% | 92.4% |
| Tail colour | 113 | 65.5% | 85.4% | 92.5% |
| Rump colour | 116 | 66.4% | 87.1% | 92.6% |
| Back colour | 97 | 61.1% | 85.3% | 93.5% |
| Action | 111 | 66.2% | 87.6% | 93.5% |
| Neck | 132 | 73.3% | 88.3% | 93.7% |
| Tail length | 121 | 65.8% | 87.4% | 94.7% |
| Tail tip | 120 | 62.3% | 89.1% | 95.2% |
| Legs | 110 | 64.4% | 88.2% | 95.2% |
| Place | 113 | 71.5% | 93.2% | 96.6% |

## Frequent wrong first choices

Thirty trials per bird across the three, five and eight clue tests and both error tests. A tie for first splits the count. Ties including the correct bird are excluded.

| Target → suggested bird | Weighted count |
| --- | --- |
| Eastern Imperial Eagle → Cinereous Vulture | 4.37 |
| Amur Falcon → Ashy Drongo | 4 |
| Eastern Cattle Egret → Little Egret | 4 |
| Pintail Snipe → Asian Dowitcher | 4 |
| Varied Tit → Cinereous Tit | 4 |
| White-throated Kingfisher → Black-capped Kingfisher | 3 |
| Baikal Bush Warbler → Chinese Grassbird | 3 |
| Black Baza → Lesser Frigatebird | 3 |
| Blue Whistling Thrush → Blue Rock Thrush | 3 |
| Collared Kingfisher → Common Kingfisher | 3 |
| Common Tailorbird → Rufous-capped Babbler | 3 |
| Eurasian Whimbrel → Black-tailed Godwit | 3 |
| Manchurian Reed Warbler → Himalayan Swiftlet | 3 |
| Red-billed Starling → Grey Treepie | 3 |
| Red-breasted Merganser → Common Shelduck | 3 |
| Red-necked Phalarope → Black-throated Laughingthrush | 3 |
| Small Niltava → Siberian Thrush | 3 |
| Thick-billed Green Pigeon → White-bellied Green Pigeon | 3 |
| Crested Serpent Eagle → Crested Goshawk | 2.5 |
| Eurasian Goshawk → Bonelli's Eagle | 2.5 |
| Oriental Reed Warbler → Chinese Babax | 2.5 |
| Pale-footed Bush Warbler → Japanese Quail | 2.5 |
| Pallas's Grasshopper Warbler → Chinese Grassbird | 2.5 |
| Plumbeous Water Redstart → Asian Dowitcher | 2.5 |
| Purple Heron → Asian Dowitcher | 2.5 |
| Silver-backed Needletail → Common Starling | 2.25 |
| Pied Kingfisher → Ancient Murrelet | 2.2 |
| Eurasian Woodcock → Little Curlew | 2.12 |
| Swinhoe's White-eye → Silver-eared Mesia | 2 |
| Barn Swallow → Hill Blue Flycatcher | 2 |

## Data checks

Compared 442 CSV records against the app. Found 0 records with discrepancies. 150 lack a structured mark and 47 use estimated lengths.

| Shared settings | Birds with at least one duplicate |
| --- | --- |
| 12 traits | 285 |
| 11 colour patches | 105 |
| Both, ignoring size | 46 |

## Individual photo tests

Names link to the source accounts. Ranks are actual card positions. [View settings and discrepancies](photos.csv).

| Target | First suggestion | Live rank | Balanced rank | Rarity rank |
| --- | --- | --- | --- | --- |
| [Paddyfield Warbler](https://avifauna.hkbws.org.hk/species/0330/041000) | Pacific Golden Plover | 19 | 13 | 12 |
| [Oriental Greenfinch](https://avifauna.hkbws.org.hk/species/0450/055400) | Japanese Grosbeak | 9 | 9 | 6 |
| [Ferruginous Flycatcher](https://avifauna.hkbws.org.hk/species/0400/047900) | Lesser Whitethroat | 85 | 24 | 13 |
| [White-throated Kingfisher](https://avifauna.hkbws.org.hk/species/0200/028000) | White-throated Kingfisher | 1 | 1 | 1 |
| [Rufous-tailed Robin](https://avifauna.hkbws.org.hk/species/0400/049100) | Chinese Hwamei | 14 | 7 | 19 |
| [Glaucous Gull](https://avifauna.hkbws.org.hk/species/0110/017400) | Streaked Shearwater | 2 | 4 | 6 |
| [Carrion Crow](https://avifauna.hkbws.org.hk/species/0260/034000) | Chinese Blackbird | 5 | 17 | 8 |
| [Two-barred Warbler](https://avifauna.hkbws.org.hk/species/0320/039500) | Asian Stubtail | 145 | 102 | 117 |
| [Black Stork](https://avifauna.hkbws.org.hk/species/0150/020600) | Black Stork | 1 | 1 | 1 |
| [Varied Tit](https://avifauna.hkbws.org.hk/species/0270/034700) | Varied Tit | 1 | 1 | 1 |
| [Brown-headed Thrush](https://avifauna.hkbws.org.hk/species/0390/047000) | Pygmy Wren-babbler | 100 | 77 | 87 |
| [Eurasian Sparrowhawk](https://avifauna.hkbws.org.hk/species/0180/025600) | Amur Falcon | 7 | 7 | 5 |
| [Common Moorhen](https://avifauna.hkbws.org.hk/species/0060/007700) | Eurasian Coot | 2 | 2 | 1 |
| [Parasitic Jaeger](https://avifauna.hkbws.org.hk/species/0130/019100) | Grey Plover | 212 | 198 | 199 |
| [Terek Sandpiper](https://avifauna.hkbws.org.hk/species/0100/014300) | Black-tailed Godwit | 2 | 2 | 2 |
| [Grey-headed Lapwing](https://avifauna.hkbws.org.hk/species/0080/010100) | Grey-headed Lapwing | 1 | 1 | 1 |
| [Hill Blue Flycatcher](https://avifauna.hkbws.org.hk/species/0400/048100) | Grey-backed Shrike | 80 | 49 | 39 |
| [Hartert's Leaf Warbler](https://avifauna.hkbws.org.hk/species/0320/040400) | Mountain Tailorbird | 6 | 6 | 5 |
| [Black-headed Bunting](https://avifauna.hkbws.org.hk/species/0460/056900) | Rustic Bunting | 21 | 14 | 13 |
| [Marsh Sandpiper](https://avifauna.hkbws.org.hk/species/0100/015100) | Black-tailed Godwit | 7 | 5 | 8 |
| [Dalmatian Pelican](https://avifauna.hkbws.org.hk/species/0170/023800) | Eastern Cattle Egret | 14 | 11 | 10 |
| [Red Phalarope](https://avifauna.hkbws.org.hk/species/0100/014500) | Red-necked Stint | 7 | 2 | 2 |
| [Orange-bellied Leafbird](https://avifauna.hkbws.org.hk/species/0420/051900) | Verditer Flycatcher | 6 | 4 | 5 |
| [Citrine Wagtail](https://avifauna.hkbws.org.hk/species/0440/053600) | Citrine Wagtail | 1 | 1 | 1 |
| [Chestnut-bellied Rock Thrush](https://avifauna.hkbws.org.hk/species/0410/051400) | Blue Rock Thrush | 10 | 9 | 10 |
| [Ruff](https://avifauna.hkbws.org.hk/species/0090/012400) | Ruddy Turnstone | 3 | 1 | 1 |
| [Osprey](https://avifauna.hkbws.org.hk/species/0180/023900) | Osprey | 1 | 1 | 1 |
| [Baer's Pochard](https://avifauna.hkbws.org.hk/species/0020/002800) | Baer's Pochard | 1 | 3 | 3 |
| [Mongolian Gull](https://avifauna.hkbws.org.hk/species/0110/017510) | Slaty-backed Flycatcher | 44 | 106 | 37 |
| [Oriental Stork](https://avifauna.hkbws.org.hk/species/0150/020700) | Oriental Stork | 1 | 1 | 1 |
| [Black-faced Bunting](https://avifauna.hkbws.org.hk/species/0460/057200) | Black-faced Bunting | 1 | 1 | 1 |
| [Chinese Hwamei](https://avifauna.hkbws.org.hk/species/0370/044200) | Chinese Hwamei | 1 | 1 | 1 |
| [Azure-winged Magpie](https://avifauna.hkbws.org.hk/species/0260/033300) | Red-flanked Bluetail | 17 | 15 | 3 |
| [Golden-headed Cisticola](https://avifauna.hkbws.org.hk/species/0350/042500) | Asian Stubtail | 48 | 56 | 65 |
| [Red Collared Dove](https://avifauna.hkbws.org.hk/species/0050/006500) | Daurian Redstart | 9 | 7 | 1 |
| [Red-throated Pipit](https://avifauna.hkbws.org.hk/species/0440/054500) | Zitting Cisticola | 4 | 3 | 3 |
| [Collared Crow](https://avifauna.hkbws.org.hk/species/0260/034100) | Daurian Jackdaw | 19 | 13 | 2 |
| [Small Niltava](https://avifauna.hkbws.org.hk/species/0400/048500) | Hainan Blue Flycatcher | 2 | 3 | 3 |
| [White-cheeked Starling](https://avifauna.hkbws.org.hk/species/0380/045300) | White-cheeked Starling | 1 | 1 | 1 |
| [Rufous-capped Babbler](https://avifauna.hkbws.org.hk/species/0360/043500) | Sooty-headed Bulbul | 74 | 12 | 14 |
| [Ferruginous Duck](https://avifauna.hkbws.org.hk/species/0020/002900) | Common Pochard | 5 | 2 | 3 |
| [Common Tailorbird](https://avifauna.hkbws.org.hk/species/0350/042800) | White-bellied Erpornis | 4 | 7 | 8 |
| [Eurasian Wryneck](https://avifauna.hkbws.org.hk/species/0210/029100) | Lesser Shortwing | 50 | 57 | 41 |
| [Green Sandpiper](https://avifauna.hkbws.org.hk/species/0100/014700) | Asian Dowitcher | 4 | 2 | 1 |
| [Slaty-backed Forktail](https://avifauna.hkbws.org.hk/species/0400/049700) | Slaty-backed Forktail | 1 | 1 | 2 |
| [Eastern Buzzard](https://avifauna.hkbws.org.hk/species/0180/026500) | Cinereous Vulture | 8 | 7 | 8 |
| [Caspian Tern](https://avifauna.hkbws.org.hk/species/0120/017900) | Whiskered Tern | 2 | 2 | 2 |
| [Red-necked Stint](https://avifauna.hkbws.org.hk/species/0090/013100) | Sharp-tailed Sandpiper | 45 | 26 | 29 |
| [Asian Brown Flycatcher](https://avifauna.hkbws.org.hk/species/0400/047700) | Asian Brown Flycatcher | 1 | 1 | 1 |
| [Franklin's Gull](https://avifauna.hkbws.org.hk/species/0110/016600) | Grey Bush Chat | 5 | 1 | 1 |

