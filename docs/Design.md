# Game design • Larva Hunt

## The player’s problem

Avi can win a round of cricket and still miss the rainwater next to the pitch. A neighbourhood search makes that small observation useful. Children and families have a reason to look at overlooked containers, recognise the difference between a larva and a biting adult, and ask for help. The intended full session is about 6–10 minutes with the story and exploration. Fast players can finish earlier. The demo aims for 2–3 minutes with commentary.

## Core loop

```text
Move through the gali → notice water → inspect with E
    Small source → equip Pulse → aim → hit or miss → recharge as needed
                                          ↓  zero larvae
                           finish prevention with an adult
    Hazard → survey remotely → select radio → request adult assistance
                                          ↓
                secure the site → revisit outstanding sites
                                          ↓
          all mandatory sites secured → story → results → retry
```

Leaving the lens preserves remaining targets. A later hatch can repopulate an untreated container. The fictional Pulse by itself never earns a site. Danger reaches 100 or protection reaches zero to trigger the alternative ending. The player can slow down, retreat, use shade, refill, or ask for directions. There are no penalties for asking an adult.

## Character sheets

![The brothers at the cricket pitch](../public/art/intro1.webp)

| Character | Silhouette and clothing | Performance and story role |
|---|---|---|
| Avi, about eight | Dark tousled hair, mustard hoodie, amber goggles, red backpack, homemade belt | Leaning forward and curious. Measures the lane from 1.15 m. Promises to keep the pitch ready. |
| Kabir, about five | Smaller, short straight dark hair and mint shirt. Light hospital clothes during care | Starts and ends with a red cricket ball. He asks to play again on his own terms. |
| Ma and Papa | Ma wears coral with gold trim. Papa is a supporting voice in the captions. | Provide care, help with clothing and guide prevention. |
| Dr Rao | Glasses, dark bun and white coat | Distinguishes prevention from medical recovery. |
| Neighbours | Mechanic, collector, gardener, caretaker and sanitation worker | Their replies confirm safe interventions. The worker appears in the ending. |

## Cinematic storyboard

![Avi and Kabir make a promise](../public/art/intro5.webp)

The format is illustrated stills, always-visible captions, slow framing changes, selectable automatic advance, optional local speech synthesis and a skippable sequence. Exact English dialogue lives in `src/story.js`.

| Frames | Dramatic beats |
|---|---|
| intro 1–2 | A joyful over of cricket. A mosquito lands on Kabir near standing water. |
| intro 3–4 | Four days later Ma checks his forehead. At hospital Dr Rao explains the diagnosis and link to an infected mosquito. |
| intro 5–6 | The brothers hold their ball. Avi promises to look after the pitch and buckles his belt. |
| ready 1–3 | Magnifier, safe drinking water, then a close-up of the imaginary Pulse. |
| ready 4–6 | Sleeves and repellent with Ma, the agreement to call adults and the doorway into daylight. |
| win 1–2 | The last report is complete. The neighbours check their containers together. |
| win 3–4 | The bat comes to hospital. Dr Rao credits medical care for recovery. |
| win 5–6 | A homecoming hug, then cricket. “Small actions can protect an entire community.” |
| loss 1–3 | A still-water cutaway, accelerated emergence and a lane with more adult mosquitoes. |
| loss 4–6 | One infected bite in this fictional outcome, a time jump to fever, and compassionate care for both children. No blame. |

## Level plan

Coordinates in metres. North is negative Z. The map always points north. M shows current position, facing direction, cleared sites and refill stations. A gold marker guides the suggested order. Other accessible sites can be cleared first.

```text
                     NORTH  −Z
  ┌──────────────────────────────────────┐
  │  Storage yard     Chai   Drain 8     │
  │    6    7                 ═════      │
  │                    tree              │
  │  Park 4     +              Tank 5    │
  │                       ┌───────────┐  │
  │  Park 3               │  terrace  │  │
  │ ───────shop      2    └──┐ ║ ┌────┘  │
  │     houses     tyre      ║ ║         │
  │                 tree   + stairs      │
  │     houses    bucket 1     houses    │
  │                    +                 │
  │                start ↑               │
  └──────────────────────────────────────┘
          + supply station       SOUTH
```

| Site | X, Z | Targets and resolution |
|---|---|---|
| 1 Courtyard | 0, 12.55 | Three. Empty and scrub with Papa. |
| 2 Market | 2.1, 4.1 | Four. Mechanic drains the tyre and stores it under cover. |
| 3 West park | −9.8, 1.1 | Four. Empty the flowerpot saucer with the gardener. |
| 4 North park | −11.7, −5.1 | Five. Scrub the watering bowl with the gardener. |
| 5 East terrace | 11.9, −3.3, height 3 | Approach from the south stairs. Radio the caretaker to cover the tank. |
| 6 Storage | −9.7, −12.1 | Five. Collector recycles the tin. |
| 7 Storage | −5.8, −14.1 | Six. Collector removes the pail. |
| 8 Drain | 4.3, −15 | Stay behind the barrier. Radio sanitation. |

## Equipment sheets

![Belt and equipment](../public/art/intro6.webp)

| Key | Form and feedback | Resource rule |
|---|---|---|
| 1 | Orange case, clear coil, turquoise core and eight illuminated segments. Pulse recoil and water rings confirm a shot. | Both hits and misses cost one charge. R at a safe lens recharges in 1.25 seconds. |
| 2 | Gold lens, blue handle and scan chirp | Twelve seconds of nearby markers. Unlimited uses. |
| 3 | Green travel container | Two adult-guided uses with 40 seconds each. Exposure attempts retreat. |
| 4 | Blue flask with a loop cap | Three drinks of up to 60 stamina. |
| 5 | Red radio with antenna and light | Unlimited calls. Required to resolve remote hazards. |

## Art and UI system

The art uses warm residential plaster, concrete, painted doors, bunting, rooftop tanks, marigolds, street cricket and everyday commerce. The illustration style carries into faceted 3D silhouettes, a golden lens, turquoise water and warm directional light. Dark ink #092936 supports cream #FFF8DB, mango #FFCB36 and mint #63EFCE. Luckiest Guy sets titles, Barlow Condensed sets action labels and Nunito Sans sets dialogue. The menu keeps the child visible at right. The HUD puts resources left, objective and site count centre, kill counts right and tools below the reticle. Pulse ammunition appears on the gun. A bite opens a warning that shrinks after four seconds and keeps the remaining time and recovery buttons visible. Text, numbers and symbols repeat colour cues. Reduced motion removes story pans, walk bobbing and tool-switch dips.