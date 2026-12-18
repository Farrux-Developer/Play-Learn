import type { CityWords } from "@/content/city-schema";

const words: CityWords = {
  "city-foundations": {
    title: "Foundations",
    goal: "Put a `<main>` under the `<header>`, and a `<footer>` under it.",
    beats: [
      "The city is grey and empty: not one building is left. Here every HTML tag is a plot of land. From above you see its rectangle, and something grows on it.",
      "A page is built from top to bottom: `<header>` is the way into the city, `<main>` the centre where people live, `<footer>` the harbour at the island’s edge.",
      "A tag opens and closes: `<main></main>`. Whatever lies between the two is inside it.",
    ],
    success: "the city has three plots: header, main and footer, in that order.",
    learned:
      "A page is built from tags: `<header>` is its top, `<main>` its main part, `<footer>` its bottom, and the order in the code is the order on the page.",
    hints: [
      "How many plots are on the island now, and which two are missing?",
      "What does the pair of tags that opens and closes `main` look like?",
      "In what order should the tags come in the code for the footer to end up at the very bottom?",
    ],
    checks: [
      "There is one `<main>` at the top level.",
      "There is one `<footer>` at the top level.",
      "The order is `header`, then `main`, then `footer`.",
    ],
  },
  "city-streets": {
    title: "Streets and districts",
    goal: "Lay a `<nav>` of three links in the `<header>`, and put two `<section>`s with a house each in the `<main>`.",
    beats: [
      "Tags go inside one another, like districts inside a borough. A tag inside another stands on the other’s land.",
      '`<nav>` is a road. Each link in it, `<a href="#park"></a>`, is a street lamp, and `href` says where the way leads.',
      '`<section>` is a district. A house in the city is `<div class="house"></div>`: the class `house` says which building to put up.',
    ],
    success:
      "the header has a road with three lamps, and the centre two districts with a house in each.",
    learned:
      "Tags go inside one another: links live in `<nav>`, and each `<section>` lives in `<main>`.",
    hints: [
      "Inside which tag should the `nav` road go?",
      "Which attribute does a link need to lead somewhere?",
      "What goes inside each `section` for a house to grow there?",
    ],
    checks: [
      "The `<header>` holds a `<nav>`.",
      "The `<nav>` has at least three links with an `href`.",
      "The `<main>` has at least two `<section>`s.",
      "Every `<section>` holds a house, `.house`.",
    ],
  },
  "city-ruins-bug": {
    title: "Bug inspector: the fallen district",
    goal: "Find the two mistakes in someone else’s HTML that made the header vanish and one district fall into the other.",
    beats: [
      "You are the bug inspector. Someone wrote this code before you, and the district fell apart. Look at the city first: what looks wrong?",
      "A browser never complains about HTML. It takes a tag it does not know for an empty box, and a tag left open pulls in everything that comes after it.",
    ],
    success:
      "the header is back, and the two districts stand side by side, not one inside the other.",
    learned:
      "A misspelt tag or a forgotten closing tag breaks a page, and you find them by reading line by line from the top.",
    hints: [
      "How is the header’s tag spelt, and what does the code say?",
      "How many of the `<section>`s have a closing tag?",
      "Where should the first district close for the second to stand next to it?",
    ],
    checks: [
      "There is exactly one `<header>`.",
      "The `<main>` has two districts, `<section>`.",
      "No `<section>` lies inside another.",
    ],
  },
  "city-paint": {
    title: "Paint and roofs",
    goal: "Paint the houses and the tower in different colours, and round the houses’ roofs.",
    beats: [
      "Welcome to the Paint Quarter. HTML builds the city, CSS decides how it looks. A CSS rule is a selector and properties: `.house { background: tomato; }`.",
      "The selector `.house` picks every element with the class `house`. `background` paints the walls, `border-radius` rounds the corners, and in the city that rounds the roofs.",
    ],
    success:
      "the houses and the tower have colours, different ones, and the houses a radius of at least 8px.",
    learned:
      "A CSS rule says what to change and how: `.house { background: … }` paints every house at once.",
    hints: [
      "Which property paints an element’s background?",
      "Which selector picks the tower, and which the houses?",
      "Which property rounds the corners, and how many pixels does it need?",
    ],
    checks: [
      "The houses, `.house`, have a background colour.",
      "The tower, `.tower`, has a background colour.",
      "The tower’s colour differs from the houses’.",
      "The houses’ `border-radius` is at least 8px.",
    ],
  },
  "city-turn": {
    title: "Turns and easing",
    goal: "Turn the tower, light the houses’ windows, and make the houses change smoothly.",
    beats: [
      "`transform: rotate(15deg)` turns an element. In the city the building turns about its axis.",
      "`color` is the colour of text. In our city it lights the windows: try `color: gold`.",
      "`transition: background 0.5s` tells the browser to change the property over half a second, not at once. Then change a house’s colour and watch the building repaint.",
    ],
    success:
      "the tower is turned by at least 5 degrees, the houses have a `transition`, and their windows are lit.",
    learned: "`transform` turns and moves an element, and `transition` makes a change smooth.",
    hints: [
      "Which property, and which function, turn an element?",
      "In what units is an angle of turn written?",
      "Which property sets how long a change takes, and which colour lights the windows?",
    ],
    checks: [
      "The tower is turned by at least 5°.",
      "The houses have a `transition` longer than 0.1 seconds.",
      "The houses have a `color`, and their windows are lit.",
    ],
  },
  "city-cascade": {
    title: "The cascade",
    goal: "Make the lit houses, `.lit`, gold, and leave the others grey.",
    beats: [
      "When two rules argue over one property, the more precise selector wins. A class weighs more than a tag, two classes more than one.",
      "When they weigh the same, the rule lower down wins. That is the cascade, the C of CSS.",
      "Here `.town .house`, two classes, beats `.lit`, one class, so the gold never shows.",
    ],
    success: "the `.lit` houses are gold (`gold`), and the other houses grey (`slategray`).",
    learned:
      "When two rules disagree, the more exact one wins: `.town .lit` is stronger than `.lit` alone.",
    hints: [
      "How many classes are in the selector `.town .house`, and how many in `.lit`?",
      "Which selector could pick the lit houses and weigh at least as much as `.town .house`?",
      "Where should your rule go if the two selectors weigh the same?",
    ],
    checks: ["The `.lit` houses are gold.", "The other houses are grey."],
  },
  "city-paint-bug": {
    title: "Bug inspector: peeling paint",
    goal: "Find the three mistakes in someone else’s CSS: the houses should be tomato and round, the tower teal.",
    beats: [
      "When a browser does not understand a property or a selector, it quietly skips it. So a single typo can wipe out a whole colour.",
      "Check in order: is the selector spelt right, is the property named right, and is there a colon between the property and its value?",
    ],
    success:
      "the houses are tomato (`tomato`) with a radius from 8px, and the tower is teal (`teal`).",
    learned:
      "A browser silently skips a CSS line with a mistake, so you check the property, the value and the semicolon by eye.",
    hints: [
      "How is the background property spelt?",
      "What stands between a property’s name and its value on each line?",
      "Does the tower’s selector match its class in the HTML?",
    ],
    checks: [
      "The houses are tomato.",
      "The houses’ roofs are rounded by at least 8px.",
      "The tower is teal.",
    ],
  },
  "city-street": {
    title: "The street",
    goal: "Line the houses up into one street, with gaps between them.",
    beats: [
      "Flex City starts with `display: flex`. It goes on the container, and all its children line up in a row.",
      "`gap: 12px` leaves a path between them. Without `gap` the houses stand wall to wall.",
    ],
    success: "four houses stand in a row inside the street, at least 8px apart.",
    learned: "`display: flex` puts elements in a row, and `gap` leaves room between them.",
    hints: [
      "Which element needs the `display`: the street or the houses?",
      "Which value of `display` lines the children up in a row?",
      "Which property leaves a gap between a container’s children?",
    ],
    checks: [
      "The houses stand in one row.",
      "The houses are at least 8px apart.",
      "The houses stay inside the street.",
    ],
  },
  "city-block": {
    title: "The grid block",
    goal: "Set the six houses out as a grid: three columns and two rows.",
    beats: [
      "`display: grid` turns a container into a grid, like the blocks on a map.",
      "`grid-template-columns: repeat(3, 56px)` makes three columns of 56px. The houses move on to a new row by themselves once the columns are full.",
    ],
    success: "six houses stand in a grid of three by two, without overlapping or leaving the plot.",
    learned:
      "`display: grid` makes a grid, and `grid-template-columns` sets how many columns it has and how wide they are.",
    hints: [
      "Which value of `display` turns the block into a grid?",
      "Which property sets how many columns there are, and how wide?",
      "How does the function `repeat` save writing one width three times?",
    ],
    checks: [
      "Three columns and two rows.",
      "The houses are at least 8px apart.",
      "Every house stands on the plot.",
    ],
  },
  "city-adaptive": {
    title: "Adaptive",
    goal: "On a wide plot let the houses stand in a row, and on a narrow one, 300px, in a column.",
    beats: [
      "An adaptive layout fits itself to the width of the screen. Move the width slider and watch the city change.",
      "`@media (max-width: 360px) { … }` switches on the rules inside only on a screen no wider than 360px.",
      "`flex-direction: column` puts a flex container’s children one under another instead of in a row.",
    ],
    success: "at 480px the houses stand in a row, and at 300px in a column, all on the plot.",
    learned:
      "`@media` turns rules on only for a narrow screen: that is how one site suits both a computer and a phone.",
    hints: [
      "Which rule switches CSS on only on a narrow screen?",
      "Which property of a flex container changes the direction of its row?",
      "Which selector do you repeat inside `@media` to change the street?",
    ],
    checks: [
      "At 480px the houses stand in a row.",
      "At 300px the houses stand in a column.",
      "At 300px every house is on the plot.",
    ],
  },
  "city-flex-bug": {
    title: "Bug inspector: the street that came apart",
    goal: "Find the two mistakes that keep the houses from lining up into one street.",
    beats: [
      "The street is broken again. Perhaps a property’s value is written in a way the browser does not know, and then the rule does nothing.",
      "Or perhaps the houses are simply too wide: `flex-wrap: wrap` moves what does not fit onto a new line.",
    ],
    success: "four houses stand in one row inside the street, at least 8px apart.",
    learned:
      "Before fixing a layout, look at the parent: the row, the wrapping and the gaps are set by it, not by the houses.",
    hints: [
      "Which values can `display` have, and is the one in the code among them?",
      "How much room do four houses of this width take, with the gaps?",
      "What width could the houses have for the whole row to fit in 480px?",
    ],
    checks: [
      "The houses stand in one row.",
      "The houses stay inside the street.",
      "The houses are at least 8px apart.",
    ],
  },
  "city-lamps": {
    title: "Lights",
    goal: "Light all five street lamps with JavaScript.",
    beats: [
      "Living City moves by code. JavaScript finds the elements of the page and changes them: that is called the DOM.",
      '`document.querySelectorAll(".lamp")` finds every lamp. The list has `forEach`, which repeats an action for each of them.',
      '`lamp.classList.add("on")` adds the class `on`, and the lamp lights up. The code runs on “Run” or “Check”.',
    ],
    success: "all five lamps have the class `on`.",
    learned:
      "JavaScript finds elements on a page and changes their classes, and `forEach` does it to each in turn.",
    hints: [
      "What is already in the variable `lamps`?",
      "Which method of a list repeats an action for each lamp?",
      "Which method of `classList` adds a class?",
    ],
    checks: ["Every lamp is lit.", "There are still five lamps."],
  },
  "city-traffic-light": {
    title: "The traffic light",
    goal: "Let a click on the traffic light switch it from red to green and back.",
    beats: [
      'An event is something that happened to the page: a click, a key press. `addEventListener("click", function)` asks for the function to be called on every click.',
      '`classList.toggle("red")` takes the class away if it is there, and adds it if it is not.',
      "After “Run”, click the traffic light in the city, or the button under it.",
    ],
    success: "the light starts red, turns green on a click, and red again on the next.",
    learned:
      "`addEventListener` waits for a click and runs your function: that is how a page answers people.",
    hints: [
      "Which event happens when an element is clicked?",
      "Which method of `classList` decides by itself whether to add a class or take it away?",
      "Which two classes need switching on every click?",
    ],
    checks: [
      "The light starts red.",
      "After a click it is green.",
      "After a second click it is red again.",
    ],
    targets: ["Click the traffic light"],
  },
  "city-fountains": {
    title: "Fountains",
    goal: "Make a React component of a fountain that a click turns on, and put up three fountains.",
    beats: [
      'React builds a page out of components. A component is a function that returns JSX markup: `<div className="fountain" />`.',
      "`const [on, setOn] = useState(false)` gives a component a memory. `setOn` changes it, and React draws the fountain again by itself.",
      "Several components side by side are wrapped in `<>…</>`. Each fountain remembers its own.",
    ],
    success: "the city has three fountains, and a click turns each one on and off.",
    learned:
      "A React component is written once and used many times, and each copy keeps its own state in `useState`.",
    hints: [
      "Which React hook gives a component a memory?",
      "How can the fountain’s class depend on `on`?",
      "How do you draw three components side by side when `render` takes one?",
    ],
    checks: [
      "`#root` holds three fountains.",
      "A fountain starts off, and a click turns it on.",
      "A second click turns the fountain off.",
    ],
    targets: ["Click the first fountain", "Click the second fountain", "Click the third fountain"],
  },
  "city-lift-bug": {
    title: "Bug inspector: the stuck lift",
    goal: "Find the mistake that sends the lift straight to the top and makes it ignore clicks.",
    beats: [
      "The lift on the tower should go up and down when clicked. But it is at the top from the start and never moves again.",
      "A function can be passed, or it can be called. `move` is the function itself; `move()` calls it right now and gives what that call returns.",
    ],
    success: "the lift starts at the bottom, goes up on a click, and comes down on the next.",
    learned:
      "A function is handed over without brackets: with them it runs at once, not when someone clicks.",
    hints: [
      "When is `move` called on the last line: on a click, or at once?",
      "What does `addEventListener` get as its second argument when you write `move()`?",
      "How do you pass a function without calling it?",
    ],
    checks: [
      "The lift starts at the bottom.",
      "After a click the lift is at the top.",
      "After a second click the lift is at the bottom.",
    ],
    targets: ["Click the lift"],
  },
  "city-chaos-troll": {
    title: "The Chaos Troll",
    goal: "Write CSS for the street that withstands all four of the Chaos Troll’s attacks.",
    beats: [
      "Every 20 seconds the Chaos Troll breaks the layout: it squeezes the plot, brings more houses, thickens the walls and turns a house into a giant. Whatever does not fit falls off the island.",
      "CSS that holds does not count on exact sizes: `flex-wrap: wrap` moves houses on, `box-sizing: border-box` counts the walls inside the width, `max-width: 100%` keeps a house no wider than its street.",
    ],
    success:
      "under all the attacks at once, every house stands on the plot, inside the street, without overlapping another.",
    learned:
      "A strong layout does not depend on exact sizes: its elements wrap, shrink and stay inside their parent.",
    hints: [
      "What does a flex container do with houses that do not fit on one line?",
      "Are a house’s border and padding part of its width by default, and how do you change that?",
      "Which property keeps the giant from growing wider than the street?",
    ],
    checks: [
      "It withstands the squeezed plot.",
      "It withstands three more houses.",
      "It withstands thick walls.",
      "It withstands the giant.",
    ],
  },
};

export default words;
