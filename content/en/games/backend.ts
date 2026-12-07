import type { GameWords } from "@/content/game-schema";

const backend: GameWords = {
  island: "backend",
  stages: [
    {
      title: "Routing",
      goal: "Write `route` so that every request reaches the service it belongs to.",
      beats: [
        "A server is a program that waits for requests and answers them. Each request has a method, what it wants to do (`GET` reads, `POST` sends something new), and a path, the address it asks for, such as `/menu/tea`.",
        "One café server holds several services: `menu` shows the menu, `orders` takes and shows orders. The router reads every request and sends it to its service; an address that belongs to none gets `notFound`, the famous 404.",
        '`request.path.startsWith("/menu")` is true for `/menu` and for everything under it. Press “Run the traffic” and watch where the dots land: a ringed dot went to the wrong service.',
      ],
      success:
        "All twelve requests reach the right service: reading the menu goes to `menu`, everything about orders to `orders`, and the rest to `notFound`.",
      hints: [
        "Which requests does the starter send to `notFound` although a service exists for them?",
        "`/orders/12` and `/orders` start the same way. Which string method checks how a text begins?",
        "`POST /menu` tries to change the menu, which no one may do here. What besides the path must the menu’s rule look at?",
      ],
    },
    {
      title: "Cache",
      goal: "Add a cache to `handle` so that answers come fast and stay right.",
      beats: [
        "The database keeps the café’s data safely, but each query takes it 400 milliseconds, and it answers one query at a time. Thirty requests a few seconds apart already make a queue.",
        "A cache is a fast notebook next to the server: once an answer has come from the database, write it down, and the next time the same thing is asked, read it from the notebook instead of asking again.",
        "Here the cache is a `Map`. `cache.has(key)` says whether something is written under a key, `cache.get(key)` reads it and `cache.set(key, value)` writes it. Choose the key well: the answer depends on the path.",
      ],
      success:
        "Every answer is the one the database holds, and the average answer takes 300 milliseconds or less.",
      hints: [
        "Watch the database in the run: how many requests wait there, and how many of them ask for the same thing?",
        "Before asking the database, what could the server check first, and what should it do with an answer that did come from the database?",
        "If everything is written under one key, what does a request for `/prices/tea` get after one for `/menu`? What in the request tells the answers apart?",
      ],
    },
    {
      title: "Load balancer",
      goal: "Write `pick` so that the three servers share the traffic and no request is dropped.",
      beats: [
        "One server can’t keep up: it holds four requests at most, and every request beyond that is dropped. So there are three, and a load balancer chooses which one gets each request.",
        "The servers differ: two take two ticks per request, the third, an old machine, takes six. `servers[i].waiting` is how many requests server `i` holds right now.",
        "Taking turns sounds fair, but the old server would get as much as the fast ones. A better balancer looks at the servers before it chooses.",
      ],
      success: "All 48 requests are served, and none is dropped at a full server.",
      hints: [
        "With the starter every request goes to server 0. What happens to it after four requests?",
        "If the requests take turns, 0, 1, 2, 0, 1, 2, which server falls behind, and why?",
        "Which server would you hand a new request to if you could see how many each one is holding? How do you find the smallest `waiting` with a loop?",
      ],
    },
    {
      title: "DDoS Wave",
      goal: "Fix the limit and the balancer so that the users get through the bots’ wave.",
      beats: [
        "A DDoS wave is coming: two bots flood the server with requests, many times more than any person sends. The servers fill up with the bots’ requests, and the real users are dropped.",
        "A rate limit lets each address send only so many requests a second and turns the rest away with code 429. There are three bugs: two in `allow` and one in `pick`. You have three minutes.",
      ],
      success:
        "At least 34 of the 36 users’ requests are served before the time is up, the bots notwithstanding.",
      hints: [
        "`allow` counts the requests, but does what it returns depend on the count at all?",
        "The limit is per second. The variable `second` is computed: is it used anywhere? What happens to a user whose count never starts again?",
        "In `pick`, the comparison decides which server wins. Does it choose the server with the fewest waiting requests, or the most?",
      ],
    },
  ],
};

export default backend;
