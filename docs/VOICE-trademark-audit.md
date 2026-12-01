# V.O.I.C.E. trademark and copyright notice audit — Dec 1, 2026

*Read-only audit of the app (Beta 3.50 / V.O.I.C.E. 3.6) and its repository. Nothing has been changed. Not legal advice: have the IP attorney confirm before the App Store.*

## The rules in short

- **™ needs no registration.** The USPTO says you can use "TM" (goods) or "SM" (services) before filing; rights come from using the mark, limited to where you use it. **® only after federal registration**, and only for the goods or services in that registration. ([USPTO](https://www.uspto.gov/trademarks/basics/what-trademark?))
- **A copyright notice is optional** for works published after March 1, 1989, but it helps: it tells people copyright is claimed, names who to ask, and can block an "innocent infringer" defense. Form: © + year of first publication + owner, e.g. "© 2026 Richard Wawrzonkowski". ([U.S. Copyright Office, Circular 3](https://copyright.gov/circs/circ03.pdf))
- **Neither symbol has to be on every mention.** Common practice: ™ on the first or most prominent use on each screen or page, plus one trademark notice line where the legal text lives.
- **™ does not protect a mark that conflicts with someone else's.** "Voice" is a common word (the App Store name "Voice" is already taken). A clearance search comes before relying on the mark.

## Marks to claim (Richard to confirm)

| Mark | Kind | Suggested |
|---|---|---|
| V.O.I.C.E. | Name (word mark) | Claim ™ |
| The pigeon-circle logo | Design mark | Claim ™ (next to the logo where it appears large) |
| VOICE Pro | Product name | Claim ™ once it is public |
| Dibs (and his look) | Character / mascot with his own social accounts | Claim ™ if Dibs is used on merchandise or social media |
| "Find your V.O.I.C.E.!" | Slogan | Optional ™ |
| Chance, Ivy, Hiram, Monty, Sue, Wacker | Character names | Copyright covers the drawings; ™ only if used as brands |

## Where the notices go

| Place | Today | Suggested change |
|---|---|---|
| Setup screen heading "Find your V.O.I.C.E.!" | No ™ | "Find your V.O.I.C.E.™!" (first thing a family sees) |
| About screen heading and copyright line | "© 2026 Richard Wawrzonkowski. All rights reserved." | Heading "About V.O.I.C.E.™"; add one line: "V.O.I.C.E., VOICE Pro, Dibs and the V.O.I.C.E. logo are trademarks of Richard Wawrzonkowski." |
| Credits and licenses page | © line present | Add the same trademark line at the top |
| Adult menu header (name + version) | Plain name | ™ after the name once |
| Printed reports and parent summaries (PDF) | No notice | Footer: "Made with V.O.I.C.E.™ · © 2026 Richard Wawrzonkowski" (they leave the iPad, so this matters most) |
| Page title, Home Screen name, manifest | Plain "V.O.I.C.E." | Leave plain (™ wastes the short Home Screen name and shows oddly in tabs) |
| About 60 adult messages and tips | Plain name | Leave plain (first-use rule) |
| Speech, the child's board | — | Never (the child's screen stays clean) |
| Repository LICENSE | © line; names not mentioned | Add a paragraph: the names V.O.I.C.E., VOICE Pro and Dibs and the logo are trademarks and are not licensed by this file or by CREDITS.md |
| README.md (repo front page) | No notice | One line under the title: © and the trademark line |
| CREDITS.md | © line | Trademark line under it |
| Website (other project) | Not checked from here | ™ on the header logo/name and the hero; footer with © and the trademark line; same LICENSE change |
| App Store listing (Phase 4) | — | ™ in the description's first line, not in the app name field |

**Screen readers:** VoiceOver reads "™" aloud as "trademark". In the app it would be hidden from VoiceOver (the existing name wrapper can do this), so the name is still read as "voice".

## Before the App Store

1. Clearance search for V.O.I.C.E. and Dibs in software and education classes (USPTO trademark search, plus App Store and Google Play names).
2. Decide which marks to register federally (each costs a filing fee per class); after registration, switch ™ to ® only for the registered goods and services.
3. Attorney check of LICENSE, the trademark line and the paid tiers.

## Decision and what was done (Dec 1)

Richard claimed: V.O.I.C.E., Variable Output for Individualized Communication and Expression, Find your V.O.I.C.E.!, VOICE Pro and Dibs (the logo was not named). Built in Beta 3.52 as listed above (setup, About, adult menu header, critter picker, credits page, report footers, LICENSE, README, CREDITS.md). Still to do: the website, the logo (if claimed), clearance search and attorney check before the App Store.

**Dec 1, later:** Richard added the logos (all of them) and made it a standing rule: every logo made carries ™, in the app and on the site. ™ versions are in `tools/logo/`.
