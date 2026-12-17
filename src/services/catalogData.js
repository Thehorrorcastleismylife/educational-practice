const categoryImages = import.meta.glob('../assets/images/categories/*.{jpg,jpeg,png}', {
  eager: true,
  query: '?url',
  import: 'default',
})

const productImages = import.meta.glob('../assets/images/products/**/*.{jpg,jpeg,png}', {
  eager: true,
  query: '?url',
  import: 'default',
})

function categoryImage(file) {
  return categoryImages[`../assets/images/categories/${file}`]
}

function productImage(folder, file) {
  return productImages[`../assets/images/products/${folder}/${file}`]
}

export const CATEGORIES = [
  {
    id: 'ready-food',
    name: 'Готовая еда',
    image: categoryImage('ready-food.jpg'),
    subcategories: [{ id: 'all-ready-food', name: 'Вся готовая еда' }],
  },
  {
    id: 'vegetables-fruits',
    name: 'Овощи и фрукты',
    image: categoryImage('vegetables-fruits.jpg'),
    subcategories: [{ id: 'all-vegetables-fruits', name: 'Все овощи и фрукты' }],
  },
  {
    id: 'meat-fish',
    name: 'Мясо и рыба',
    image: categoryImage('meat-fish.jpg'),
    subcategories: [{ id: 'all-meat-fish', name: 'Вся мясная и рыбная продукция' }],
  },
  {
    id: 'dairy-eggs-cheese',
    name: 'Молоко, яйца и сыр',
    image: categoryImage('dairy-eggs-cheese.jpg'),
    subcategories: [{ id: 'all-dairy-eggs-cheese', name: 'Всё молоко, яйца и сыр' }],
  },
  {
    id: 'bread-bakery',
    name: 'Хлеб и выпечка',
    image: categoryImage('bread-bakery.jpg'),
    subcategories: [{ id: 'all-bread-bakery', name: 'Весь хлеб и выпечка' }],
  },
  {
    id: 'sweets',
    name: 'Сладкое',
    image: categoryImage('sweets.jpg'),
    subcategories: [{ id: 'all-sweets', name: 'Всё сладкое' }],
  },
  {
    id: 'snacks',
    name: 'Снеки',
    image: categoryImage('snacks.jpg'),
    subcategories: [{ id: 'all-snacks', name: 'Все снеки' }],
  },
  {
    id: 'drinks',
    name: 'Вода и напитки',
    image: categoryImage('drinks.jpg'),
    subcategories: [{ id: 'all-drinks', name: 'Вся вода и напитки' }],
  },
  {
    id: 'groceries',
    name: 'Бакалея',
    image: categoryImage('groceries.jpg'),
    subcategories: [{ id: 'all-groceries', name: 'Вся бакалея' }],
  },
  {
    id: 'frozen',
    name: 'Морозилка',
    image: categoryImage('frozen.jpg'),
    subcategories: [{ id: 'all-frozen', name: 'Всё из морозилки' }],
  },
]

