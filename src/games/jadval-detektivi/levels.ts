import { getDailySeed } from '../rng';
import { generateSeededSqlLevel, runSqlQuery, type SqlLevel } from './engine';

function makeLevel(
  id: string,
  order: number,
  title: string,
  tier: SqlLevel['tier'],
  prompt: string,
  starterSql: string,
  referenceSql: string,
  orderSensitive: boolean,
  hints: [string, string, string]
): SqlLevel {
  return {
    id,
    order,
    title,
    tier,
    prompt,
    starterSql,
    referenceSql,
    expectedIds: runSqlQuery(referenceSql).rows.map((r) => r.id),
    orderSensitive,
    parQueries: 1,
    hints,
  };
}

export const HANDCRAFTED_SQL_LEVELS: SqlLevel[] = [
  makeLevel('1', 1, 'Samarqandlik oʻquvchilar', 'oson', 'Faqat shahri Samarqand boʻlganlarni toping.', 'SELECT * FROM jadval', "SELECT * FROM jadval WHERE shahar = 'Samarqand'", false, [
    "WHERE shahar = 'Samarqand' shartini qoʻshing.",
    'Matn qiymatlari qoʻshtirnoq ichiga olinadi.',
    "SELECT * FROM jadval WHERE shahar = 'Samarqand'",
  ]),
  makeLevel('2', 2, '90+ ball olganlar', 'oson', 'Balli 90 dan katta (>= 90) oʻquvchilarni ajrating.', 'SELECT * FROM jadval', 'SELECT * FROM jadval WHERE ball >= 90', false, [
    'WHERE ball >= 90 yozing.',
    'Sonlar qoʻshtirnoqsiz yoziladi.',
    'SELECT * FROM jadval WHERE ball >= 90',
  ]),
  makeLevel('3', 3, 'Dasturlash yoʻnalishi', 'oson', 'Yoʻnalishi Dasturlash boʻlgan qatorlarni chiqaring.', 'SELECT * FROM jadval', "SELECT * FROM jadval WHERE yonalish = 'Dasturlash'", false, [
    "yonalish = 'Dasturlash' shartini yozing.",
    'WHERE yonalish = ... qismini qoʻshing.',
    "SELECT * FROM jadval WHERE yonalish = 'Dasturlash'",
  ]),
  makeLevel('4', 4, 'Yosh cheklovi (<= 13)', 'oson', 'Yoshi 13 va undan kichik (<= 13) qatnashchilarni toping.', 'SELECT * FROM jadval', 'SELECT * FROM jadval WHERE yosh <= 13', false, [
    'yosh ustunini <= 13 bilan tekshiring.',
    'WHERE yosh <= 13.',
    'SELECT * FROM jadval WHERE yosh <= 13',
  ]),
  makeLevel('5', 5, 'Ikki shart (AND)', 'orta', 'Samarqandlik VA balli 90 dan yuqori oʻquvchini toping.', 'SELECT * FROM jadval', "SELECT * FROM jadval WHERE shahar = 'Samarqand' AND ball > 90", false, [
    'Ikki shartni AND soʻzi bilan bogʻlang.',
    "shahar = 'Samarqand' AND ball > 90.",
    "SELECT * FROM jadval WHERE shahar = 'Samarqand' AND ball > 90",
  ]),
  makeLevel('6', 6, 'Eng yuqori ball boʻyicha tartib', 'orta', 'Barchani balli boʻyicha kamayish tartibida (DESC) tizing.', 'SELECT * FROM jadval', 'SELECT * FROM jadval ORDER BY ball DESC', true, [
    'ORDER BY ball DESC qoʻshing.',
    'DESC — kattadan kichikka saralaydi.',
    'SELECT * FROM jadval ORDER BY ball DESC',
  ]),
  makeLevel('7', 7, 'Maʼlumotlar tahlilchilari', 'orta', "Yoʻnalishi Maʼlumot boʻlganlarni balli boʻyicha kamayishda koʻrsating.", 'SELECT * FROM jadval', "SELECT * FROM jadval WHERE yonalish = 'Maʼlumot' ORDER BY ball DESC", true, [
    "WHERE yonalish = 'Maʼlumot' va ORDER BY ball DESC.",
    'WHERE har doim ORDER BY dan oldin keladi.',
    "SELECT * FROM jadval WHERE yonalish = 'Maʼlumot' ORDER BY ball DESC",
  ]),
  makeLevel('8', 8, '14 yosh va katta yuqori ballilar', 'orta', 'Yoshi >= 14 AND ball >= 90 boʻlganlarni ball DESC boʻyicha toping.', 'SELECT * FROM jadval', 'SELECT * FROM jadval WHERE yosh >= 14 AND ball >= 90 ORDER BY ball DESC', true, [
    'yosh >= 14 AND ball >= 90.',
    'Oxirida ORDER BY ball DESC qoʻshing.',
    'SELECT * FROM jadval WHERE yosh >= 14 AND ball >= 90 ORDER BY ball DESC',
  ]),
  makeLevel('9', 9, 'Algoritm ustasi (ball > 95)', 'qiyin', "Yoʻnalishi Algoritm VA ball > 95 boʻlgan detektiv topilmasini chiqaring.", 'SELECT * FROM jadval', "SELECT * FROM jadval WHERE yonalish = 'Algoritm' AND ball > 95", false, [
    "yonalish = 'Algoritm' AND ball > 95.",
    'Faqat bitta qator mos keladi (Dilnoza).',
    "SELECT * FROM jadval WHERE yonalish = 'Algoritm' AND ball > 95",
  ]),
  makeLevel('10', 10, 'Eng kichik yoshdan boshlab (ASC)', 'qiyin', 'Balli >= 85 boʻlganlarni yoshi boʻyicha oʻsish tartibida (ASC) chiqaring.', 'SELECT * FROM jadval', 'SELECT * FROM jadval WHERE ball >= 85 ORDER BY yosh ASC', true, [
    'WHERE ball >= 85 va ORDER BY yosh ASC.',
    'ASC kichikdan kattaga saralaydi.',
    'SELECT * FROM jadval WHERE ball >= 85 ORDER BY yosh ASC',
  ]),
];

export function getSqlLevels(isoDate: string): SqlLevel[] {
  return [
    ...HANDCRAFTED_SQL_LEVELS,
    generateSeededSqlLevel('sql-proc-11', 11),
    generateSeededSqlLevel(`${getDailySeed(isoDate)}-sql`, 12),
  ];
}
