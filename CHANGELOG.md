# Changelog

What's new on the site, newest first. The same list is on the site's **What's new** page (`/novedades`), in the site's language; the Spanish version is [CHANGELOG.es.md](CHANGELOG.es.md).

Versions are `MAJOR.MINOR.PATCH`: a new minor version brings new features, a patch brings fixes and small tweaks. 1.0.0 was the first version the league used. How to cut a release is in the [developer guide](docs/development.md#releases).

## [Unreleased]

## [1.24.0] - 2026-12-09

### Changed
- **Races:** each race in the list shows a small drawing of its track layout, and the header of each race page shows it large, over the flag.
- **Race header:** the buttons are grouped into menus, so the header stays tidy, above all on phones: **Share** (WhatsApp, copy link), **Calendar** (Apple, Outlook or Android, or Google Calendar) and, for organisers, **Manage** (edit, record the race, results, report data).
- **Starting grid:** the grid of an upcoming race is now called **Starting grid** and lists the drivers in their starting order, a reverse grid by championship position: the leader starts last, and drivers who haven't raced yet this season start at the front. Each driver's championship points are shown next to their name. In a season's first race the order is still the sign-up order.
- **Starting grid** (race log): the grid starts out in that same reverse championship order. You can still reorder it or use **Draw**.

## [1.23.2] - 2026-12-09

### Fixed
- **Podium prediction:** in the app installed on Android, **Save** did nothing after picking all three places. It saves now, and if something goes wrong the dialog tells you instead of staying silent.

## [1.23.1] - 2026-12-03

### Fixed
- **Podium:** when a name runs onto two lines, that card no longer grows: third place no longer stands higher than second, on the site or on Instagram.

## [1.23.0] - 2026-12-03

### Added
- **Instagram — driver intro:** pick a **Design** (full-page photo, trading card or the driver's colour with a polaroid) and tick **Hide results** to post just the photo, name and bio.
- **Instagram — results:** choose the **Podium background**: any photo the drivers uploaded, the track's flag or an image of your own.

### Changed
- **Instagram — results:** the first slide shows the same new podium as the site: second, first and third as trading cards, the winner raised.
- **New podium:** the podium on the home page, on each race and in articles is now three trading cards with each driver's profile photo under a brushed gold, silver or bronze band. If you still show the default helmet, now is a good time to upload a photo.

### Fixed
- **Comments on mobile:** with the **Post as Comité Organizador** box showing, the page no longer scrolls sideways; the buttons drop to a new line when they don't fit.

## [1.22.0] - 2026-12-02

### Added
- **The league's Instagram:** the organiser has templates in the site's style under **Admin → Instagram** to post the next race, results, standings, an intro for each driver and announcements, as a post or a story. A driver with the new **PR** role can run the account: they get into that panel only, from the megaphone in the header. If you want to look good in your intro, upload a decent profile photo.

## [1.21.0] - 2026-12-02

### Added
- **Frame your profile photo:** after choosing a photo, drag it and zoom in to pick exactly the square you want as your avatar, both on **My profile** and on the welcome step after signing up.

## [1.20.3] - 2026-11-30

### Changed
- The **Comité Organizador** has its own crest, and the **Official** tag and the date of every comment now line up with the name.

## [1.20.1] - 2026-11-30

### Changed
- The organization now signs its comments as **Comité Organizador**. Any resemblance of its logo to other organizations is pure coincidence.

## [1.20.0] - 2026-11-30

### Added
- **maFIA** has arrived: the championship now speaks in the comments with its own name and logo, marked **Official**. When it replies to you, the notification comes from maFIA too.

## [1.19.0] - 2026-11-30

### Added
- **Team radio** lines in articles now stand out, with the driver's name and colour, just like on the race page.

### Changed
- **New points system:** the whole grid scores, 15-12-10-8-6-4-3-2-1 from first to ninth. The season's races already run are recalculated with the new table.

## [1.18.0] - 2026-11-29

### Added
- Four new **achievements**: **Make way** (win gaining more than 4 places), **He Who Must Not Be Named** (win without appearing in a single prediction), **Eternal runner-up** (3 second places) and **One, two, three, roll again** (stand on all three podium steps).
- Ten new **season achievements**, handed out when each season ends: **Spin doctor** (most spins), **No indicator** (most overtakes), **Size matters** (longest move in a single round), **Total domination** (most rounds in the lead, and champion), **The hare** (most rounds in the lead without winning the title), **Crowd idol** (Driver of the Day most often, no ties), **The Favourite** (picked most often in the predictions), **Snail** (fewest spaces per round), **Nemesis** (the pair that swapped places most often) and **The Civil Servant** (the steadiest finisher). Overtakes, moves, rounds in the lead, Snail and Nemesis come from races logged round by round.
- **Hidden achievements** are here: they don't show on your profile until you earn them, only how many are left to discover. **Veteran**, **Legend** and **From the back** become secrets, plus two new ones we're not telling you about.

### Changed
- **Podium regular** now takes 3 podiums in a row instead of 5.
- On your profile, achievements are split into **Race achievements** and **Season achievements** (the ones handed out when each season ends, like **Oracle** or **Slipstream king**).
- Achievements are now listed by theme: first steps together, ways to win together, the podium, mishaps...
- Goodbye to the **Wire to wire** achievement for leading every round: in Heat it's impossible. The one for winning from pole is still there.

## [1.17.1] - 2026-11-29

### Changed
- Each driver's **notes** in a race's results are now private to the organiser: they no longer appear in the results table or in articles.

### Fixed
- Correcting a finished race's results no longer wipes the drivers' **team radio** messages, and no longer restarts the Driver of the Day vote.

## [1.17.0] - 2026-11-26

### Added
- Forgot your password? Press **Forgot your password?** on the log-in page and we'll email a link to the address in your profile, so you can choose a new one yourself. The link works for one hour, and only once.
- If you haven't added an email yet, a banner reminds you once so you don't get locked out. You can keep it just for recovering your password: untick all the topics and we won't send you anything else.

### Changed
- Unsubscribing from emails keeps your address for password recovery. To remove it completely, clear it in **My profile**.

## [1.16.0] - 2026-11-25

### Added
- If you haven't made your **podium prediction** yet, the **Next race** card on the home page and the race page remind you, with the button to make it right there. The reminder goes away as soon as you do.

## [1.15.2] - 2026-11-20

### Changed
- Each driver's profile now takes on the colour of their favourite car: buttons, badges and highlights use it instead of the league red. Yellow stays bright yellow, with the text kept readable, and black cars get a graphite tone so they still show up on the dark bars.

## [1.15.1] - 2026-11-10

### Fixed
- Driver names mentioned in articles sit better in the text: their colour stripe no longer crowds the word before, and commas and full stops follow the name straight away.

## [1.15.0] - 2026-11-09

### Added
- Articles can be written as an **interview**: a red **P** marks each question and an **R** in the driver's car colour marks each answer, so it's easy to tell who's talking.

## [1.14.1] - 2026-11-08

### Changed
- A race can now have up to **12 seats** instead of 8.

## [1.14.0] - 2026-11-05

### Added
- **Japan** can now be recorded round by round: its race pages get the lap chart, the replay and the race stats, and its circuit page shows the **Track map**, with the start straight drawn as a bridge over the stretch that runs underneath.
- The **Netherlands** can now be recorded round by round too, with the lap chart, the replay, the race stats and the **Track map** on its circuit page.
- **Mexico** too: lap chart, replay, race stats and its **Track map**.

### Changed
- The **USA**, **Italy**, **Great Britain** and **Spain** track maps have been touched up: the track and its spaces follow the board more closely.

## [1.13.1] - 2026-11-05

### Added
- **Spain** can now be recorded round by round too: its one long lap, tunnels included, gets the lap chart, the replay and the race stats, and its circuit page shows the **Track map**.

## [1.13.0] - 2026-11-05

### Added
- **Great Britain** and **Italy** can now be recorded round by round, like the USA and France: their race pages get the lap chart, the replay and the race stats, and their circuit pages show the **Track map**.

### Changed
- The **USA** track map has been touched up: the track and its spaces follow the board more closely, and a corner's speed limit sits in a better place.

## [1.12.1] - 2026-11-04

### Fixed
- On phones, the **Title fight** card on the **Standings** page no longer runs off the screen and makes the whole page slide sideways: each driver's gap and maximum points now sit under their name.
- On narrower phones, the header no longer makes every page slide sideways when you're logged in: the site name now wraps onto two lines when it needs to.
- On phones, the **Stats** and **Drivers** pages no longer slide sideways either.
- On phones, the **Leader** card on the **Standings** page now takes the full width, so long names are no longer cut off.

## [1.12.0] - 2026-11-03

### Added
- Circuit pages now show the **Track map** when the circuit has one (USA and France for now): the same drawing as the recorder, with its corners, speed limits and the spaces left to each corner.

## [1.11.1] - 2026-10-26

### Changed
- In the **Standings** table, each race column now shows the circuit's flag next to R1, R2…, so you can tell at a glance where each race was run (hover it for the circuit's name). Thin lines now separate the points, the gap/wins/podiums and the races, and the arrows with places gained or lost since the last race are gone.
- On phones and tablets, the **Standings** table now shows every race too: swipe it sideways to see them.

## [1.11.0] - 2026-10-25

### Added
- Every circuit has its own page: how many races it has hosted, the king of the track, how often the pole sitter wins, the biggest comeback, every driver's record there, the full race history and the next races booked on it. Find them all under **Circuits** on the Races page, or tap a track's name on a race page or in the Stats tracks table.

### Changed
- The **Pass.** column in a recorded race's data now counts every car a driver passes, even if they're passed back later in the same round. Before, it counted the places gained each round, so passing two cars and then losing one place counted as one.

### Removed
- The **Corners** card of recorded races: crediting every pass to a whole corner-to-corner stretch didn't say much about where the overtakes really happen.

### Fixed
- On the track maps (recorder and replay), the spaces now bend with the track instead of cutting straight across the curves, which left dark gaps in tight corners.
- On phones, the track section of an upcoming race no longer makes the whole page scroll sideways.

## [1.10.0] - 2026-10-24

### Added
- **France** can now be recorded round by round, like the USA: its race page gets the lap chart, the replay and the race stats.

### Changed
- For admins recording a race: the map now shows, beside each space, how many spaces are left before the next corner, the same numbers as on the board, so it's easier to find where each car ended up.

## [1.9.0] - 2026-10-23

### Added
- Races can be announced with just a month while the day is still to be decided. They show "December 2026 · date to be decided", with a **Pick a date** button on the race page that leads to the date poll; the countdown and the calendar invite appear once the day is set. For admins: tick **Date to be decided** in the race form and choose the month, then use **Schedule race** on the date poll to give it a day.

### Changed
- **When do we race?** Drivers who haven't raced yet now count too: they appear under **Still to answer** and in the number of drivers who have answered.

### Fixed
- **News:** articles are now laid out on a plain white page under the title, instead of over the striped background, so they're easier to read.

## [1.8.0] - 2026-10-23

### Added
- **When do we race?** Help pick the date of the next race: when the organiser opens a poll, mark each day as *Can do*, *Maybe* or *Can't* with a tap, or fill in all your remaining days at once. **Best days** shows the days most drivers can make and who's missing. Open it from the banner on the home page or **Pick a date** on the Races page; if you get race emails, you'll get one when a poll opens.
- For admins: open a poll over one to three months, block the days you can't do, and use **Schedule race** on any day to create a race on that date, or to move a race that's already scheduled there (its sign-up deadline moves with it). Saving the race closes the poll.

## [1.7.0] - 2026-10-23

### Added
- **Driver of the Day:** admins can close the vote early (for example once everyone has voted), and the winner is announced straight away.

### Changed
- Race photos show who uploaded each one, and the full caption instead of cutting it off.

### Fixed
- **Team radio:** the last letter of some drivers' names is no longer cut off, and longer names have more room.
- Long driver names no longer make the standings on the home page scroll sideways, and your name in the top bar stays on one line; both are shortened with "…" instead.

## [1.6.1] - 2026-10-19

### Changed
- **Podium prediction:** you make or change your pick in a pop-up, and everyone's picks are on the race page as soon as they're made, no longer hidden until the start.

## [1.6.0] - 2026-10-19

### Added
- This **What's new** page, linked from the version number at the bottom of every page.

## [1.5.1] - 2026-10-19

### Changed
- The next race on the home page shows the day of the week with its date.

### Fixed
- Charts, the race replay and the lap chart fit narrow phone screens instead of spilling off the side.
- The upcoming race page no longer overflows on phones.

## [1.5.0] - 2026-10-16

### Added
- **Season in review:** a Wrapped-style page for each driver and season, linked from the profile. Your numbers, best day, biggest comeback, nemesis and favourite victim, favourite car and track, spins, slipstreams, Driver of the Day awards, prediction points and the badges you earned.
- **Team radio:** after a race you drove, leave one short line about it (up to 140 characters). It shows under the results, broadcast-radio style, and you can change or clear it later.
- **Report data** for organisers: one download per race with everything needed to write its report or preview.

## [1.4.0] - 2026-10-16

### Added
- **Driver of the Day:** for a week after the results, the race's drivers vote for another driver of that race. The tally stays hidden until voting closes; the winner gets a notification and a badge.
- **Podium predictions:** until the race starts, anyone in the league can pick the top three, themselves included. 3 points per exact place, 1 for a podium driver in another place. Picks stay private until the start. The standings page keeps a season **Oracle** table, with badges for an exact podium and the season's best predictor.
- **Chances:** upcoming races show each confirmed driver's chance of a win and of a podium, worked out from recent form and history at the track.
- **Title fight:** while a season is running, the standings show the points left, who can still be champion and what the leader needs at the next race to seal it.

### Changed
- Shared race links preview the grid before the race and the podium after it.

## [1.3.0] - 2026-10-16

### Added
- **Round-by-round race log:** the organiser can log a race from a phone at the table, tapping where each car ends every round. The results sheet fills itself in at the end.
- Logged races get a **replay** on the track map, a **lap chart**, per-driver numbers (overtakes, slipstreams, spins, rounds led) and **JSON / CSV** downloads.
- **Moment of the race** (the biggest climb in a single round) and **rivalry of the race** (the pair that swapped places most often).
- **Corners heat map:** where the passes, slipstreams and spins happened, corner by corner.
- **Replay video**, recorded in your browser and ready to send on WhatsApp from a phone.
- Four new badges: *Wire to wire*, *Last gasp*, *Spin and podium* and *Slipstream king*.
- The head-to-head grid counts how many times two drivers swapped places in logged races.

## [1.2.0] - 2026-10-15

### Added
- **Emails** (optional): add an address in your profile and pick what you want to hear about: new races, results or news. Every email has a one-click unsubscribe link.
- The site can run **in English** for leagues that want it.
- Guides for anyone who wants to run their own league, and an MIT licence.

## [1.1.0] - 2026-10-15

### Added
- **News:** previews, race reports, news and rules from the organiser. Articles can include live race cards, results, podiums, standings and driver cards, plus images and a cover photo.
- **Mentions:** write `@username` to link a driver.
- **Comments** on articles, with replies.
- **Notification bell:** when someone mentions you, replies to you or the results of a race you drove are published.
- **Activity feed:** new drivers, races, sign-ups, results, photos and seasons, also on the home page.
- Shared article links show a preview image.

## [1.0.0] - 2026-10-14

The first version the league used.

### Added
- **Welcome step** after signing up: photo, favourite colour and bio.
- **Spins (trompos):** every result records how many times the driver spun out, with a *Most spins* record and a *Spin* badge.
- **Race calendar:** the races page has a month-by-month calendar besides the list.
- Races can be announced as **Coming soon** before sign-up opens.
- Your own name is highlighted wherever it appears, and your line stands out in the points chart.

### Changed
- In Heat everyone finishes, so retirements are gone: every result has a position.
- Drivers without a photo get a helmet with their initial, and your avatar in the header takes your favourite colour.
- New logo: a rev gauge whose needle sweeps to the redline.
- Redesigned race countdown.

## [0.2.0] - 2026-10-13

### Added
- **Achievements:** season trophies for the top three, and badges like *From the back*, *Hat-trick* or *Globetrotter*, all worked out from the results.
- **Sharing:** send a race on WhatsApp, copy its link or add it to your calendar. Shared links show a preview image.
- **Track history** on upcoming races: past winners, the king of the track, the biggest comeback and each entrant's record there.
- **LED countdown** to the next race on the home page, and a slim season bar on top.
- The track's country flag in each race banner.
- Add the site to your phone's home screen, with its own icon.
- Organisers can rename drivers, reset passwords and manage admins.

### Changed
- The podium stands out in the standings and race results.
- The races list is one column of timing rows, each with its podium.

## [0.1.0] - 2026-10-13

The first build.

### Added
- Accounts for every driver.
- Races with sign-up, limited seats and an automatic waitlist.
- Results with points, the podium and race photos.
- Standings with countback tie-breaks and a points chart.
- Driver profiles with career numbers, form and race history.
- Statistics: records, head-to-head, win rate by starting position, tracks, car colours and upgrade cards.

[Unreleased]: https://github.com/DevJav/HeatChampionship/compare/v1.24.0...HEAD
[1.24.0]: https://github.com/DevJav/HeatChampionship/compare/v1.23.2...v1.24.0
[1.23.2]: https://github.com/DevJav/HeatChampionship/compare/v1.23.1...v1.23.2
[1.23.1]: https://github.com/DevJav/HeatChampionship/compare/v1.23.0...v1.23.1
[1.23.0]: https://github.com/DevJav/HeatChampionship/compare/v1.22.0...v1.23.0
[1.22.0]: https://github.com/DevJav/HeatChampionship/compare/v1.21.0...v1.22.0
[1.21.0]: https://github.com/DevJav/HeatChampionship/compare/v1.20.3...v1.21.0
[1.20.3]: https://github.com/DevJav/HeatChampionship/compare/v1.20.1...v1.20.3
[1.20.1]: https://github.com/DevJav/HeatChampionship/compare/v1.20.0...v1.20.1
[1.20.0]: https://github.com/DevJav/HeatChampionship/compare/v1.19.0...v1.20.0
[1.19.0]: https://github.com/DevJav/HeatChampionship/compare/v1.18.0...v1.19.0
[1.18.0]: https://github.com/DevJav/HeatChampionship/compare/v1.17.1...v1.18.0
[1.17.1]: https://github.com/DevJav/HeatChampionship/compare/v1.17.0...v1.17.1
[1.17.0]: https://github.com/DevJav/HeatChampionship/compare/v1.16.0...v1.17.0
[1.16.0]: https://github.com/DevJav/HeatChampionship/compare/v1.15.2...v1.16.0
[1.15.2]: https://github.com/DevJav/HeatChampionship/compare/v1.15.1...v1.15.2
[1.15.1]: https://github.com/DevJav/HeatChampionship/compare/v1.15.0...v1.15.1
[1.15.0]: https://github.com/DevJav/HeatChampionship/compare/v1.14.1...v1.15.0
[1.14.1]: https://github.com/DevJav/HeatChampionship/compare/v1.14.0...v1.14.1
[1.14.0]: https://github.com/DevJav/HeatChampionship/compare/v1.13.1...v1.14.0
[1.13.1]: https://github.com/DevJav/HeatChampionship/compare/v1.13.0...v1.13.1
[1.13.0]: https://github.com/DevJav/HeatChampionship/compare/v1.12.1...v1.13.0
[1.12.1]: https://github.com/DevJav/HeatChampionship/compare/v1.12.0...v1.12.1
[1.12.0]: https://github.com/DevJav/HeatChampionship/compare/v1.11.1...v1.12.0
[1.11.1]: https://github.com/DevJav/HeatChampionship/compare/v1.11.0...v1.11.1
[1.11.0]: https://github.com/DevJav/HeatChampionship/compare/v1.10.0...v1.11.0
[1.10.0]: https://github.com/DevJav/HeatChampionship/compare/v1.9.0...v1.10.0
[1.9.0]: https://github.com/DevJav/HeatChampionship/compare/v1.8.0...v1.9.0
[1.8.0]: https://github.com/DevJav/HeatChampionship/compare/v1.7.0...v1.8.0
[1.7.0]: https://github.com/DevJav/HeatChampionship/compare/v1.6.1...v1.7.0
[1.6.1]: https://github.com/DevJav/HeatChampionship/compare/v1.6.0...v1.6.1
[1.6.0]: https://github.com/DevJav/HeatChampionship/compare/v1.5.1...v1.6.0
[1.5.1]: https://github.com/DevJav/HeatChampionship/compare/v1.5.0...v1.5.1
[1.5.0]: https://github.com/DevJav/HeatChampionship/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/DevJav/HeatChampionship/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/DevJav/HeatChampionship/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/DevJav/HeatChampionship/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/DevJav/HeatChampionship/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/DevJav/HeatChampionship/compare/v0.2.0...v1.0.0
[0.2.0]: https://github.com/DevJav/HeatChampionship/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/DevJav/HeatChampionship/releases/tag/v0.1.0
