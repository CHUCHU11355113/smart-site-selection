export type Language = "zh" | "en" | "ru";

export const translations = {
  zh: {
    // Navigation
    nav: {
      home: "首页",
      order: "点单",
      mall: "购物中心",
      orders: "订单",
      me: "我的",
    },
    // Home page
    home: {
      title: "欢迎",
      promotions: "优惠活动",
      newProducts: "新品推荐",
    },
    // Order page
    orderPage: {
      title: "点单",
      search: "搜索商品",
      addToCart: "加入购物车",
      cart: "购物车",
      checkout: "结算",
      noItems: "购物车是空的",
      total: "总计",
    },
    // Product modal
    productModal: {
      close: "关闭",
      cupSize: "杯型",
      temperature: "温度",
      iceLevel: "冰量",
      sugarLevel: "糖度",
      toppings: "小料",
      quantity: "数量",
      addToCart: "加入购物车",
    },
    // Checkout page
    checkout: {
      title: "结算",
      orderSummary: "订单摘要",
      deliveryMethod: "配送方式",
      pickup: "自取",
      delivery: "外卖",
      coupon: "优惠券",
      selectCoupon: "选择优惠券",
      points: "积分抵扣",
      usePoints: "使用积分",
      insufficientPoints: "积分不足",
      paymentSummary: "支付摘要",
      subtotal: "小计",
      discount: "折扣",
      deliveryFee: "配送费",
      pointsUsed: "使用积分",
      totalAmount: "总计",
      placeOrder: "下单",
      orderSuccess: "下单成功",
      pickupCode: "提货码",
    },
    // Orders page
    ordersPage: {
      title: "我的订单",
      status: {
        PENDING: "待支付",
        AUTHORIZED: "已授权",
        CAPTURED: "已完成",
        VOIDED: "已取消",
        FAILED: "支付失败",
      },
      pickupCode: "提货码",
      orderTime: "下单时间",
      orderDetails: "订单详情",
    },
    // Profile page
    profile: {
      title: "我的",
      points: "积分",
      coupons: "优惠券",
      balance: "余额",
      myAddresses: "我的地址",
      kolCenter: "达人中心",
      favorites: "收藏",
      helpSupport: "帮助与支持",
      logout: "退出登录",
      settings: "设置",
      language: "语言",
      notifications: "通知",
    },
    // Common
    common: {
      loading: "加载中...",
      error: "错误",
      success: "成功",
      confirm: "确认",
      cancel: "取消",
      save: "保存",
      delete: "删除",
      edit: "编辑",
      add: "添加",
      search: "搜索",
      filter: "筛选",
      sort: "排序",
      refresh: "刷新",
    },
  },
  en: {
    // Navigation
    nav: {
      home: "Home",
      order: "Order",
      mall: "Mall",
      orders: "Orders",
      me: "Me",
    },
    // Home page
    home: {
      title: "Welcome",
      promotions: "Promotions",
      newProducts: "New Products",
    },
    // Order page
    orderPage: {
      title: "Order",
      search: "Search products",
      addToCart: "Add to Cart",
      cart: "Cart",
      checkout: "Checkout",
      noItems: "Cart is empty",
      total: "Total",
    },
    // Product modal
    productModal: {
      close: "Close",
      cupSize: "Cup Size",
      temperature: "Temperature",
      iceLevel: "Ice Level",
      sugarLevel: "Sugar Level",
      toppings: "Toppings",
      quantity: "Quantity",
      addToCart: "Add to Cart",
    },
    // Checkout page
    checkout: {
      title: "Checkout",
      orderSummary: "Order Summary",
      deliveryMethod: "Delivery Method",
      pickup: "Pickup",
      delivery: "Delivery",
      coupon: "Coupon",
      selectCoupon: "Select Coupon",
      points: "Points Redemption",
      usePoints: "Use Points",
      insufficientPoints: "Insufficient Points",
      paymentSummary: "Payment Summary",
      subtotal: "Subtotal",
      discount: "Discount",
      deliveryFee: "Delivery Fee",
      pointsUsed: "Points Used",
      totalAmount: "Total Amount",
      placeOrder: "Place Order",
      orderSuccess: "Order Placed Successfully",
      pickupCode: "Pickup Code",
    },
    // Orders page
    ordersPage: {
      title: "My Orders",
      status: {
        PENDING: "Pending",
        AUTHORIZED: "Authorized",
        CAPTURED: "Completed",
        VOIDED: "Cancelled",
        FAILED: "Failed",
      },
      pickupCode: "Pickup Code",
      orderTime: "Order Time",
      orderDetails: "Order Details",
    },
    // Profile page
    profile: {
      title: "Profile",
      points: "Points",
      coupons: "Coupons",
      balance: "Balance",
      myAddresses: "My Addresses",
      kolCenter: "KOL Center",
      favorites: "Favorites",
      helpSupport: "Help & Support",
      logout: "Logout",
      settings: "Settings",
      language: "Language",
      notifications: "Notifications",
    },
    // Common
    common: {
      loading: "Loading...",
      error: "Error",
      success: "Success",
      confirm: "Confirm",
      cancel: "Cancel",
      save: "Save",
      delete: "Delete",
      edit: "Edit",
      add: "Add",
      search: "Search",
      filter: "Filter",
      sort: "Sort",
      refresh: "Refresh",
    },
  },
  ru: {
    // Navigation
    nav: {
      home: "Главная",
      order: "Заказать",
      mall: "Магазин",
      orders: "Заказы",
      me: "Профиль",
    },
    // Home page
    home: {
      title: "Добро пожаловать",
      promotions: "Акции",
      newProducts: "Новинки",
    },
    // Order page
    orderPage: {
      title: "Заказать",
      search: "Поиск товаров",
      addToCart: "Добавить в корзину",
      cart: "Корзина",
      checkout: "Оформить заказ",
      noItems: "Корзина пуста",
      total: "Итого",
    },
    // Product modal
    productModal: {
      close: "Закрыть",
      cupSize: "Размер стакана",
      temperature: "Температура",
      iceLevel: "Уровень льда",
      sugarLevel: "Уровень сахара",
      toppings: "Добавки",
      quantity: "Количество",
      addToCart: "Добавить в корзину",
    },
    // Checkout page
    checkout: {
      title: "Оформление заказа",
      orderSummary: "Состав заказа",
      deliveryMethod: "Способ получения",
      pickup: "Самовывоз",
      delivery: "Доставка",
      coupon: "Купон",
      selectCoupon: "Выбрать купон",
      points: "Списание баллов",
      usePoints: "Использовать баллы",
      insufficientPoints: "Недостаточно баллов",
      paymentSummary: "Итоговая сумма",
      subtotal: "Промежуточный итог",
      discount: "Скидка",
      deliveryFee: "Стоимость доставки",
      pointsUsed: "Списано баллов",
      totalAmount: "Итого к оплате",
      placeOrder: "Оформить заказ",
      orderSuccess: "Заказ успешно оформлен",
      pickupCode: "Код получения",
    },
    // Orders page
    ordersPage: {
      title: "Мои заказы",
      status: {
        PENDING: "Ожидает оплаты",
        AUTHORIZED: "Авторизован",
        CAPTURED: "Завершён",
        VOIDED: "Отменён",
        FAILED: "Ошибка оплаты",
      },
      pickupCode: "Код получения",
      orderTime: "Время заказа",
      orderDetails: "Детали заказа",
    },
    // Profile page
    profile: {
      title: "Профиль",
      points: "Баллы",
      coupons: "Купоны",
      balance: "Баланс",
      myAddresses: "Мои адреса",
      kolCenter: "Партнёрский центр",
      favorites: "Избранное",
      helpSupport: "Помощь и поддержка",
      logout: "Выйти",
      settings: "Настройки",
      language: "Язык",
      notifications: "Уведомления",
    },
    // Common
    common: {
      loading: "Загрузка...",
      error: "Ошибка",
      success: "Успешно",
      confirm: "Подтвердить",
      cancel: "Отмена",
      save: "Сохранить",
      delete: "Удалить",
      edit: "Редактировать",
      add: "Добавить",
      search: "Поиск",
      filter: "Фильтр",
      sort: "Сортировка",
      refresh: "Обновить",
    },
  },
};

export function getTranslation(lang: Language, key: string): string {
  const keys = key.split(".");
  let value: any = translations[lang];

  for (const k of keys) {
    if (value && typeof value === "object") {
      value = value[k];
    } else {
      return key; // Return key if translation not found
    }
  }

  return typeof value === "string" ? value : key;
}

export function getMultiLangField<T extends { zh: string; en: string; ru: string }>(
  field: T,
  lang: Language
): string {
  return field[lang] || field.en || field.zh;
}
