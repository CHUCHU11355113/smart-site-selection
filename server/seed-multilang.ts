import { getDb } from "./db";
import { categories, products, productSizes, specificationGroups, specificationOptions, productSpecifications } from "../drizzle/schema";

/**
 * Comprehensive Multi-Language Seed Data
 * This script populates the database with complete ZH/EN/RU translations
 */

async function seedMultiLanguageData() {
  const db = await getDb();
  if (!db) {
    console.error("Database not available");
    return;
  }

  console.log("🌍 Starting multi-language data seeding...");

  // Clear existing data
  await db.delete(productSpecifications);
  await db.delete(specificationOptions);
  await db.delete(specificationGroups);
  await db.delete(productSizes);
  await db.delete(products);
  await db.delete(categories);

  // ============= CATEGORIES =============
  const categoryData = [
    {
      names: {
        zh: "奶茶",
        en: "Milk Tea",
        ru: "Молочный чай"
      },
      displayOrder: 1
    },
    {
      names: {
        zh: "果茶",
        en: "Fruit Tea",
        ru: "Фруктовый чай"
      },
      displayOrder: 2
    },
    {
      names: {
        zh: "咖啡",
        en: "Coffee",
        ru: "Кофе"
      },
      displayOrder: 3
    },
    {
      names: {
        zh: "小食",
        en: "Snacks",
        ru: "Закуски"
      },
      displayOrder: 4
    },
    {
      names: {
        zh: "季节限定",
        en: "Seasonal",
        ru: "Сезонные напитки"
      },
      displayOrder: 5
    }
  ];

  const insertedCategories = await db.insert(categories).values(categoryData).$returningId();
  console.log(`✅ Inserted ${insertedCategories.length} categories`);

  // ============= PRODUCTS =============
  const productData = [
    {
      categoryId: insertedCategories[0].id,
      names: {
        zh: "经典珍珠奶茶",
        en: "Classic Pearl Milk Tea",
        ru: "Классический жемчужный молочный чай"
      },
      descriptions: {
        zh: "经典台湾珍珠奶茶，香浓奶香配Q弹珍珠",
        en: "Classic Taiwanese bubble tea with chewy pearls",
        ru: "Классический тайваньский молочный чай с жевательными жемчужинами тапиоки"
      },
      imageUrl: "https://images.unsplash.com/photo-1525385133512-2f3bdd039054?w=400",
      stockType: "INSTANT" as const,
      defaultTemperature: "Cold" as const
    },
    {
      categoryId: insertedCategories[0].id,
      names: {
        zh: "黑糖波霸奶茶",
        en: "Brown Sugar Boba Milk Tea",
        ru: "Молочный чай с коричневым сахаром и бобой"
      },
      descriptions: {
        zh: "浓郁黑糖香气，搭配大颗波霸，甜蜜满分",
        en: "Rich brown sugar flavor with large boba pearls",
        ru: "Насыщенный вкус коричневого сахара с крупными жемчужинами бобы"
      },
      imageUrl: "https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?w=400",
      stockType: "INSTANT" as const,
      defaultTemperature: "Cold" as const
    },
    {
      categoryId: insertedCategories[0].id,
      names: {
        zh: "抹茶拿铁",
        en: "Matcha Latte",
        ru: "Матча латте"
      },
      descriptions: {
        zh: "日本进口抹茶粉，奶香浓郁，口感顺滑",
        en: "Japanese matcha powder with creamy milk",
        ru: "Японский порошок матча с кремовым молоком"
      },
      imageUrl: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=400",
      stockType: "INSTANT" as const,
      defaultTemperature: "Hot" as const
    },
    {
      categoryId: insertedCategories[1].id,
      names: {
        zh: "百香果绿茶",
        en: "Passion Fruit Green Tea",
        ru: "Зелёный чай с маракуйей"
      },
      descriptions: {
        zh: "清新百香果搭配优质绿茶，酸甜可口",
        en: "Fresh passion fruit with premium green tea",
        ru: "Свежая маракуйя с премиальным зелёным чаем"
      },
      imageUrl: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400",
      stockType: "INSTANT" as const,
      defaultTemperature: "Cold" as const
    },
    {
      categoryId: insertedCategories[1].id,
      names: {
        zh: "芒果冰沙",
        en: "Mango Smoothie",
        ru: "Манговый смузи"
      },
      descriptions: {
        zh: "新鲜芒果打制，清凉解暑，果香浓郁",
        en: "Fresh mango blended smoothie, refreshing and fruity",
        ru: "Свежий манговый смузи, освежающий и фруктовый"
      },
      imageUrl: "https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=400",
      stockType: "INSTANT" as const,
      defaultTemperature: "Cold" as const
    },
    {
      categoryId: insertedCategories[2].id,
      names: {
        zh: "美式咖啡",
        en: "Americano",
        ru: "Американо"
      },
      descriptions: {
        zh: "精选咖啡豆，浓郁醇香，提神醒脑",
        en: "Premium coffee beans, rich and aromatic",
        ru: "Премиальные кофейные зёрна, насыщенный и ароматный"
      },
      imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400",
      stockType: "INSTANT" as const,
      defaultTemperature: "Hot" as const
    },
    {
      categoryId: insertedCategories[2].id,
      names: {
        zh: "焦糖玛奇朵",
        en: "Caramel Macchiato",
        ru: "Карамельный макиато"
      },
      descriptions: {
        zh: "香浓焦糖与浓缩咖啡的完美结合",
        en: "Perfect blend of caramel and espresso",
        ru: "Идеальное сочетание карамели и эспрессо"
      },
      imageUrl: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400",
      stockType: "INSTANT" as const,
      defaultTemperature: "Hot" as const
    },
    {
      categoryId: insertedCategories[3].id,
      names: {
        zh: "鸡米花",
        en: "Popcorn Chicken",
        ru: "Попкорн из курицы"
      },
      descriptions: {
        zh: "酥脆外皮，鲜嫩多汁，完美小食",
        en: "Crispy outside, juicy inside, perfect snack",
        ru: "Хрустящая снаружи, сочная внутри, идеальная закуска"
      },
      imageUrl: "https://images.unsplash.com/photo-1562967914-608f82629710?w=400",
      stockType: "PHYSICAL" as const,
      defaultTemperature: "Hot" as const
    },
    {
      categoryId: insertedCategories[4].id,
      names: {
        zh: "草莓奶昔（限定）",
        en: "Strawberry Milkshake (Limited)",
        ru: "Клубничный милкшейк (ограниченная серия)"
      },
      descriptions: {
        zh: "当季新鲜草莓，奶香浓郁，限时供应",
        en: "Fresh seasonal strawberries, creamy and limited time",
        ru: "Свежая сезонная клубника, кремовый и ограниченное время"
      },
      imageUrl: "https://images.unsplash.com/photo-1579954115545-a95591f28bfc?w=400",
      stockType: "INSTANT" as const,
      defaultTemperature: "Cold" as const
    }
  ];

  const insertedProducts = await db.insert(products).values(productData).$returningId();
  console.log(`✅ Inserted ${insertedProducts.length} products`);

  // ============= PRODUCT SIZES =============
  const sizeData = insertedProducts.flatMap((product, index) => [
    {
      productId: product.id,
      names: {
        zh: "中杯",
        en: "Medium",
        ru: "Средний"
      },
      price: (280 + (index * 10)).toFixed(2),
      displayOrder: 1
    },
    {
      productId: product.id,
      names: {
        zh: "大杯",
        en: "Large",
        ru: "Большой"
      },
      price: (320 + (index * 10)).toFixed(2),
      displayOrder: 2
    }
  ]);

  await db.insert(productSizes).values(sizeData);
  console.log(`✅ Inserted ${sizeData.length} product sizes`);

  // ============= SPECIFICATION GROUPS =============
  const specGroupData = [
    {
      names: {
        zh: "温度",
        en: "Temperature",
        ru: "Температура"
      },
      selectionType: "single" as const,
      displayOrder: 1
    },
    {
      names: {
        zh: "冰量",
        en: "Ice Level",
        ru: "Уровень льда"
      },
      selectionType: "single" as const,
      displayOrder: 2
    },
    {
      names: {
        zh: "糖度",
        en: "Sugar Level",
        ru: "Уровень сахара"
      },
      selectionType: "single" as const,
      displayOrder: 3
    },
    {
      names: {
        zh: "小料",
        en: "Toppings",
        ru: "Добавки"
      },
      selectionType: "multiple" as const,
      displayOrder: 4
    }
  ];

  const insertedSpecGroups = await db.insert(specificationGroups).values(specGroupData).$returningId();
  console.log(`✅ Inserted ${insertedSpecGroups.length} specification groups`);

  // ============= SPECIFICATION OPTIONS =============
  const specOptionData = [
    // Temperature
    {
      groupId: insertedSpecGroups[0].id,
      names: {
        zh: "冷",
        en: "Cold",
        ru: "Холодный"
      },
      priceModifier: "0.00",
      displayOrder: 1
    },
    {
      groupId: insertedSpecGroups[0].id,
      names: {
        zh: "热",
        en: "Hot",
        ru: "Горячий"
      },
      priceModifier: "0.00",
      displayOrder: 2
    },
    // Ice Level
    {
      groupId: insertedSpecGroups[1].id,
      names: {
        zh: "正常冰",
        en: "Normal Ice",
        ru: "Обычный лёд"
      },
      priceModifier: "0.00",
      displayOrder: 1
    },
    {
      groupId: insertedSpecGroups[1].id,
      names: {
        zh: "少冰",
        en: "Less Ice",
        ru: "Меньше льда"
      },
      priceModifier: "0.00",
      displayOrder: 2
    },
    {
      groupId: insertedSpecGroups[1].id,
      names: {
        zh: "去冰",
        en: "No Ice",
        ru: "Без льда"
      },
      priceModifier: "0.00",
      displayOrder: 3
    },
    // Sugar Level
    {
      groupId: insertedSpecGroups[2].id,
      names: {
        zh: "正常糖",
        en: "Normal Sugar",
        ru: "Обычный сахар"
      },
      priceModifier: "0.00",
      displayOrder: 1
    },
    {
      groupId: insertedSpecGroups[2].id,
      names: {
        zh: "70%糖",
        en: "70% Sugar",
        ru: "70% сахара"
      },
      priceModifier: "0.00",
      displayOrder: 2
    },
    {
      groupId: insertedSpecGroups[2].id,
      names: {
        zh: "50%糖",
        en: "50% Sugar",
        ru: "50% сахара"
      },
      priceModifier: "0.00",
      displayOrder: 3
    },
    {
      groupId: insertedSpecGroups[2].id,
      names: {
        zh: "30%糖",
        en: "30% Sugar",
        ru: "30% сахара"
      },
      priceModifier: "0.00",
      displayOrder: 4
    },
    {
      groupId: insertedSpecGroups[2].id,
      names: {
        zh: "无糖",
        en: "No Sugar",
        ru: "Без сахара"
      },
      priceModifier: "0.00",
      displayOrder: 5
    },
    // Toppings
    {
      groupId: insertedSpecGroups[3].id,
      names: {
        zh: "无",
        en: "None",
        ru: "Без добавок"
      },
      priceModifier: "0.00",
      displayOrder: 1
    },
    {
      groupId: insertedSpecGroups[3].id,
      names: {
        zh: "珍珠",
        en: "Pearls",
        ru: "Жемчужины"
      },
      priceModifier: "30.00",
      displayOrder: 2
    },
    {
      groupId: insertedSpecGroups[3].id,
      names: {
        zh: "布丁",
        en: "Pudding",
        ru: "Пудинг"
      },
      priceModifier: "30.00",
      displayOrder: 3
    },
    {
      groupId: insertedSpecGroups[3].id,
      names: {
        zh: "椰果",
        en: "Coconut Jelly",
        ru: "Кокосовое желе"
      },
      priceModifier: "30.00",
      displayOrder: 4
    },
    {
      groupId: insertedSpecGroups[3].id,
      names: {
        zh: "红豆",
        en: "Red Bean",
        ru: "Красная фасоль"
      },
      priceModifier: "20.00",
      displayOrder: 5
    }
  ];

  await db.insert(specificationOptions).values(specOptionData);
  console.log(`✅ Inserted ${specOptionData.length} specification options`);

  // ============= PRODUCT SPECIFICATIONS =============
  // Link all products to all spec groups
  const productSpecData = insertedProducts.flatMap(product => 
    insertedSpecGroups.map(group => ({
      productId: product.id,
      specGroupId: group.id
    }))
  );

  await db.insert(productSpecifications).values(productSpecData);
  console.log(`✅ Linked products to specifications`);

  console.log("🎉 Multi-language data seeding completed!");
}

seedMultiLanguageData()
  .then(() => {
    console.log("✅ Seed script finished successfully");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Seed script failed:", error);
    process.exit(1);
  });