export const PRODUCTS = [
  {
    id: 'blin-cezar',
    categoryId: 'ready-food',
    subcategoryId: 'all-ready-food',
    name: 'Блин цезарь Creative Kitchen',
    unit: '170 г',
    price: 189,
    image: productImage('ready-food', 'blin-cezar.jpg'),
    description:
      'Тонкий пшеничный блин с сочным куриным филе, хрустящим салатом, томатами черри и сыром в сливочном соусе «Цезарь». Готовое блюдо — можно разогреть в микроволновке за пару минут или взять с собой.',
    composition:
      'Блин пшеничный, филе куриное, салат айсберг, томаты черри, сыр твёрдый, соус «Цезарь», масло растительное, соль, специи.',
  },
  {
    id: 'olivie',
    categoryId: 'ready-food',
    subcategoryId: 'all-ready-food',
    name: 'Оливье Creative Kitchen, с колбасой',
    unit: '200 г',
    price: 149,
    image: productImage('ready-food', 'olivie.jpg'),
    description:
      'Классический салат оливье по домашнему рецепту: картофель, морковь, огурцы, зелёный горошек и варёная колбаса под лёгким майонезом. Сытное готовое блюдо для обеда или ужина.',
    composition:
      'Картофель, морковь, огурцы солёные, горошек зелёный, колбаса варёная, яйца куриные, лук репчатый, майонез, соль, специи.',
  },
  {
    id: 'roll-tempura',
    categoryId: 'ready-food',
    subcategoryId: 'all-ready-food',
    name: 'Ролл темпура Самокат, с крабовым мясом',
    unit: '190 г',
    price: 229,
    image: productImage('ready-food', 'roll-tempura.jpg'),
    description:
      'Рисовый ролл в хрустящей панировке темпура с нежным крабовым мясом, сливочным сыром и огурцом. Подаётся с соевым соусом и кунжутом.',
    composition:
      'Рис, крабовое мясо, сыр сливочный, огурец, мука пшеничная, панировочные сухари, масло растительное, соус соевый, кунжут.',
  },
  {
    id: 'tomatoes',
    categoryId: 'vegetables-fruits',
    subcategoryId: 'all-vegetables-fruits',
    name: 'Красные томаты Экокультура, Тоскана, коктейльные, сливовидные',
    unit: '250 г',
    price: 249,
    image: productImage('vegetables-fruits', 'tomatoes.jpg'),
    description:
      'Спелые сливовидные томаты сорта «Тоскана» с насыщенным сладким вкусом и тонкой кожицей. Отлично подходят для салатов, закусок и запекания.',
    composition: 'Томаты свежие.',
  },
  {
    id: 'cucumber',
    categoryId: 'vegetables-fruits',
    subcategoryId: 'all-vegetables-fruits',
    name: 'Огурец, среднеплодный, 1 шт.',
    unit: '1 шт. (~130 г)',
    price: 39,
    image: productImage('vegetables-fruits', 'cucumber.jpg'),
    description:
      'Свежий среднеплодный огурец с плотной хрустящей мякотью и тонкой кожицей. Универсальный овощ для салатов, окрошки и домашних заготовок.',
    composition: 'Огурец свежий.',
  },
  {
    id: 'mini-cucumbers',
    categoryId: 'vegetables-fruits',
    subcategoryId: 'all-vegetables-fruits',
    name: 'Огурцы Ботаника, Хрустики, мини, гладкие',
    unit: '200 г',
    price: 129,
    image: productImage('vegetables-fruits', 'mini-cucumbers.jpg'),
    description:
      'Маленькие гладкие огурчики с ярким хрустом и нежной кожицей. Приятно хрустят целиком — идеальны для перекуса, салатов и детских обедов.',
    composition: 'Огурцы свежие.',
  },
  {
    id: 'salad-mix',
    categoryId: 'vegetables-fruits',
    subcategoryId: 'all-vegetables-fruits',
    name: 'Салат Романия, Супер микс',
    unit: '100 г',
    price: 139,
    image: productImage('vegetables-fruits', 'salad-mix.jpg'),
    description:
      'Готовая смесь свежих салатных листьев с разными оттенками вкуса — от нежного до слегка горьковатого. Промыта и упакована, остаётся только выбрать заправку.',
    composition:
      'Листья салата (романо, руккола, радичио, шпинат), готовые к употреблению.',
  },
  {
    id: 'cutlets',
    categoryId: 'meat-fish',
    subcategoryId: 'all-meat-fish',
    name: 'Котлеты Мираторг, из мраморной говядины, охлаждённые',
    unit: '360 г',
    price: 389,
    image: productImage('meat-fish', 'cutlets.jpg'),
    description:
      'Сочные охлаждённые котлеты из мраморной говядины с добавлением лука и специй. Быстро обжариваются на сковороде и подходят для бургеров или ужина с гарниром.',
    composition:
      'Говядина мраморная, лук репчатый, вода питьевая, сухари панировочные, соль, перец чёрный, специи.',
  },
  {
    id: 'pork-loin',
    categoryId: 'meat-fish',
    subcategoryId: 'all-meat-fish',
    name: 'Свиная корейка Слово мясника, без кости, охлаждённая',
    unit: '500 г',
    price: 469,
    image: productImage('meat-fish', 'pork-loin.jpg'),
    description:
      'Нежная охлаждённая корейка без кости с тонкими прослойками жира. Хорошо подходит для запекания целиком, стейков на гриле и домашних котлет.',
    composition: 'Свинина (корейка), соль, специи.',
  },
  {
    id: 'minced-meat',
    categoryId: 'meat-fish',
    subcategoryId: 'all-meat-fish',
    name: 'Свино-говяжий фарш Слово мясника, По-домашнему, охлаждённый',
    unit: '400 г',
    price: 359,
    image: productImage('meat-fish', 'minced-meat.jpg'),
    description:
      'Охлаждённый фарш из свинины и говядины, приготовленный по домашнему рецепту. Идеален для котлет, тефтелей, фрикаделек и начинки для пирогов.',
    composition: 'Свинина, говядина, лук репчатый, соль, перец чёрный.',
  },
  {
    id: 'milk',
    categoryId: 'dairy-eggs-cheese',
    subcategoryId: 'all-dairy-eggs-cheese',
    name: 'Молоко Домик в деревне, 2,5%, пастеризованное',
    unit: '930 мл',
    price: 109,
    image: productImage('dairy-eggs-cheese', 'milk.jpg'),
    description:
      'Пастеризованное питьевое молоко с мягким сливочным вкусом и жирностью 2,5%. Подходит для кофе, каш, выпечки и ежедневного завтрака.',
    composition: 'Молоко цельное, молоко обезжиренное.',
  },
  {
    id: 'chocolate-butter',
    categoryId: 'dairy-eggs-cheese',
    subcategoryId: 'all-dairy-eggs-cheese',
    name: 'Сливочное масло Рогачевъ, 62%, шоколадное, ГОСТ',
    unit: '180 г',
    price: 149,
    image: productImage('dairy-eggs-cheese', 'chocolate-butter.jpg'),
    description:
      'Нежное сливочное масло с какао и сахаром — десертный вкус детства. Намазывайте на тосты, добавляйте в кашу или используйте для домашней выпечки.',
    composition:
      'Масло сливочное, сахар, какао-порошок, эмульгатор, ароматизатор натуральный.',
  },
  {
    id: 'sour-cream',
    categoryId: 'dairy-eggs-cheese',
    subcategoryId: 'all-dairy-eggs-cheese',
    name: 'Сметана Чабан, 15%',
    unit: '200 г',
    price: 129,
    image: productImage('dairy-eggs-cheese', 'sour-cream.jpg'),
    description:
      'Густая сметана с приятной жирностью 15% и чистым молочным вкусом. Отлично подходит к блинам, борщу, творогу и для заправки салатов.',
    composition: 'Сливки нормализованные, закваска молочнокислых микроорганизмов.',
  },
  {
    id: 'ciabatta',
    categoryId: 'bread-bakery',
    subcategoryId: 'all-bread-bakery',
    name: 'Пшеничная чиабатта Черёмушки',
    unit: '200 г',
    price: 89,
    image: productImage('bread-bakery', 'ciabatta.jpg'),
    description:
      'Итальянская чиабатта с хрустящей корочкой и воздушным мякишем. Удобно для сэндвичей, брускетт и подачи к супу.',
    composition:
      'Мука пшеничная высшего сорта, вода питьевая, соль, дрожжи хлебопекарные, масло оливковое.',
  },
  {
    id: 'bread-monge',
    categoryId: 'bread-bakery',
    subcategoryId: 'all-bread-bakery',
    name: 'Пшеничный хлеб Буланже профессиональ Русь, Монж',
    unit: '350 г',
    price: 119,
    image: productImage('bread-bakery', 'bread-monge.jpg'),
    description:
      'Пшеничный хлеб на закваске с тонкой корочкой и мягким пористым мякишем. Долго остаётся свежим и хорошо сочетается с маслом, сыром и супами.',
    composition:
      'Мука пшеничная, вода питьевая, закваска, соль, дрожжи хлебопекарные.',
  },
  {
    id: 'bread-derevensky',
    categoryId: 'bread-bakery',
    subcategoryId: 'all-bread-bakery',
    name: 'Хлеб Буланже профессиональ Русь, Деревенский',
    unit: '400 г',
    price: 99,
    image: productImage('bread-bakery', 'bread-derevensky.jpg'),
    description:
      'Классический деревенский хлеб с плотным мякишем и выразительной корочкой. Универсальный вариант к обеду, на тосты и для домашних бутербродов.',
    composition:
      'Мука пшеничная, мука ржаная, вода питьевая, соль, дрожжи хлебопекарные, закваска.',
  },
  {
    id: 'plombir-backpack',
    categoryId: 'sweets',
    subcategoryId: 'all-sweets',
    name: 'Пломбир Самокат, c вишнёвым вкусом, в форме рюкзака',
    unit: '180 мл',
    price: 189,
    image: productImage('sweets', 'plombir-backpack.jpg'),
    description:
      'Сливочный пломбир с яркой вишнёвой ноткой в необычной форме рюкзака. Весёлое мороженое для детей и взрослых — удобно держать за «лямки».',
    composition:
      'Молоко нормализованное, сливки, сахар, вишнёвое пюре, сироп глюкозы, стабилизатор, ароматизатор.',
  },
  {
    id: 'ice-cream-cake',
    categoryId: 'sweets',
    subcategoryId: 'all-sweets',
    name: 'Торт-мороженое Самокат, малина и манго-маракуйя, с хрустящей посыпкой',
    unit: '350 г',
    price: 349,
    image: productImage('sweets', 'ice-cream-cake.jpg'),
    description:
      'Десерт-мороженое с двумя фруктовыми прослойками: малиной и сочным манго с маракуйей. Сверху — хрустящая посыпка, которая придаёт контраст нежному пломбиру.',
    composition:
      'Мороженое пломбир, пюре малины, пюре манго, пюре маракуйи, сахар, вафельная крошка, стабилизатор.',
  },
  {
    id: 'plombir-brownie',
    categoryId: 'sweets',
    subcategoryId: 'all-sweets',
    name: 'Шоколадно-ванильный пломбир Коровка из Кореновки, с крошкой брауни',
    unit: '220 мл',
    price: 159,
    image: productImage('sweets', 'plombir-brownie.jpg'),
    description:
      'Пломбир с ванильно-шоколадным вкусом и кусочками шоколадного брауни. Насыщенный десерт для любителей шоколада и мягкого сливочного мороженого.',
    composition:
      'Молоко, сливки, сахар, какао-порошок, шоколадная крошка брауни, стабилизатор, ароматизатор ванили.',
  },
  {
    id: 'bruschette',
    categoryId: 'snacks',
    subcategoryId: 'all-snacks',
    name: 'Хлебные сухарики Maretti Bruschette, печёные, со вкусом трюфеля и сыра',
    unit: '90 г',
    price: 99,
    image: productImage('snacks', 'bruschette.jpg'),
    description:
      'Хрустящие печёные сухарики с ароматом трюфеля и сыра. Приятный перекус к фильму, добавка к супу или начинка для салата.',
    composition:
      'Мука пшеничная, масло оливковое, сахар, соль, сыворотка молочная, сырный порошок, ароматизатор трюфеля, дрожжи.',
  },
  {
    id: 'crunchips',
    categoryId: 'snacks',
    subcategoryId: 'all-snacks',
    name: 'Чипсы Crunchips, X-Cut, рифлёные, сметана и специи',
    unit: '140 г',
    price: 149,
    image: productImage('snacks', 'crunchips.jpg'),
    description:
      'Рифлёные картофельные чипсы с насыщенным вкусом сметаны и пряных специй. Хрустящая текстура и яркая приправа — для большой компании.',
    composition:
      'Картофель, масло растительное, приправа «Сметана и специи» (сухая молочная сыворотка, соль, сахар, лук, чеснок, специи, регулятор кислотности).',
  },
  {
    id: 'lays',
    categoryId: 'snacks',
    subcategoryId: 'all-snacks',
    name: 'Чипсы Lay’s, красная икра и масло',
    unit: '140 г',
    price: 139,
    image: productImage('snacks', 'lays.jpg'),
    description:
      'Тонкие картофельные чипсы с необычным вкусом красной икры и сливочного масла. Идеальны для вечеринки или просмотра любимого фильма.',
    composition:
      'Картофель, масло подсолнечное, приправа (соль, лактоза, сахар, порошок икры, дрожжевой экстракт, специи, ароматизаторы).',
  },
  {
    id: 'nescafe-mocha',
    categoryId: 'drinks',
    subcategoryId: 'all-drinks',
    name: 'Кофейный напиток Nescafé, Mocha, с какао',
    unit: '250 мл',
    price: 89,
    image: productImage('drinks', 'nescafe-mocha.jpg'),
    description:
      'Готовый охлаждённый кофейный напиток с добавлением какао и молока. Мягкий сладкий вкус мокко — удобно взять с собой по дороге на работу или учёбу.',
    composition:
      'Вода, молоко, сахар, экстракт кофе, какао-порошок, сухое обезжиренное молоко, стабилизаторы, ароматизатор.',
  },
  {
    id: 'adrenaline',
    categoryId: 'drinks',
    subcategoryId: 'all-drinks',
    name: 'Энергетик Adrenaline Rush, Silver Energy, без сахара',
    unit: '449 мл',
    price: 129,
    image: productImage('drinks', 'adrenaline.jpg'),
    description:
      'Газированный энергетический напиток без сахара с лёгким цитрусовым вкусом и витаминами группы B. Освежает и помогает взбодриться в долгий день.',
    composition:
      'Вода газированная, регуляторы кислотности, ароматизаторы, кофеин, таурин, витамины B3, B6, B12, подсластители.',
  },
  {
    id: 'lemonade',
    categoryId: 'drinks',
    subcategoryId: 'all-drinks',
    name: 'Яблочно-грушевый лимонад Самокат, с газом',
    unit: '500 мл',
    price: 99,
    image: productImage('drinks', 'lemonade.jpg'),
    description:
      'Освежающий газированный лимонад на основе яблочного и грушевого соков. Умеренно сладкий, с ярким фруктовым ароматом — хорош в жару и к обеду.',
    composition:
      'Вода газированная, сок яблочный, сок грушевый, сахар, лимонный сок, натуральный ароматизатор.',
  },
  {
    id: 'buckwheat',
    categoryId: 'groceries',
    subcategoryId: 'all-groceries',
    name: 'Гречневая крупа Самокат, ядрица, пропаренная',
    unit: '800 г',
    price: 79,
    image: productImage('groceries', 'buckwheat.jpg'),
    description:
      'Пропаренная гречневая ядрица, которая быстро варится и получается рассыпчатой. Полезный гарнир к мясу, рыбе или основа для утренней каши.',
    composition: 'Крупа гречневая ядрица.',
  },
  {
    id: 'makfa-pasta',
    categoryId: 'groceries',
    subcategoryId: 'all-groceries',
    name: 'Макароны Makfa, витки',
    unit: '450 г',
    price: 69,
    image: productImage('groceries', 'makfa-pasta.jpg'),
    description:
      'Изделия из твёрдых сортов пшеницы в форме спиралек. Держат форму при варке и хорошо сочетаются с соусами, овощами и сыром.',
    composition: 'Мука из твёрдой пшеницы, вода питьевая.',
  },
  {
    id: 'oatmeal',
    categoryId: 'groceries',
    subcategoryId: 'all-groceries',
    name: 'Овсяные хлопья Самокат, Геркулес, 800 г',
    unit: '800 г',
    price: 109,
    image: productImage('groceries', 'oatmeal.jpg'),
    description:
      'Цельные овсяные хлопья быстрого приготовления. Подходят для варки каши на молоке или воде, а также для домашнего печенья и гранолы.',
    composition: 'Хлопья овсяные.',
  },
  {
    id: 'bibigo-dumplings',
    categoryId: 'frozen',
    subcategoryId: 'all-frozen',
    name: 'Дамплинги Bibigo, Королевские, с говядиной и чёрным перцем',
    unit: '400 г',
    price: 329,
    image: productImage('frozen', 'bibigo-dumplings.jpg'),
    description:
      'Азиатские пельмени с тонким тестом и сочной начинкой из говядины с чёрным перцем. Готовятся на пару, варятся или обжариваются — за 8 минут получится полноценное блюдо.',
    composition:
      'Тесто (мука пшеничная, вода, соль), говядина, лук репчатый, соевый соус, чёрный перец, имбирь, специи.',
  },
  {
    id: 'mirage-dumplings',
    categoryId: 'frozen',
    subcategoryId: 'all-frozen',
    name: 'Пельмени Мираторг, из мраморной говядины',
    unit: '500 г',
    price: 399,
    image: productImage('frozen', 'mirage-dumplings.jpg'),
    description:
      'Пельмени с начинкой из мраморной говядины и лука. Плотное тонкое тесто сохраняет сочность фарша — идеальны со сметаной, маслом и зеленью.',
    composition:
      'Мука пшеничная, вода, говядина мраморная, лук репчатый, соль, перец чёрный, специи.',
  },
  {
    id: 'sibir-dumplings',
    categoryId: 'frozen',
    subcategoryId: 'all-frozen',
    name: 'Пельмени Сибирская коллекция, Фирменные',
    unit: '600 г',
    price: 289,
    image: productImage('frozen', 'sibir-dumplings.jpg'),
    description:
      'Классические сибирские пельмени из смеси говядины и свинины с добавлением лука и перца. Проверенный вкус домашних пельменей на каждый день.',
    composition:
      'Мука пшеничная, вода, говядина, свинина, лук репчатый, соль, перец чёрный, специи.',
  },
]

export const PRICE_LIMITS = {
  min: 0,
  max: 500,
  step: 10,
}

export function getProductById(productId) {
  return PRODUCTS.find((product) => product.id === productId) ?? null
}

export function formatPrice(value) {
  return `${new Intl.NumberFormat('ru-RU').format(value)} ₽`
}
