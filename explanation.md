# Design brief: Soldier AR Counter-Drone Demo

**Purpose of this document:** A prompt for a designer/AI to build a cinematic, game-quality interactive demo of a soldier-worn AR system that detects incoming hostile drones and lets the operator counter them. This is a *sales demo*, not a product. Its only job is to make a Special Forces veteran and a business cofounder feel "this is the future" within 90 seconds.

**Read this whole document before you start designing anything.**

---

## What you are building

A first-person interactive demo, runnable in a browser, that simulates the experience of wearing a piece of advanced military AR eyewear in a tactical situation. The viewer (the demo audience) sees through the operator's eyes. They see the world overlaid with a discrete heads-up display. They see threats appear, get classified, get intercepted. They feel like they just looked through a window into how dismounted infantry will fight in 2030.

This is not a product UI. There is no settings menu, no login, no onboarding. There is one continuous experience, ~60 to 90 seconds, that runs on a single button press and tells a complete story.

The audience is two people:

1. **A Medal of Honor recipient and former Delta Force operator.** He has been shot at, has carried other men's bodies home, has spent twenty-two years inside the actual problem this product is trying to solve. He will see through bullshit instantly. He cares about: realism, restraint, calm under pressure, the operator being in charge, the system not getting in his way.
2. **A non-technical business cofounder.** He cares about: looking impressive, looking serious, looking like a real defense company, not looking like a student project, not looking like a video game, not looking like Iron Man.

Both will be seeing this on a laptop or projector in a meeting. They will not be wearing a headset. The demo must work flat on a screen and still feel three-dimensional, alive, and immersive.

---

## The single hardest design constraint

**It must not look AI-generated.**

The closest competitor, Anduril, was publicly criticized at AUSA 2025 for an AR product reveal that "leaned heavily on AI-generated videos." That criticism stung the industry. Our demo will be compared to it.

This means: no obviously synthetic environments, no uncanny human figures, no smoothly impossible camera moves, no motion blur covering up missing detail. If the demo cannot be made convincing without leaning on AI generation, lean on stylization instead. A clean stylized environment that *commits to its style* reads as intentional and confident. A photoreal environment with AI tells reads as fake. Pick one and own it.

---

## The philosophy in one sentence

The operator is the orchestrator. The system extends their will. The interaction is calm, fast, and unambiguous. Every pixel earns its place.

If anything you design contradicts that sentence, cut it.

---

## Core principles

**1. Calm in chaos.** Real military interfaces are calm. Apache cockpits are calm. Submarine command and control is calm. The aesthetic of competence under pressure is silence and restraint, not flashing red lights. When a drone is incoming, the HUD should focus and clarify, not panic. No red strobe. No siren. No "WARNING WARNING." Just clarity.

**2. Diegetic, not interface-y.** The display should feel like it is being projected onto the inside of a real visor in a real environment. Slight chromatic aberration at the edges. Subtle imperfection in the projection. A small breath fog when the operator exhales in cold weather, if that makes sense for the environment. The audience should forget they are looking at a screen.

**3. The world is the priority, the UI serves it.** Most of the frame at most times is the world: terrain, sky, environment. The UI lives at the periphery and only becomes central when the moment requires it. Default state is "almost no UI." Threat state is "UI focused on the one thing that matters." Resolution state is "UI fading back to almost-nothing."

**4. The operator is the verb.** The operator looks. The operator speaks. The operator decides. The system observes, suggests, executes. The hero of every interaction is the human, not the AI. The aesthetic should reinforce this: when the operator's gaze locks on a threat, the *operator's gaze* is what causes the lock, not the system noticing. When the operator says "engage," the *voice* is what triggers the action, not the AI's permission.

**5. Trust through transparency.** When the system classifies something as a drone, the operator should briefly see *why*: a confidence percentage, a small classification tag, a tracked trajectory. Not a wall of data. One or two elements that say "I am showing you my work." This is what separates a tool a soldier trusts from a tool a soldier resents.

**6. Speed is the message.** From threat detection to neutralization, the entire sequence should take 4 to 6 seconds. The audience should feel "oh, so this is what compressing the kill chain looks like." Every animation should be sharp. No dwelling, no hand-holding, no tutorial overlays.

