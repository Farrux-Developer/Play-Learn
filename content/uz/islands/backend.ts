import type { Island } from "@/content/island-schema";

export const backendIsland: Island = {
  track: "backend",
  name: "Bekend oroli",
  boss: {
    name: "Yoʻqolgan soʻrov bagi",
    phases: [
      {
        kind: "debug",
        id: "island-backend-boss-1",
        title: "Xatoli soʻrov",
        prompt:
          "Maʼlumotlar bazasi xato bilan javob bermoqda. Xato qatorni toping va tuzatishni tanlang.",
        code: ["SELECT name", "FROM users", "WHERE age > 18", "ORDER name;"],
        bug: 3,
        fixes: ["ORDER BY name;", "SORT BY name;", "ORDER name BY;"],
        fix: 0,
        explanation:
          "SQL da saralash ikki soʻz bilan yoziladi: ORDER BY, ulardan keyin esa qaysi ustun boʻyicha saralash kerakligi.",
      },
      {
        kind: "scheme",
        id: "island-backend-boss-2",
        title: "Server keshi",
        prompt: "Qadamlarni joylang: keshi bor server soʻrovga qanday javob beradi.",
        slots: [
          { label: "1-qadam", part: "Soʻrov keladi" },
          { label: "2-qadam", part: "Javobni keshdan qidiramiz" },
          { label: "3-qadam", part: "Keshda yoʻq — bazaga boramiz" },
          { label: "4-qadam", part: "Javobni keshga solamiz" },
        ],
        extras: ["Bazani tozalaymiz"],
        explanation:
          "Kesh tayyor javoblarni server yonida saqlaydi. Javob unda boʻlmasa, server uni bazadan oladi va keyingi safar tezroq javob berish uchun saqlab qoʻyadi.",
      },
    ],
  },
  stages: [
    [
      {
        kind: "scheme",
        id: "island-backend-1-1",
        title: "Soʻrov yoʻli",
        prompt: "API ga soʻrov bilan nima sodir boʻlishini tartib bilan joylang.",
        slots: [
          { label: "1-qadam", part: "Mijoz soʻrov yuboradi" },
          { label: "2-qadam", part: "Server marshrutni topadi" },
          { label: "3-qadam", part: "Ishlovchi bazadan maʼlumot oladi" },
          { label: "4-qadam", part: "Server JSON bilan javob beradi" },
        ],
        extras: ["Mijoz bazani oʻzi oʻzgartiradi"],
        explanation:
          "Mijoz bazaga hech qachon toʻgʻridan-toʻgʻri tegmaydi: u serverdan soʻraydi, server manzil boʻyicha ishlovchini topadi, u esa bazani oʻqib, javob qaytaradi.",
      },
      {
        kind: "order",
        id: "island-backend-1-2",
        title: "Arzon mahsulotlar",
        prompt:
          "Soʻrovni yigʻing: 100 dan arzon mahsulotlarning nomi va narxi, arzonidan qimmatiga.",
        lines: ["SELECT name, price", "FROM products", "WHERE price < 100", "ORDER BY price;"],
        explanation:
          "SELECT soʻrovining qismlari qatʼiy tartibda keladi: qaysi ustunlar, qaysi jadvaldan, qaysi qatorlar va ularni qanday saralash.",
      },
    ],
    [
      {
        kind: "debug",
        id: "island-backend-2-1",
        title: "Boʻsh foydalanuvchi",
        prompt:
          "/users/7 marshruti doim boʻshliq topadi. Xato qatorni toping va tuzatishni tanlang.",
        code: [
          'app.get("/users/:id", (req, res) => {',
          "  const id = req.params.name;",
          "  res.json(findUser(id));",
          "});",
        ],
        bug: 1,
        fixes: [
          "  const id = req.params.id;",
          "  const id = req.body.id;",
          "  const id = res.params.id;",
        ],
        fix: 0,
        explanation:
          "Manzildagi :id qismi req.params ga xuddi shu nom bilan — id boʻlib tushadi. Bu marshrutda name parametri yoʻq, shuning uchun u boʻsh.",
      },
      {
        kind: "scheme",
        id: "island-backend-2-2",
        title: "Javob kodlari",
        prompt: "Har bir maʼnoga uning HTTP javob kodini moslang.",
        slots: [
          { label: "Hammasi yaxshi", part: "200" },
          { label: "Yaratildi", part: "201" },
          { label: "Topilmadi", part: "404" },
          { label: "Server xatosi", part: "500" },
        ],
        extras: ["301"],
        explanation:
          "2 bilan boshlanadigan kodlar muvaffaqiyatni, 4 bilan — mijoz xatosini, 5 bilan — server xatosini bildiradi. 301 esa sahifa koʻchganini aytadi.",
      },
    ],
    [
      {
        kind: "order",
        id: "island-backend-3-1",
        title: "Ismli buyurtmalar",
        prompt:
          "Soʻrovni yigʻing: xaridorlarning ismi va ularning 500 dan qimmat buyurtmalari summasi.",
        lines: [
          "SELECT users.name, orders.total",
          "FROM users",
          "JOIN orders ON orders.user_id = users.id",
          "WHERE orders.total > 500;",
        ],
        explanation:
          "JOIN jadvallarni FROM dan keyin ulaydi: buyurtma qatori id si bir xil boʻlgan foydalanuvchi qatoriga qoʻshiladi. WHERE filtri ulashdan keyin keladi.",
      },
    ],
  ],
};
