# KovaiDelivery: how to run it

A drone delivery mission control: a Python simulator, a TypeScript backend that makes every decision, and a dashboard to set up a mission and watch it fly.

There is a nicer copy of this page in `INSTRUCTIONS.html`. How it is built and why is in `ARCHITECTURE.md`.

## 1. What you need

| Needed | Version | Check with |
|---|---|---|
| Node.js | 20 or newer | `node -v` |
| Python | 3.10 or newer | `python --version` |
| A bash shell | Git Bash on Windows; the built-in terminal on macOS and Linux | |
| Network access to the project's PostgreSQL database | | setup checks this |

Ports 8100, 4000 and 5173 must be free.

## 2. Set up (once)

Unzip, open a bash shell in the unzipped folder, and run:

```bash
./setup.sh
```

It checks Node and Python, creates the simulator's Python environment, installs the dashboard's packages, checks the backend, and checks that the database answers. It can be run again at any time; it only does what is still missing. The first run takes a few minutes.

It ends with `Setup finished. Next: ./start.sh`. If it stops, the last line says what to fix.

Only for a new, empty database: `./setup.sh --init-db` also creates the tables and loads the default rules. The database that comes with the zip already has both.

The script first checks everything it needs: Node.js 20 or newer with npm, Python 3.10 or newer with its venv and pip modules, curl, the three project folders, the backend's packages, and internet access to npm and PyPI when something is still to install. If anything is missing it lists each item with how to install it on your system, and stops without installing or changing anything. To run only this check: `./setup.sh --check`.

## 3. Start

```bash
./start.sh
```

It starts the three parts, waits until each one answers, and prints the addresses:

| What | Address |
|---|---|
| **Dashboard (open this)** | http://localhost:5173/kovai/admindashboard/ |
| Backend GraphQL | http://localhost:4000/kovai/graphql |
| Backend REST | http://localhost:4000/kovai/1.0.0/simulation |
| Simulator API docs | http://127.0.0.1:8100/docs |

Keep the window open. Press `Ctrl+C` to stop all three. Logs are in the `logs` folder.

## 4. Run a mission

Open the dashboard. The **Setup** page has four steps, top to bottom.

### Step 1: Clear old data

If drones and orders are left from an earlier mission, steps 2 to 4 are locked. Click **Clear old data**, then **Yes, clear everything**. This removes the drones, the orders and the flight records of earlier missions. The list of past missions and their scores is kept.

### Step 2: Drones

Start the fleet one of two ways, then add single drones by hand if you like.

- **Import**: the simulator's own fleet. Pick `full` for 100 drones.
- **Generate**: say how many Speedster, Standard and Heavy drones you want.
- **Add a drone**: one drone with your own capacity, speed and battery use.

| Model | Carries | Speed | Battery used per unit flown |
|---|---|---|---|
| Speedster | 2 kg | 3 | 2% |
| Standard | 5 kg | 2 | 3% |
| Heavy | 10 kg | 1 | 5% |

### Step 3: Deliveries

- **Import**: the simulator's own orders. Pick `full` for 200 orders.
- **Generate with the LLM**: Claude Sonnet writes the orders. Set how many, the heaviest, the farthest, the last tick an order may arrive, and optionally what they should be like, for example "mostly medical for hospitals". Twenty orders take about three seconds. If the model cannot be reached, random orders are created instead and the page says so.
- **Add an order**: one order of your own: description, category, mass, destination and the tick it arrives.

### Step 4: Start run

Give the mission a name, a seed and the maximum number of ticks, then click **Start run**. It flies every drone and order from steps 2 and 3.

The **seed** fixes the weather. The same seed with the same drones and orders gives the same run, so two runs can be compared fairly.

### A good first run

1. Clear old data.
2. Import drones, dataset `full`.
3. Import orders, dataset `full`.
4. Start run with seed `42`.

On this data our own measurement was 146 of 200 orders delivered and no crashes, with 63 drones parked at the end of one-way trips. The organisers' baseline on the same seed delivers 84 with 16 crashes.

## 5. Watch it: the Live mission page

- **Play / Pause** runs the clock; **Step** advances one tick; the numbers 1 to 40 set ticks per second. The "now" figure beside them is the speed really reached: each tick waits for the backend's answer, so busy ticks run slower than the speed you chose, and the figure turns amber when it falls well short.
- **Tiles** across the top: tick, deliveries, service level, crashes, distance, battery used and the efficiency score.
- **Map**: the hub in the centre. Deliveries still to make are drawn in one colour with a shape per category: cross for Medical, triangle for Urgent, diamond for Express, hollow square for Fragile, dot for Standard. One that is on a drone turns blue. Delivered and rejected orders are not drawn. A solid line is a drone's route to its next delivery, a dashed line its flight home. A purple drone icon in a circle is a drone parked after a one-way trip.
- **Rejected orders**: the orders refused at intake, each with its mass, destination and the reason. Closed by default; the title shows the count.
- **Event feed**: what happened each tick, including every time drone watch changed or stopped a drone's action, with the rule that caused it.
- **Drones**: one icon per drone. Colour is its status, the bar is its battery, a ring means it is flying. **Parked** drones have finished a one-way trip: they delivered an order too far to return from and stay there. Click a status in the legend to show only those drones.
- **Weather banner**: clear, windy or stormy. A storm is forced somewhere between tick 100 and 150.

The mission runs to its maximum tick. When every order is delivered or rejected and every drone is home or parked, a warning says nothing is left to do; the clock keeps running until you press Pause.

Rejected orders, Event feed and Drones open and close from their titles.

## 6. The other pages

- **Rules**: the order rules (score per category, what each drone model can carry and reach, how orders are grouped into one trip) and the drone rules (the pre-flight and in-flight safety checks). Change a number, start a new mission, and compare. The `ONE_WAY_TRIPS` rule decides whether drones may be sent to orders they cannot return from; its threshold caps how many drones may be parked.
- **Missions**: every past run with its scores. **Open live** reopens one that is still running.

## 7. If something goes wrong

| What you see | What to do |
|---|---|
| `Port ... is already in use` | Close the program using it, or an earlier `./start.sh`. Or use other ports: `KOVAI_SIM_PORT=8101 KOVAI_API_PORT=4001 KOVAI_WEB_PORT=5174 ./start.sh` |
| `the database ... did not answer` | The database is not reachable from this network. Check the `DB_` values in `server-dev/bdp-kovai-application-service/.env.dev`. |
| `npm could not install the backend's packages` | The backend's framework packages are private and come inside the zip. Unzip again, keeping `server-dev/bdp-kovai-application-service/node_modules`. |
| A part stops while starting | `start.sh` prints the last lines of its log. The full logs are in `logs`. |
| A running mission says it no longer exists | The backend or simulator was restarted. A mission in flight is held in memory. Start a new one. |
| Deliveries stop near 62 instead of about 146 | The database still has the earlier rules. In `server-dev/bdp-kovai-application-service` run `ENV=dev npm run reset-default-rules`, then start a new mission. |
| Generate with the LLM gives random orders | The AWS Bedrock keys in `.env.dev` are missing or not valid. Everything else works without them. |

The database is shared by everyone using this zip. **Clear old data** clears it for all of them.