**7. Cinematic, not gamified.** No score. No XP. No achievement popups. No mission complete screen with stars. This is not Call of Duty multiplayer. This is closer to the cold open of a Denis Villeneuve film. Composed, weighted, deliberate.

---

## Aesthetic references

Steal the following moods, in roughly this priority order:

- **Anduril Lattice product videos.** Dark backgrounds, amber and cool-blue accents, sans-serif tactical typography, restraint everywhere. This is the visual language our customers already accept as "credible defense."
- **Ghost Recon Breakpoint / Wildlands scanning HUD.** The way information surfaces *only when relevant*, the way targets get tagged with minimal but readable labels, the way the world stays the focus.
- **Helldivers 2 stratagem call-down.** The drama of the operator inputting an action and watching destructive force arrive from above. The relationship between a small human gesture and a large physical consequence.
- **Death Stranding diegetic UI.** Especially the Odradek scanner: a piece of equipment with its own personality and rhythm, that feels alive, that surfaces information through motion and shape, not text and chrome.
- **Apple Vision Pro spatial UI.** For the *quality bar* of how clean, premium, and calm an AR overlay can feel. Not the consumer aesthetic itself, but the level of polish.
- **F-35 HMDS pilot displays and real Apache TADS overlay footage.** For the "this is actually how military gear looks" grounding. Reticles, range readouts, lock indicators, threat brackets. Look up real footage.
- **Black Mirror "Men Against Fire" episode.** For the conceptual frame of an AR overlay that radically extends a soldier's perception.

Avoid the following, hard:

- **Iron Man's HUD.** Too consumer, too sci-fi, too Marvel. We are not Tony Stark. We are a quiet professional doing a job.
- **Microsoft Office, Slack, any productivity tool aesthetic.** No drop shadows. No friendly rounded buttons. No tooltips with arrows.
- **Cluttered FPS HUDs.** No ammo counter, no health bar, no kill feed. This is not a game.
- **Cartoony 3D.** No exaggerated proportions. No saturated colors. No floating sparkle particles.
- **Loud red flashing.** The single most overused design pattern in fake military UIs. Real systems do not strobe.
- **Generic stock fonts.** No Helvetica, no Roboto, no system fonts. Find a tactical sans (something like Eurostile, Bank Gothic, or a modern equivalent like Geist Mono or Berkeley Mono used sparingly).

---

## The narrative arc

The demo is a single continuous sequence in three beats. Total length 60 to 90 seconds.

### Beat one: ambient (0 to 15 seconds)

