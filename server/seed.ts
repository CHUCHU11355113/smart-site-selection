import { getDb } from "./db";
import {
  categories,
  products,
  productSizes,
  specificationGroups,
  specificationOptions,
  productSpecifications,
  appSettings,
  coupons,
} from "../drizzle/schema";

async function seed() {
  const db = await getDb();
  if (!db) {
    console.error("Database not available");
    return;
  }

  console.log("🌱 Seeding database...");

  // Insert categories
  const categoryData = [
    {
      names: { zh: "奶茶", en: "Milk Tea", ru: "Молочный чай" },
      displayOrder: 1,
    },
    {
      names: { zh: "果茶", en: "Fruit Tea", ru: "Фруктовый чай" },
      displayOrder: 2,
    },
    {
      names: { zh: "咖啡", en: "Coffee", ru: "Кофе" },
      displayOrder: 3,
    },
    {
      names: { zh: "小食", en: "Snacks", ru: "Закуски" },
      displayOrder: 4,
    },
  ];

  await db.insert(categories).values(categoryData);
  console.log("✅ Categories inserted");

  // Insert specification groups
  const specGroupData = [
    {
      names: { zh: "杯型", en: "Cup Size", ru: "Размер стакана" },
      selectionType: "single" as const,
      displayOrder: 1,
    },
    {
      names: { zh: "温度", en: "Temperature", ru: "Температура" },
      selectionType: "single" as const,
      displayOrder: 2,
    },
    {
      names: { zh: "冰量", en: "Ice Level", ru: "Уровень льда" },
      selectionType: "single" as const,
      displayOrder: 3,
    },
    {
      names: { zh: "糖度", en: "Sugar Level", ru: "Уровень сахара" },
      selectionType: "single" as const,
      displayOrder: 4,
    },
    {
      names: { zh: "小料", en: "Toppings", ru: "Добавки" },
      selectionType: "multiple" as const,
      displayOrder: 5,
    },
  ];

  await db.insert(specificationGroups).values(specGroupData);
  console.log("✅ Specification groups inserted");

  // Insert specification options
  const specOptionData = [
    // Temperature options (group 2)
    {
      groupId: 2,
      names: { zh: "冷", en: "Cold", ru: "Холодный" },
      priceModifier: "0.00",
      displayOrder: 1,
    },
    {
      groupId: 2,
      names: { zh: "热", en: "Hot", ru: "Горячий" },
      priceModifier: "0.00",
      displayOrder: 2,
    },
    // Ice level options (group 3)
    {
      groupId: 3,
      names: { zh: "正常冰", en: "Regular Ice", ru: "Обычный лёд" },
      priceModifier: "0.00",
      displayOrder: 1,
    },
    {
      groupId: 3,
      names: { zh: "少冰", en: "Less Ice", ru: "Меньше льда" },
      priceModifier: "0.00",
      displayOrder: 2,
    },
    {
      groupId: 3,
      names: { zh: "去冰", en: "No Ice", ru: "Без льда" },
      priceModifier: "0.00",
      displayOrder: 3,
    },
    // Sugar level options (group 4)
    {
      groupId: 4,
      names: { zh: "正常糖", en: "Regular Sugar", ru: "Обычный сахар" },
      priceModifier: "0.00",
      displayOrder: 1,
    },
    {
      groupId: 4,
      names: { zh: "70%", en: "70%", ru: "70%" },
      priceModifier: "0.00",
      displayOrder: 2,
    },
    {
      groupId: 4,
      names: { zh: "50%", en: "50%", ru: "50%" },
      priceModifier: "0.00",
      displayOrder: 3,
    },
    {
      groupId: 4,
      names: { zh: "30%", en: "30%", ru: "30%" },
      priceModifier: "0.00",
      displayOrder: 4,
    },
    {
      groupId: 4,
      names: { zh: "无糖", en: "No Sugar", ru: "Без сахара" },
      priceModifier: "0.00",
      displayOrder: 5,
    },
    // Toppings options (group 5)
    {
      groupId: 5,
      names: { zh: "无", en: "None", ru: "Без добавок" },
      priceModifier: "0.00",
      displayOrder: 1,
    },
    {
      groupId: 5,
      names: { zh: "珍珠", en: "Boba", ru: "Жемчужины тапиоки" },
      priceModifier: "3.00",
      displayOrder: 2,
    },
    {
      groupId: 5,
      names: { zh: "布丁", en: "Pudding", ru: "Пудинг" },
      priceModifier: "3.00",
      displayOrder: 3,
    },
    {
      groupId: 5,
      names: { zh: "椰果", en: "Coconut Jelly", ru: "Кокосовое желе" },
      priceModifier: "3.00",
      displayOrder: 4,
    },
    {
      groupId: 5,
      names: { zh: "红豆", en: "Red Bean", ru: "Красная фасоль" },
      priceModifier: "2.00",
      displayOrder: 5,
    },
  ];

  await db.insert(specificationOptions).values(specOptionData);
  console.log("✅ Specification options inserted");

  // Insert products with Russian long-text descriptions
  const productData = [
    {
      categoryId: 1,
      names: {
        zh: "黑糖珍珠奶茶",
        en: "Brown Sugar Boba Milk Tea",
        ru: "Молочный чай с коричневым сахаром и жемчужинами тапиоки",
      },
      descriptions: {
        zh: "经典黑糖珍珠奶茶，浓郁奶香搭配Q弹珍珠",
        en: "Classic brown sugar boba milk tea with rich milk flavor and chewy pearls",
        ru: "Классический молочный чай с коричневым сахаром и жемчужинами тапиоки, обладающий насыщенным молочным вкусом и упругой текстурой жемчужин",
      },
      imageUrl: "https://images.unsplash.com/photo-1525385133512-2f3bdd039054?w=400",
      stockType: "INSTANT" as const,
      defaultTemperature: "Cold" as const,
      displayOrder: 1,
    },
    {
      categoryId: 1,
      names: {
        zh: "茉莉奶绿",
        en: "Jasmine Milk Green Tea",
        ru: "Зелёный чай с жасмином и молоком",
      },
      descriptions: {
        zh: "清新茉莉花香融合醇厚奶味",
        en: "Fresh jasmine fragrance blended with rich milk",
        ru: "Свежий аромат жасмина в сочетании с насыщенным молочным вкусом создаёт идеальный баланс между лёгкостью и кремовостью",
      },
      imageUrl: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400",
      stockType: "INSTANT" as const,
      defaultTemperature: "Cold" as const,
      displayOrder: 2,
    },
    {
      categoryId: 2,
      names: {
        zh: "芒果多多",
        en: "Mango Yakult",
        ru: "Манго с йогуртовым напитком Якульт",
      },
      descriptions: {
        zh: "新鲜芒果搭配养乐多，酸甜可口",
        en: "Fresh mango with Yakult, sweet and tangy",
        ru: "Свежее манго в сочетании с йогуртовым напитком Якульт создаёт освежающий кисло-сладкий вкус, который идеально подходит для жаркого летнего дня",
      },
      imageUrl: "https://images.unsplash.com/photo-1546173159-315724a31696?w=400",
      stockType: "INSTANT" as const,
      defaultTemperature: "Cold" as const,
      displayOrder: 3,
    },
    {
      categoryId: 3,
      names: {
        zh: "拿铁咖啡",
        en: "Latte",
        ru: "Латте",
      },
      descriptions: {
        zh: "意式浓缩咖啡配蒸奶",
        en: "Espresso with steamed milk",
        ru: "Классический итальянский кофейный напиток, приготовленный из эспрессо и горячего вспененного молока с нежной молочной пенкой",
      },
      imageUrl: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400",
      stockType: "INSTANT" as const,
      defaultTemperature: "Hot" as const,
      displayOrder: 4,
    },
  ];

  await db.insert(products).values(productData);
  console.log("✅ Products inserted");

  // Insert product sizes
  const productSizeData = [
    // Product 1 sizes
    { productId: 1, names: { zh: "中杯", en: "Medium", ru: "Средний" }, price: "28.00", displayOrder: 1 },
    { productId: 1, names: { zh: "大杯", en: "Large", ru: "Большой" }, price: "32.00", displayOrder: 2 },
    // Product 2 sizes
    { productId: 2, names: { zh: "中杯", en: "Medium", ru: "Средний" }, price: "26.00", displayOrder: 1 },
    { productId: 2, names: { zh: "大杯", en: "Large", ru: "Большой" }, price: "30.00", displayOrder: 2 },
    // Product 3 sizes
    { productId: 3, names: { zh: "中杯", en: "Medium", ru: "Средний" }, price: "32.00", displayOrder: 1 },
    { productId: 3, names: { zh: "大杯", en: "Large", ru: "Большой" }, price: "36.00", displayOrder: 2 },
    // Product 4 sizes
    { productId: 4, names: { zh: "中杯", en: "Medium", ru: "Средний" }, price: "30.00", displayOrder: 1 },
    { productId: 4, names: { zh: "大杯", en: "Large", ru: "Большой" }, price: "34.00", displayOrder: 2 },
  ];

  await db.insert(productSizes).values(productSizeData);
  console.log("✅ Product sizes inserted");

  // Link products to specification groups
  const productSpecData = [
    // Product 1 (Cold default) - all specs except temperature
    { productId: 1, specGroupId: 2 }, // Temperature
    { productId: 1, specGroupId: 3 }, // Ice
    { productId: 1, specGroupId: 4 }, // Sugar
    { productId: 1, specGroupId: 5 }, // Toppings
    // Product 2 (Cold default)
    { productId: 2, specGroupId: 2 },
    { productId: 2, specGroupId: 3 },
    { productId: 2, specGroupId: 4 },
    { productId: 2, specGroupId: 5 },
    // Product 3 (Cold default)
    { productId: 3, specGroupId: 2 },
    { productId: 3, specGroupId: 3 },
    { productId: 3, specGroupId: 4 },
    { productId: 3, specGroupId: 5 },
    // Product 4 (Hot default) - no ice
    { productId: 4, specGroupId: 2 },
    { productId: 4, specGroupId: 4 },
  ];

  await db.insert(productSpecifications).values(productSpecData);
  console.log("✅ Product specifications linked");

  // Insert app settings
  await db.insert(appSettings).values([
    { key: "current_language", value: "en" },
  ]);
  console.log("✅ App settings inserted");

  // Insert sample coupons
  const couponData = [
    {
      code: "WELCOME10",
      type: "fixed" as const,
      value: "10.00",
      expiresAt: new Date("2026-12-31"),
    },
    {
      code: "SUMMER20",
      type: "percentage" as const,
      value: "20.00",
      expiresAt: new Date("2026-08-31"),
    },
  ];

  await db.insert(coupons).values(couponData);
  console.log("✅ Coupons inserted");

  console.log("🎉 Database seeded successfully!");
}

seed().catch((error) => {
  console.error("❌ Seeding failed:", error);
  process.exit(1);
});
