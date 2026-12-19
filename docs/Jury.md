# Larva Hunt • Jury guide

**National Humain AI Hackathon 2026 · Grades 9–12 Game · SDG 3**

## Eight minutes in the room

Use 2 minutes 35 seconds for slides 1–7, 2 minutes 25 seconds for the live route, and 1 minute for slides 9–10. Leave the last 2 minutes for questions. These are rehearsal targets. The backup video runs about 1 minute 43 seconds.

## Presentation outline and speaking cues

### 1 · Larva Hunt
**Small hero. Big mission.**  
A first-person neighbourhood adventure for SDG 3, Good Health and Well-being.

Show the title screen. Ask the jury to imagine searching their own lane from a child’s eye level.

### 2 · A bucket can become a breeding site
Aedes mosquitoes can develop from egg to adult in about 7–10 days. An infected adult mosquito can spread dengue through a bite.

Explain that weekly container checks can interrupt breeding. Mention the Indian guidance on covering storage and scrubbing containers. The game accelerates the clock.

Sources include [CDC’s Aedes life cycle](https://www.cdc.gov/mosquitoes/about/life-cycle-of-Aedes-mosquitoes.html), [WHO’s dengue fact sheet](https://www.who.int/news-room/fact-sheets/detail/dengue-and-severe-dengue) and [India’s NCVBDC guidance](https://ncvbdc.mohfw.gov.in/Doc/Strategy-plan-actions-ECP-Dengue.pdf#page=30).

### 3 · What can a child safely do?
Look for overlooked water, tell an adult and recognise when to stay back.

A child may notice a saucer, tyre or open tank before anyone else. The game gives families a shared way to practise making that distinction.

### 4 · The last hit leaves the problem unsolved
Clearing the visible larvae leaves the water behind. The player earns credit only when someone addresses the source.

Show the lens immediately after the last hit. The separate prevention step is the central design choice.

### 5 · The cricket ball is waiting
Kabir falls ill after an afternoon of cricket. Avi promises to look after their pitch until his little brother can play again.

Show the hospital promise and the sunny lane. Explain how the child-height camera, homemade equipment, familiar shops and family voices connect the story to the setting.

### 6 · Six zones, eight decisions
Follow clues, inspect water, aim at moving larvae and prevent another generation. Request a caretaker or sanitation worker for hazards.

Point to the energy bar, protection, limited charge and blue supply stations. Explain the consequences of leaving sites open.

### 7 · The game responds to the player
Larvae evade nearby aim. Adults approach, try to expose the player and retreat. Repeated misses slow the targets and activate more guidance.

Open F3. Identify an input, a decision and an output. Three misses can switch the director to Assist. Explain the local state machines, multipliers and curated hint rules. There is no trained model or external AI call during play.

### 8 · Live in the gali
One bucket, one tyre and one drain. Watch the site count change only after prevention.

Run the sequence below. End with the results, a fresh attempt and the diagnostic branch if time allows.

### 9 · What players should take home
Check containers weekly with an adult. Stay away from hazardous water. Seek medical care when ill.

Point out subtitles, keyboard menus, Easy mode, contrast and reduced motion. Explain that protection and the Pulse are fictional. The project has no measured learning or disease-reduction result. A future study could ask players to identify safe responses to unfamiliar scenes before and after play.

### 10 · Who built what, and what comes next
The project combines a human-supplied game brief, AI-assisted code and illustrations, Three.js rendering and local Web Audio synthesis.

Describe each participant’s verified work and identify OpenAI Codex and image generation explicitly. Show the contribution register. Propose family playtests, Hindi localisation and hardware testing on school laptops.

## Live route

| Elapsed | Presenter action | Point to make |
|---|---|---|
| 0:00–0:15 | Open the offline file, select Jury Demo and move through four captions. | Avi’s brother is receiving medical care. |
| 0:15–0:40 | W to the orange bucket, E to inspect, 1 for Pulse. Aim, click and use right hold to zoom. | Moving targets react to aiming. |
| 0:40–0:55 | Show F3. Optionally miss three times to trigger assistance. R recharges. Hide F3. | The rules are inspectable and local. |
| 0:55–1:10 | Hit the last target. Pause briefly before pressing E to finish prevention. | The counter has not advanced yet. |
| 1:10–1:35 | Step around the bucket to the right. Follow the marker to the tyre. Repeat inspection, aiming and E. | The mechanic helps remove the breeding opportunity. |
| 1:35–1:55 | Equip 3 and click for adult-guided protection. Head to the far striped drain barrier. Press E, 5 and click. | The child stays outside the drain. |
| 1:55–2:10 | Show recovery, results and Play again. | Medical care supports recovery. The neighbourhood work helps prevent future cases. |
| 2:10–2:25 | Press P, choose **Diagnostic • Show defeat**, advance or skip, review and retry. | Explicitly identify the diagnostic preview. Normal loss is triggered by protection or danger. |

## Before taking the stage

- Open the file in a desktop browser with WebGL 2. Put the mouse on a clear surface. Test F3 or Fn+F3 and use P if the browser consumes Escape.
- The project ZIP includes the source, standalone edition and dist folder. Keep the separate MP4 locally for a projector or a laptop with blocked WebGL.
- The backup is a silent, edited capture of actual scripted browser play. It holds some frames for explanation. Narrate it live. It includes the labelled diagnostic defeat and both resets.
- On a slower laptop use Low quality. If the cursor is free, drag to look and point directly in the lens. H gives guidance. M opens a paused map. Pause offers a return to the courtyard.

## Questions to rehearse

**Why aim at larvae?** They make an invisible household process visible. Removing larvae in the game is temporary until the player prevents water from collecting again.

**Which AI decision can the jury reproduce?** Open F3 and miss three shots. The director switches to Assist and the movement multiplier eases downward. A repellent charge also causes approaching adults to retreat.

**What evidence of impact is available?** The tests demonstrate behaviour and software reliability in the tested environment. An age-appropriate study is still needed to measure comprehension and retention.

**What needs disclosure?** State the student contributions precisely, credit the AI tools, licensed fonts and Three.js, and explain that the gameplay behaviours run from authored rules.