We open in first person. The operator is somewhere. Pick an environment that reads as "real military operating environment" without being a specific identifiable location. A pre-dawn coastal urban setting works. So does a high-desert valley at dusk, or a forested European treeline. Avoid Middle Eastern desert (overdone, politically loaded). Avoid jungle (visually cluttered, hard to read). Avoid pure indoor environments (the drone story doesn't work).

The operator is moving slowly, breathing audibly but calmly. The world is the focus. The HUD is almost nothing: a faint compass mark at the top of the visor, a small squad status indicator at the bottom corner, perhaps a subtle terrain or wind cue. The viewer feels grounded, present, real.

Establish two things in this beat:
- This is a real human in a real situation
- The system is here, but it is not in the way

### Beat two: detection and intercept (15 to 50 seconds)

Something changes. Audio cue first: a low, brief, non-alarming tone. The operator's gaze (and the camera) shifts upward and to one side. A small bracket appears in the sky around a distant moving object. The bracket is calm, precise, technical.

Information surfaces around the bracket: a classification tag (something like "UAS detected" or "Class 1 quadcopter"), a confidence value, a distance, a trajectory line. The data is minimal. Two or three elements at most. The viewer can read everything in under one second.

The system is not asking for permission yet. It is showing the operator what it sees. The operator orients. A subtle prompt appears: "engage." The operator speaks. Voice waveform briefly visualized, command acknowledged. Beneath the operator's chest plate or shoulder mount, an interceptor drone deploys, visible for a moment as it spools up and launches forward.

Camera tracks the interceptor briefly as it vectors toward the threat. Two small dots in the sky. They converge. A puff. The threat bracket goes from active-amber to neutralized-grey. A small "neutralized" tag appears for less than a second and fades.

The HUD returns to its ambient state. The operator continues moving. Total elapsed time from detection to neutralization: 4 to 6 seconds.

### Beat three: optional offensive moment (50 to 85 seconds)

If time and scope allow, a second beat showing the same architecture used offensively. The operator's gaze settles on a stationary target downrange: a vehicle, a sandbag emplacement, a building doorway, a piece of equipment. **Do not show a human target. Period. Even silhouetted.** The audience must see this and think "system" not "system that kills people on screen."

Reticle settles. Operator says "deploy" or similar. A strike drone launches forward from a different mount point. Camera optionally cuts briefly to a third-person tracking view of the drone in flight. Drone strikes target. Brief impact effect. Cut back to first person. Operator nods or breathes out. The HUD acknowledges and dims.

End on the operator continuing the mission. No "demo complete" screen. No replay button visible until the experience is fully over. Let it linger.

---

## Behavioral spec

A small set of must-haves and must-nots for behavior:

**Must:**
- Single key/click to start the demo
- Audio is essential, not optional. Sound design carries 50% of the immersion. Quiet ambient environment, breath, distant low rumbles, then the precise audio cues for detection and engagement
- Voice command moments should have a brief, restrained voice waveform visualization, not a literal microphone icon
- Eye-tracking moments should have a very subtle gaze indicator (a small focal dot or barely-visible reticle that follows where attention is). Optional, but powerful if done well
- The interceptor drone deployment must be visible. The audience needs to see the moment a small physical thing leaves the operator's body and goes to do work. This is the "extension of will" moment. Do not skip it.
- Frame rate must be smooth. Anything below 60fps will read as cheap.
- The demo should be runnable on a standard laptop browser (Chrome, ~5 second load max) without WebGL extensions or special hardware
- EVERYTHING SHOULD BE INTERACTIVE, LIKE WE ARE IN THE FPS GAME. 

**Must not:**
- No mission briefing screen. No tutorial. No labels explaining what anything is. The audience should infer everything.
- No score, no XP, no kill feed, no achievement, no rank
- No "loading" anything once the demo starts
- No flag of any specific country visible. No specific real-world location identifiable. We are showing capability, not a political position.

---

## Tone and mood

The demo should feel like:

- The cold open of *Sicario* (Denis Villeneuve, 2015): controlled, professional, undramatic, terrifyingly competent
- The first 90 seconds of *No Country for Old Men*: silent, weighted, every detail intentional
- A real military training video that happens to look better than any military training video has ever looked
- A piece of equipment a Tier-1 operator would actually want to wear, designed by people who took the operator seriously

---

## STYLE

**photoreal.** Three.js or React Three Fiber with high-quality assets (Quixel Megascans environments, real drone models, PBR materials, baked global illumination). Higher risk of falling into the uncanny valley, higher reward if it lands. Requires real time investment in environment and lighting.

---

## The ending

When the demo finishes, hold on the operator's POV for one extra beat in the ambient state. Then a clean, quiet title card. The company name (placeholder for now), one line of positioning ("Individual sovereignty over the air above you" or similar, but ideally something the founders write), and nothing else. No "request a demo" button. No "learn more." This is not a website. It is an artifact.

---

## What the designer/builder should ask before starting

If you are building this and anything in this document is unclear, ask the requester these questions before you write a line of code:

1. Environment: pre-dawn coastal urban, high-desert dusk, or European treeline?
2. Two beats (detection only) or three beats (detection + offensive)?
3. Target tech: pure web (Three.js / R3F), or are we open to a small Unreal/Unity build?
4. Audio budget: original sound design, or licensed library?
5. How much time do you have? A 2-week build is a different demo than a 2-day build.
6. Will the audience see this on a laptop screen, an external monitor, or projected in a meeting room? Affects color and contrast choices.

---

## The single test of success

After the demo plays, the Special Forces cofounder leans back and says one of two things. He either says "yeah, that's it" quietly, or he says "play it again." If he says either of those, the demo did its job. If he asks a clarifying question or offers a critique before reacting, the demo failed at the only thing it was supposed to do.

Build for that moment.