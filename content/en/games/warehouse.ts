import type { WarehouseWords } from "@/content/warehouse-schema";

// The words of Warehouse-Server: one key per mission, in the order of content/games/warehouse.ts.
// Translated from the Russian, in which the game was written.
const words: WarehouseWords = {
  "warehouse-first-gate": {
    title: "The first gate",
    goal: "Put a gate between the dock and the `users` desk and write the route for `GET /users` into its table.",
    beats: [
      "This is Warehouse-Server. A server is a program that takes requests and answers them, as a warehouse takes orders. Each request arrives at the dock as a parcel, and its answer lights a lamp: ● 2xx is a success, ▲ 4xx a wrong request, ■ 5xx a failure of the warehouse.",
      "A request has two main parts. The method says what to do: `GET` reads, `POST` sends something new, `DELETE` removes. The path is the address of what is asked about, such as `/users`, the list of users. A parcel’s colour is its method.",
      "The gate reads the method and the path and looks them up in its route table to choose the belt a parcel rides. A row of the table is a method, a path and the desk to go to. A request with no row gets 404: “not found”.",
    ],
    success:
      "all three `GET /users` requests get 200 and the list of users, and the other four get 404.",
    learned:
      "A server picks who answers a request by its method and path, and answers 404 to an address it does not know.",
    hints: [
      "Which machine is missing between the dock and the `users` desk?",
      "What method and what path does the request that must reach the desk have?",
      "Why must `POST /users` get 404, although its path is the same?",
    ],
    checks: [
      "The gate stands on its pad, and the belts lead from the dock to the desk.",
      "Every `GET /users` gets 200.",
      "Every other request gets 404.",
    ],
    places: {
      dock: "Dock",
      users: "Users desk",
      gate: "Gate pad",
    },
  },
  "warehouse-routes": {
    title: "Routes",
    goal: "Write the gate’s function `route(request)`, which sends each request about orders to its own desk.",
    beats: [
      "Now code runs the gate. A function is a named piece of code: the warehouse calls `route(request)` for every parcel, and it returns (`return`) the name of a desk. A name no belt leads to gives 404.",
      "There are three desks: `orders` shows every order (`GET /orders`), `create` takes a new one (`POST /orders`), and `order` shows one order, such as `GET /orders/12`. The part `12` changes: it is the order’s number, written `:id`.",
      'The method `split` cuts a string into parts: `"/orders/12".split("/")` gives `["", "orders", "12"]`. A list of parts has a length, `parts.length`, and `parts[1]` is the second part: counting starts at zero.',
      'Everything else, such as `DELETE /orders/7`, `PUT /orders/3`, `/users` and `/orders/12/items`, must get 404. For that, return a name the warehouse does not have, such as `"none"`.',
    ],
    success:
      "each of the eleven requests gets the answer the right gate gives: orders ride to their desks, and the rest get 404.",
    learned:
      "A router is a function with conditions: it splits the path into parts and picks a handler.",
    hints: [
      "How many parts does `split` give for `/orders`, and how many for `/orders/12`?",
      "How do `GET /orders` and `POST /orders` differ, if their path is the same?",
      "How many parts does the path `/orders/12/items` have, and what answer must it get?",
    ],
    checks: ["Every request gets the answer the right gate gives."],
    places: {
      dock: "Dock",
      orders: "All-orders desk",
      order: "One-order desk",
      create: "New-orders desk",
      gate: "Gate",
    },
  },
  "warehouse-status": {
    title: "Status codes",
    goal: "Teach the function `respond(request, db)` to answer with the right code: 200, 201, 400 or 404.",
    beats: [
      "Every answer of a server carries a status code, a three-digit number that tells how things went. 200 is “here you are”, 201 “created”, 400 “the request is wrong”, 404 “there is no such thing”, 500 “the warehouse itself broke”.",
      "`respond` returns an object, a set of named fields in curly braces: `status`, the code, and `body`, what the client receives. `db.get(request.path)` takes an order from the rack, or `null` if there is none.",
      "`POST /orders` brings a new order in `request.body`. It is good only if it has `item`, a string with the name of a thing, and `qty`, a quantity above zero. Otherwise the sender made a mistake.",
      'A new order gets the number “how many orders there are, plus one”: `db.keys("/orders/").length` counts them. Put the order on the rack with `db.set(path, order)` and return it in the body of the answer.',
    ],
    success:
      "the desk answers every request as the right one does: an order found is 200, one not found 404, a good new one 201, a wrong one 400.",
    learned:
      "A status code says what happened: 200 is done, 201 is created, 400 is a bad request, 404 is not found.",
    hints: [
      "What does `db.get` return when there is no order with that number, and which code is then more honest than 200?",
      "With which code does a server say “created”, and with which “the request is wrong”?",
      'What is wrong with an order whose `qty` is 0 or the string `"two"`, and how do you check that a quantity is above zero?',
    ],
    checks: [
      "Every order found comes with 200 and the right body.",
      "Every request for an order that does not exist gets 404.",
      "Every good new order gets 201 and is kept on the rack.",
      "Every wrong new order gets 400.",
    ],
    places: {
      dock: "Dock",
      desk: "Orders desk",
      rack: "Orders rack",
    },
  },
  "warehouse-guards": {
    title: "Guards",
    goal: "Put a guard at the dock and write `authorize(request)`, so that no one gets in without a pass and only the administrator reaches `/admin`.",
    beats: [
      "Authentication checks who you are: a visitor needs a token, a pass the server gave them when they signed in. Authorisation checks what you may do: a customer may enter the shop, but not the administrator’s office.",
      'The pass is in `request.headers.token`, the role in `request.headers.role`: `"customer"` or `"admin"`. A parcel without a pass has no token at all, and `!request.headers.token` is then `true`.',
      "`authorize` returns `true` to let a parcel through, or a code to turn it away: 401 is “you have not signed in”, 403 “you may not come here”. A code is returned as the gate returned a name: `return` and the number.",
    ],
    success:
      "customers and the administrator with a pass get through, parcels without one get 401, customers at `/admin` get 403, and no customer’s parcel reaches the administrator’s desk.",
    learned:
      "401 means “who are you?” and 403 means “you may not”: first you check who came, then what they may do.",
    hints: [
      "Which of the two refusals does a parcel with no pass at all need, and which a customer at the administrator’s door?",
      "Where in the request is the role, and which of its values may go to `/admin`?",
      "If the guard turns away everyone who goes to `/admin`, what happens to the administrator?",
    ],
    checks: [
      "The guard stands on its pad.",
      "Customers with a pass get the shop: 200.",
      "The administrator gets through everywhere: 200.",
      "Parcels without a pass get 401.",
      "Customers at `/admin` get 403.",
      "No customer’s parcel reaches the administrator’s desk.",
    ],
    places: {
      dock: "Dock",
      gate: "Gate",
      admin: "Administrator’s desk",
      shop: "Shop desk",
      guard: "Guard pad",
    },
  },
  "warehouse-select": {
    title: "Fetch the boxes",
    goal: "Write a query that fetches the number, item and total of each of Vali’s orders from the rack, the most expensive first.",
    beats: [
      "The rack is a database, and each of its shelves is a table of rows (records) and columns (fields). `customers` holds the customers: `id`, `name`, `city`. `orders` holds the orders: `id`, `customer_id`, `item`, `total`. `customer_id` is the customer’s number.",
      "SQL is the language of questions to a database. `SELECT id, item FROM orders` means “give me these columns of the orders table”. `WHERE` keeps only the rows where a condition holds, and `ORDER BY` sorts: `ASC` up, `DESC` down.",
      "A robot runs your query on the rack. It walks all 60 boxes to find the ones it needs: press “Check” and watch it go.",
    ],
    success:
      "the query returns the number, item and total of each of Vali’s orders, from the most expensive to the cheapest.",
    learned:
      "`SELECT` takes the columns you need, `WHERE` picks the rows, and `ORDER BY … DESC` puts the largest first.",
    hints: [
      "What is Vali’s number in the table `customers`, and in which column of `orders` is that number written?",
      "Which three columns are needed, and what extra does `SELECT *` bring?",
      "Which word makes a sort go from the largest to the smallest?",
    ],
    checks: [
      "The result is the right one: Vali’s orders, from the most expensive to the cheapest.",
    ],
    places: {
      customers: "Customers shelf",
      orders: "Orders shelf",
    },
  },
  "warehouse-join": {
    title: "Two shelves at once",
    goal: "Join the orders over 800 with the customers, so that a name stands beside each order’s number and total.",
    beats: [
      "An order holds only its customer’s number, and the name lies on another shelf. That is how databases keep things: each in one place, linked by a number. To see the name beside the order, the tables are joined.",
      "`JOIN customers ON condition` puts beside each row of `orders` the row of `customers` for which the condition holds: it says which columns must match. A column is written with its table’s name: `orders.total`, `customers.name`.",
      "Without a condition every row stands beside every other, and you get a jumble. The robot now walks to two shelves: it walks through the orders and finds each customer at once by number.",
    ],
    success:
      "the query returns the order’s number, the customer’s name and the total of each order over 800.",
    learned: "`JOIN` links two tables by a number they share, so nothing has to be stored twice.",
    hints: [
      "Which column of `orders` says whose order it is, and which column of `customers` must it match?",
      "Why does the starter show `customer_id` rather than a name, and in which table is the name?",
      "When a query has two tables and both have an `id`, how do you say which `id` you mean?",
    ],
    checks: ["The result is the right one: the number, name and total of each order over 800."],
    places: {
      customers: "Customers shelf",
      orders: "Orders shelf",
    },
  },
  "warehouse-write": {
    title: "Writing to the shelf",
    goal: "Add Gulnora’s order of a lamp (`lamp`) for 120, turn order 12 into a rug (`rug`) and cancel order 7.",
    beats: [
      "A server writes as well as reads: `POST /orders` puts a new row on the shelf, an edit changes an old one, a cancel removes one. SQL has three commands for this: `INSERT`, `UPDATE` and `DELETE`.",
      "`INSERT INTO orders (customer_id, item, total) VALUES (1, 'tea', 50)` adds a row, and the database gives it an `id` itself. `UPDATE orders SET item = 'cup'` changes a column, `DELETE FROM orders` removes rows.",
      "Careful: `UPDATE` and `DELETE` without `WHERE` change or remove every row of the table at once. `WHERE` says which ones. The robot will walk to the boxes you touched.",
    ],
    success:
      "the shelf holds Gulnora’s order of a lamp for 120, order 12 is a rug, order 7 is gone, and everything else is as it was.",
    learned:
      "`INSERT` adds, `UPDATE` changes, `DELETE` removes, and without `WHERE` every row would change.",
    hints: [
      "What is Gulnora’s number, and into which three columns does the new order go?",
      "What happens to every order if `UPDATE` has no `WHERE`?",
      "Which condition leaves exactly one row to remove?",
    ],
    checks: [
      "The shelf is as the right commands leave it: the new order is there, order 12 is a rug, order 7 is gone.",
    ],
    places: {
      customers: "Customers shelf",
      orders: "Orders shelf",
    },
  },
  "warehouse-index": {
    title: "The index",
    goal: "Create an index, so that the robot finds a customer’s orders without walking the whole rack.",
    beats: [
      "Rush hour: a customer’s orders are asked for thousands of times a minute, and each time the robot walks all 60 boxes. This is called a full scan (`SCAN`): the longer the shelf, the longer the walk.",
      "An index is like the alphabetical index at the back of a book: for each value of a column it shows at once where the rows are. With one, the robot goes straight to the shelf (`SEARCH … USING INDEX`).",
      "An index is made once, with `CREATE INDEX name ON table (column)`. Build it on the column the search looks in: the one in `WHERE`. Leave the query itself as it is.",
    ],
    success:
      "the robot searches `orders` through an index, and the query returns the same orders as without it.",
    learned:
      "An index is like the one at the back of a book: the database goes straight to the rows instead of reading them all.",
    hints: [
      "By which column does the query look for orders?",
      "Which SQL command builds an index, and what comes after the table’s name?",
      "Why does an index on `total` not help a query that looks for a customer?",
    ],
    checks: [
      "The robot searches `orders` through an index instead of walking the whole shelf.",
      "The query returns the same orders as the right one.",
    ],
    places: {
      customers: "Customers shelf",
      orders: "Orders shelf",
    },
  },
  "warehouse-cache": {
    title: "The cache shelf",
    goal: "Put a cache shelf in front of the rack and write `handle(request, cache, db)`, so that prices are not fetched from the rack every time.",
    beats: [
      "The rack is reliable but slow: each question takes it 400 milliseconds, and it answers one at a time. Dozens of requests in a shift ask for the same three things and stand in line.",
      "A cache is a shelf by the door for what is taken most often. Brought an answer from the rack? Put a copy on the shelf. Asked for the same again? Hand it from the shelf and do not go to the rack.",
      "Here the cache is a `Map`, a dictionary of “key → value”. `cache.has(key)` says whether a key holds something, `cache.get(key)` takes it, `cache.set(key, value)` puts it. `db.get(path)` asks the rack. The path makes a good key.",
    ],
    success:
      "every answer is right, the average answer takes 600 milliseconds or less, and the rack is asked at most 6 times a shift.",
    learned:
      "A cache keeps a ready answer close by: the database is asked the first time, and a copy is given after that.",
    hints: [
      "How many times a shift is the rack asked about `/menu`, and do those answers differ?",
      "What must the shelf check before it goes to the rack?",
      "If everything went under one key, what would `/prices/tea` get after `/menu`?",
    ],
    checks: [
      "The cache shelf stands in front of the rack.",
      "Every answer is the one the right shelf gives.",
      "The average answer takes 600 ms or less.",
      "The rack is asked at most 6 times.",
    ],
    places: {
      dock: "Dock",
      rack: "Prices rack",
      shelf: "Cache shelf pad",
    },
  },
  "warehouse-invalidate": {
    title: "Bug inspector: the old price",
    goal: "Find why the shelf gives the old price after a price changes, and fix `handle`.",
    beats: [
      "Someone else wrote this shelf. It caches answers and writes new prices to the rack, but customers complain: tea went up, and they are still told the old price.",
      "A cached answer that differs from what the rack holds is called stale. This is the cache’s great difficulty: a copy does not learn by itself that the original changed. Whoever changes the original removes the copy.",
      "A `Map` has `cache.delete(key)`, which removes what a key holds. The next `GET` then finds no copy, goes to the rack and puts a fresh one on the shelf.",
    ],
    success:
      "after each price change customers get the new price at once, and the rack is asked at most 12 times a shift.",
    learned:
      "When the data changes, the old copy in the cache has to go, or people see yesterday’s.",
    hints: [
      "Which request changes a price, and what stays on the shelf at that moment?",
      "What must the shelf do with its copy when a `POST` comes for the same path?",
      "Why is dropping the cache altogether no way out, if the rack may be asked at most 12 times?",
    ],
    checks: [
      "Every answer is the one the right shelf gives.",
      "The shelf never gives a stale price.",
      "The rack is asked at most 12 times.",
    ],
    places: {
      dock: "Dock",
      rack: "Prices rack",
      shelf: "Cache shelf",
    },
  },
  "warehouse-queue": {
    title: "The queue belt",
    goal: "Put workers behind the queue belt and set its length, so that the peak of orders passes without losses.",
    beats: [
      "At rush hour orders come in a wave: for half a second there are six times as many. A worker spends 200 milliseconds on an order and holds at most four; anything beyond that is lost with 503, “the warehouse could not cope”.",
      "A queue is a belt where orders wait for a free worker, like people at a till. The wave lands on the belt, and the workers clear it afterwards. You set how many places the belt has.",
      "A short belt overflows, and with too few workers orders wait too long. You may place at most three workers. The load slider shows the warehouse at other rates, and the check looks at 6 and 10 orders a second.",
    ],
    success:
      "at 6 and at 10 orders a second no order is lost, and 95 orders of 100 are answered within 2 seconds.",
    learned:
      "A queue smooths out a rush: requests wait for a free worker instead of being lost, but too long a queue means a long wait.",
    hints: [
      "How many orders does the wave bring in half a second, and how many of them fit on a belt of 8 places?",
      "How many workers clear the belt now, and how many of their pads stand empty?",
      "How long does an order at the end of a long belt wait with one worker, and how long with three?",
    ],
    checks: [
      "The queue belt and the workers stand on their pads, with at most three workers.",
      "No order is lost.",
      "95 orders of 100 are answered within 2 seconds.",
    ],
    places: {
      dock: "Dock",
      queue: "Queue belt pad",
      w1: "Worker pad 1",
      w2: "Worker pad 2",
      w3: "Worker pad 3",
    },
  },
  "warehouse-balance": {
    title: "The load balancer",
    goal: "Put a load balancer down and write `pick(servers, request)`, so that three servers share the parcels and none is lost.",
    beats: [
      "A server holds at most four parcels, and the rest are lost. So there are three servers, and a load balancer decides which one gets each parcel.",
      "The servers differ: two take two ticks a parcel (a tick is 100 milliseconds), the third, an old machine, takes six. `pick` gets the list `servers` and returns a server’s number, counting from zero. `servers[i].waiting` is how many parcels server `i` holds now.",
      "Taking turns seems fair, but the old server then gets as many as the fast ones, and chokes. A good balancer looks at the servers before it chooses.",
    ],
    success:
      "all 48 parcels are served, none is lost, and 95 of 100 are answered within 600 milliseconds.",
    learned:
      "A load balancer gives a request to the least busy server, so several servers work like one fast one.",
    hints: [
      "With the starter every parcel goes to server 0. What happens to it after the fourth?",
      "If the parcels take turns, 0, 1, 2, 0, 1, 2, which server falls behind, and why?",
      "Whom would you give a new parcel if you saw how many each server holds, and how does a loop find the smallest `waiting`?",
    ],
    checks: [
      "The load balancer stands in front of the three servers.",
      "No parcel is lost.",
      "95 parcels of 100 are answered within 600 ms.",
    ],
    places: {
      dock: "Dock",
      balancer: "Load balancer pad",
      s1: "Server 0",
      s2: "Server 1",
      s3: "Server 2, the old one",
    },
  },
  "warehouse-transaction": {
    title: "Bug inspector: the last lamp",
    goal: "Rewrite the robots’ SQL, so that two of them cannot sell the one last lamp twice.",
    beats: [
      "One lamp is left, and two robots come for it at once. Each first writes into `notes` how many lamps it saw, then sells if it saw one. One after the other all is fair, but together the lamp is sometimes sold to both.",
      "This is a race: the result depends on whose step comes first. Both robots see the lamp before the first one takes it. The check tries every order of the two robots’ steps and finds a bad one, if there is one.",
      "The way out is to make the check and the sale one step that cannot be split. One SQL command runs whole, and its `WHERE` can check the stock itself. Or wrap the steps in a transaction: everything between `BEGIN;` and `COMMIT;` goes as one piece.",
    ],
    success:
      "whatever the order of the robots’ steps, the lamp is sold at most once and the stock never drops below zero, and one after the other it is sold exactly once.",
    learned:
      "A transaction makes several steps one: while one buys, nobody else can cut in halfway.",
    hints: [
      "What can the second robot do between the first one’s note and its sale?",
      "Can one `UPDATE` make sure by itself that the lamp is still there before it lowers the stock?",
      "What changes if no other robot’s step can come between one robot’s steps?",
    ],
    checks: [
      "When the robots go one after the other, the lamp is sold exactly once.",
      "In every order of the steps the lamp is not sold twice, and the stock is not below zero.",
    ],
    places: {
      stock: "Stock shelf",
      notes: "Robots’ notes",
      sales: "Sales log",
    },
  },
  "warehouse-retry": {
    title: "Retry without paying twice",
    goal: "Write `send(order, supplier)`, so that each order is paid exactly once, even when the supplier fails.",
    beats: [
      "The payment desk charges money through an outside supplier: `supplier.charge(id, amount, key)`. It is unreliable: now it answers “busy” (`busy`), now it charges and loses the answer (`timeout`). A failure is an error, and `try … catch` catches it.",
      "A retry is trying again. But asking again at once is no use if the supplier is down for a couple of seconds: between tries you wait, longer each time. `supplier.wait(ms)` waits that many milliseconds.",
      "A retry is dangerous: if the money was charged and the answer lost, the second request charges again. An idempotency key is a payment’s label, the same for all its retries and double clicks: seeing it, the supplier does not charge twice. It is in `order.key`.",
    ],
    success:
      "every order is paid, none is charged twice, and one payment calls the supplier at most 10 times.",
    learned:
      "Retrying is safe when a request has its own key: the key shows that it is the same payment.",
    hints: [
      "What happens to a payment if the supplier answered “busy” and `send` does not try again?",
      "If you retry at once, how many tries are spent while the supplier is down for two and a half seconds?",
      "How can the supplier tell that a second request is the same payment, not a new one?",
    ],
    checks: [
      "Every order is paid.",
      "No order is charged twice.",
      "One payment calls the supplier at most 10 times.",
    ],
    places: {
      dock: "Dock",
      desk: "Payment desk",
    },
  },
  "warehouse-chaos": {
    title: "The chaos monkey",
    goal: "Put a replica down and teach `pick` to pass by fallen servers, so that the warehouse survives losing any one of them.",
    beats: [
      "Servers break: someone pulls a plug, the power goes. A replica is a copy of a server that can take over its work. But it helps only if the load balancer stops sending parcels to the dead one.",
      "Each server in `servers` has the field `down`: it is `true` when the server has fallen. A fallen server looks free, since its line is empty, and a balancer that looks for the freest one sends it nearly everything.",
      "Try “Pull the plug” on any server during a shift. Engineers call such a tester a chaos monkey: a program that switches servers off on purpose to prove the system survives. The check takes each server down in turn and counts the customers answered.",
    ],
    success: "whichever server falls, at least 90 customers’ parcels of 100 get a 2xx answer.",
    learned:
      "A reliable system expects things to break: there is a spare server, and the balancer goes round the dead ones.",
    hints: [
      "How many parcels wait at a fallen server, and why does the balancer think it the freest?",
      "What must the loop in `pick` do when it meets a server whose `down` is `true`?",
      "Which pad lacks a machine for there to be three servers?",
    ],
    checks: [
      "The replica stands on its pad behind the load balancer.",
      "Whichever server falls, at least 90 customers’ parcels of 100 get a 2xx.",
    ],
    places: {
      dock: "Dock",
      balancer: "Load balancer",
      s1: "Server 0",
      s2: "Server 1",
      s3: "Replica pad, server 2",
    },
  },
  "warehouse-black-friday": {
    title: "Black Friday",
    goal: "Fix the guard, the shelf, the buying and payment desks and the load balancer, so that the warehouse survives Black Friday.",
    beats: [
      "Black Friday: a minute of the shift, two waves ten times the usual, four bots hammering one order, a replica that dies at the 30th second, and customers pressing “pay” twice. The warehouse is as it was before you came.",
      "The guard needs `allow(request, counts)`, a rate limit of a few requests a second from one address, `request.client`. It returns `true` to let a request in and `false` for the rest, which get 429. `request.time` is the time in ms, `counts` a `Map` kept all shift.",
      "The shelf needs a cache, as in mission 9. The `buy` desk sells from the rack: check the stock before lowering it, and answer 409, “conflict”, when a thing is sold out. Payment needs a retry with a key, the balancer to pass by the fallen.",
      "Each fix closes one trouble: undo any of them, and something on the checklist fails. The check plays the whole shift, without a clock, so there is no hurry.",
    ],
    success:
      "at least 95 of 100 customers’ `GET` requests get a 2xx, nothing is sold beyond the stock, every order is paid exactly once, and 95 of 100 customers’ requests are answered within 1.5 seconds.",
    learned:
      "A heavy load is carried by everything together: a limiter, a cache, a queue, honest stock and retries with a key.",
    hints: [
      "How many requests a second does a real customer send, and how many a bot, and where do you draw the line between them?",
      "What must the `buy` desk check before it takes a thing off the shelf?",
      "Which two troubles of earlier missions are back: a server that will die, and a payment that comes twice?",
    ],
    checks: [
      "At least 95 of 100 customers’ `GET` requests get a 2xx.",
      "Nothing is sold beyond the stock.",
      "No order is charged twice.",
      "Every order is paid.",
      "95 of 100 customers’ requests are answered within 1.5 seconds.",
    ],
    places: {
      dock: "Dock",
      gate: "Shop gate",
      stock: "Goods rack",
      buy: "Buying desk",
      pay: "Payment desk",
      guard: "Guard pad",
      cache: "Goods shelf pad",
      balancer: "Orders balancer pad",
      s1: "Server 1",
      s2: "Server 2",
      s3: "Replica pad, server 0",
    },
  },
};

export default words;
