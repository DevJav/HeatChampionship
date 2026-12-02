# A tour of the site

[← Back to the README](../README.md)

The screenshots come from the English demo league (see [Try it with demo data](../README.md#try-it-with-demo-data)), logged in as the demo driver Maya. The logged-in driver's name is highlighted in red wherever it appears.

- [Home](#home)
- [Races](#races)
- [Before a race](#before-a-race)
- [After a race](#after-a-race)
- [Logging a race round by round](#logging-a-race-round-by-round)
- [Standings](#standings)
- [Statistics](#statistics)
- [Drivers](#drivers)
- [Driver profiles](#driver-profiles)
- [News](#news)
- [Articles and comments](#articles-and-comments)
- [Activity and notifications](#activity-and-notifications)
- [Admin panel](#admin-panel)

## Home

![Home page](screenshots/home.png)

The front page answers "what's next?" at a glance:
- a bar with the current season, how many rounds have been raced and who's leading;
- the **next race**, with an LED countdown to the start, the seats taken and your own sign-up button;
- the top five of the **standings**;
- the podium of the **last race**;
- the latest **news** and **activity** down the side.

## Races

<p>
  <img src="screenshots/races-calendar.png" alt="Race calendar" width="72%">
  <img src="screenshots/mobile-races.png" alt="Race list on a phone" width="25%">
</p>

Every race of every season, as a **list** (upcoming first, then past races grouped by season, each with its podium) or as a **month calendar**. The whole site works on phones too, as the race list on the right shows.

**When do we race?** (`/carreras/fecha`, linked from the races page and from a banner on the home page while a poll is open) helps pick the next race's date. The organiser opens a poll over one to three months and blocks the days that don't work. Drivers pick *Can do*, *Maybe* or *Can't* and tap days, or fill in all their remaining days at once. Every tap saves straight away. Each day shows how many drivers can make it, and **Best days** ranks the days (a *maybe* counts as half) with who's in, who might be, who's out and who hasn't answered yet.

## Before a race

![Upcoming race page](screenshots/race-upcoming.png)

Each race has its own page, with the track's country flag in the banner. Before the race it's all about signing up:
- **The grid** shows who has a seat, plus the **waitlist**. Seats go in sign-up order. When the race is full, new players join the waitlist, and if someone withdraws the first person waiting moves up automatically.
- **Sign-up** shows how many seats are left and the deadline, with a button to join or withdraw. Players can withdraw until the race starts; signing up again puts you at the back of the queue.
- **Sharing:** a WhatsApp message (with the date, place and seats left), a copy-link button, a calendar invite with a reminder 2 hours before, and a Google Calendar link. Shared links show a preview image with the track, flag and sign-up status.
- **At this track:** the track's history in the championship. It shows how many races were held there, who has won it most, how often the driver starting first wins, the biggest comeback, each entrant's record there and the latest podiums.

## After a race

![Finished race page](screenshots/race-results.png)

Once the organiser enters the results, the page switches to the **podium** and the **full results**: finishing and starting position (with places gained or lost), the upgrade cards each driver used, spins and notes. Upcoming races show each confirmed driver's **chances** of a win and a podium, worked out for fun from recent form and history at that track. Until a race starts, anyone in the league can **predict the podium** (3 points per exact place, 1 for a podium driver in another place). The race page lists everyone's picks (and, once it's finished, their points); you can change yours from a pop-up until the start. The standings page keeps a season **Oracle** table, and badges go to an exact podium call and the season's best predictor. Each driver can add a **team radio** line about their race (up to 140 characters), shown under the results and included in the JSON download for race reports. For a week after the results, the race's drivers vote for the **Driver of the Day** (not themselves); the tally stays hidden until voting closes, and the winner gets a badge. It also lists the **achievements unlocked** in that race, and the race's drivers can upload **photos** of the final board.

## Logging a race round by round

During the race the organiser can log it from a phone with **Log race** (a button on the race page, for admins). It only needs the end of each round:
- **Starting grid:** the confirmed drivers, ordered with arrows or a random draw, each with a car colour (their favourite one by default).
- **Each round:** the map zooms in on the car whose turn it is and lights up the spaces it can reach; tap where it finished, in turn order. The spot within a space, the turn order and the running order are worked out from the positions. Slipstreams and spins are one tap after placing the car, and the odd spin-out that lands out of order can be swapped.
- **Saving** happens after every change, with a copy on the phone in case there's no signal.
- When everyone has crossed the line, **Go to results** opens the results sheet already filled in (positions, grid, spins and colours).

Organisers also get a **Report data** button on every race: a Markdown dossier with everything needed to write its report or preview (results, team radio, the round-by-round log, standings and title fight, season results, track history, careers, achievements, Driver of the Day and predictions), ready to paste into a chat with an AI or hand to whoever writes the article.

Once a round is closed, the race page shows a **round by round** section: the **moment of the race** (the biggest climb up the order in a single round) and the **rivalry of the race** (the pair that swapped places most often), an animated replay on the track map, a lap chart, a **corners** heat map (passes on each stretch of track, with spins and slipstreams per corner), per-driver numbers (overtakes, slipstreams, spins, average and best move, rounds led) a **video** of the replay, recorded in the browser and ready to share on WhatsApp from a phone, and downloads as **JSON** (a self-describing document, handy for writing the race report) or **CSV**. For now the USA, Italy, France, Great Britain, Spain, Japan, Netherlands and Mexico tracks have a map; the others need their card traced into `src/lib/race-log/`.

## Standings

![Standings](screenshots/standings.png)

The championship table: points, gap to the leader, wins, podiums and each round's result. Ties are broken by countback (most wins, then most second places, and so on), and arrows show who moved up or down since the previous race. Once a season has two or more races, a chart shows how the points built up round by round. While a season is running, a **title fight** card shows the points still up for grabs, who can still be champion and what the leader needs at the next race to seal it. Past seasons are one click away.

## Statistics

![Statistics](screenshots/stats.png)

Numbers for the whole championship or a single season:
- the **roll of honour**, with the top three of every finished season;
- **records**: most wins, podiums and points, win and podium streaks, best average finish, biggest comeback, win from furthest back, most spins. Streaks count consecutive races a driver took part in, so missing a month doesn't break one;
- a table comparing every driver;
- a **head-to-head** grid: how often each driver finished ahead of each other, and how many times they swapped places in races logged round by round;
- the **win rate by starting position**;
- per-track winners, and results by car colour and by upgrade card.

## Drivers

![Drivers](screenshots/drivers.png)

Every driver in the championship, most points first. Each card shows their season trophies, career numbers and recent form.

## Driver profiles

![Driver profile](screenshots/profile.png)

A driver's own page: career stats, **achievements**, recent form, best track and full race history. Players edit their own name, photo, bio, favourite car colour and password from "My profile". Each driver also has a **season in review** page, Wrapped style: their numbers, best day, biggest comeback, nemesis and favourite victim, favourite car and track, spins, slipstreams, Driver of the Day awards, prediction points and the badges earned that season.

Achievements are worked out from the results, so nothing is entered by hand. When a season finishes, its top three get the **Champion**, **Runner-up** and **Third** trophies. Badges cover things like winning from last on the grid, gaining 4 or more places, three wins in a row, five podiums in a row, winning at three different tracks, racing every race of a season or reaching the podium after a spin. Races logged round by round add a few more: leading every round, winning by passing the leader in the final round, and the season's most slipstreams. Badges not earned yet are listed under "Still to earn". The definitions and thresholds are in [`src/lib/achievements.ts`](../src/lib/achievements.ts).

## News

![News](screenshots/news.png)

Articles from the organiser, filtered by category: **previews**, **race reports**, **news** and **rules**. An article can be pinned to the top. When it belongs to a race, it uses that race's flag as its banner (unless it has its own cover image) and is also linked from the race page.

## Articles and comments

![Race report article](screenshots/article.png)

Articles are written in Markdown, and a few things make them more than plain text:
- **Mentions:** `@username` links to the driver's profile (with their car colour) and notifies them.
- **Interviews:** a paragraph starting with `P:` (or `Q:`) is a question, and one starting with `R @username:` (or `A @username:`) is that driver's answer, marked with an R in their car colour. An answer of several paragraphs goes in a quote (`> R @username: …`).
- **Live blocks:** a race card (countdown and sign-up before the race, podium after), a results table, a podium, the standings after a race, the current standings or a driver card. They always show current data, so a preview written before the race shows the podium once it's over. The editor inserts them from the toolbar; in the text they look like `{{podio:<race id> | Round 1 · Italy}}`.

Logged-in players can **comment**, reply and mention each other.

## Activity and notifications

![Activity feed](screenshots/activity.png)

The **activity feed** follows the life of the league: new drivers, races announced, sign-up opening, sign-ups and withdrawals, results, photos, and seasons starting and finishing. The latest entries also appear on the home page.

The **bell** in the header is personal: it tells you when someone mentions you, replies to your comment, or the results of a race you drove in are published.

## Admin panel

![Entering results in the admin panel](screenshots/admin-results.png)

The organiser runs everything from **`/admin`** (shield icon in the header):

| Section | |
|---|---|
| **Overview** | Open or close registration for new players. |
| **Drivers** | Rename players, reset forgotten passwords (it can generate an easy one to read out), and choose their role: driver, PR (*RR. PP.*: opens only the Instagram panel) or admin. |
| **Races** | Create a race with its season, track, date (or just the month, with the day *to be decided*), place, seats and optional sign-up deadline. *Draft* hides it, *Sign-up open* lets players join, *Sign-up closed* stops new sign-ups. You can also add or remove drivers yourself, even when sign-up is closed. **Date poll** opens the date poll: on any of the best days, **Schedule race** creates a race on that date or moves one that's already scheduled there, and saving the race closes the poll. |
| **News** | Write articles with a toolbar, drag-and-drop images and a live preview. |
| **Seasons** | Seasons and their points table. Only one season can be in progress at a time. Changing the points table re-scores that season's finished races. |
| **Tracks / Upgrades / Colours** | The catalogues: tracks (with country flag and default laps), upgrade cards and car colours. Anything already used can be deactivated but not deleted. |
| **Instagram** | Images for the league's Instagram, in the site's style, as 4:5 posts or 9:16 stories: next race, results (a carousel: podium and full classification), standings after a race, a driver intro (one driver, or all of them as a carousel) and a free-text announcement. Pick the data, check the preview and download. Drivers with the PR role see this tab only, from the megaphone in the header, so someone else can run the account. |

**Entering results** (screenshot above): after the race, open it in admin and click **Results**. For each driver pick the finishing position (everyone finishes in Heat), starting position, car, upgrade cards and number of spins, plus an optional note. Points are previewed live from the season's table. Saving awards the points, marks the race finished and notifies the drivers. You can edit or void the results later.
