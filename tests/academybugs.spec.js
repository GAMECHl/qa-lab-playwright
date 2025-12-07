const { test, expect } = require('@playwright/test');

test.describe('Фінальний набір тестів для AcademyBugs.com', () => {

    // ТЕСТ #1: УСПІШНИЙ ПЕРЕХІД НА СТОРІНКУ ТОВАРУ
    test('Перевірка успішного переходу на сторінку товару', async ({ page }) => {
      // Крок 1: Відкриваємо сторінку зі списком усіх товарів
      await page.goto('https://academybugs.com/find-bugs/');

      // Крок 2: Знаходимо посилання на товар "DNK Yellow Shoes" і клікаємо на ПЕРШЕ з них
      await page.getByRole('link', { name: 'DNK Yellow Shoes' }).first().click();

      // Крок 3: Перевіряємо, що ми опинилися на правильній сторінці.
      const pageTitle = page.locator('h1').first();
      await expect(pageTitle).toHaveText('DNK Yellow Shoes');
    });

    // ТЕСТ #2: ДОДАВАННЯ ТОВАРУ В КОШИК
    test('Перевірка додавання товару в кошик', async ({ page }) => {
      // Крок 1: Відкриваємо сторінку товару "Blue Tshirt"
      await page.goto('https://academybugs.com/store/blue-tshirt/');

      // Крок 2: Натискаємо на кнопку "ADD TO CART".
      await page.getByRole('button', { name: 'ADD TO CART' }).click();

      // Крок 3: Перевіряємо, що нас перекинуло на сторінку кошика.
      await expect(page).toHaveURL(/.*my-cart/);

      // Крок 4: Перевіряємо, що на сторінці кошика є назва товару "Blue Tshirt".
      await expect(page.locator('body')).toContainText('Blue Tshirt');
    });


  test('Перевірка зміни валюти на сайті — ціна має змінитися (тест повинен провалитись за наявності бага)', async ({ page }) => {
    await page.goto('https://academybugs.com/find-bugs/', { timeout: 60000 });
    await page.waitForLoadState('networkidle');
    await page.getByRole('link', { name: 'DNK Yellow Shoes' }).first().click();
    await page.waitForLoadState('networkidle');
    const priceSelectors = [
      'span.ec_product_price',
      '.ec_product_price',
      '.ec_product_price_5_1',
      'span.price',
      '.price',
      '.ec_product_price .amount'
    ];

    const selector = await page.evaluate((sels) => {
      for (const s of sels) {
        if (document.querySelector(s)) return s;
      }
      return null;
    }, priceSelectors);

    if (!selector) {
      console.log('Tried selectors:', priceSelectors);
      console.log('Page snippet (first 3000 chars):\n', (document && document.documentElement) ? '' : 'no DOM'); // placeholder for debugging
      throw new Error('Не найден локатор цены на странице. Проверь селекторы в priceSelectors.');
    }

    const priceLocator = page.locator(selector).first();
    const priceBefore = (await priceLocator.innerText()).trim();
    console.log('priceBefore =', priceBefore);
    const currencySelector = page.locator('#ec_currency_conversion');
    if (await currencySelector.count() === 0) {
      throw new Error('Не найден селектор смены валюты #ec_currency_conversion');
    }
    await currencySelector.selectOption('EUR');
    await page.waitForFunction(
        (sel, before) => {
          const el = document.querySelector(sel);
          if (!el) return false;
          const text = el.innerText.trim();
          return text !== before;
        },
        [selector, priceBefore],
        { timeout: 6000 }
    ).catch(() => {
      console.log('Цена не изменилась в отведённый интервал ожидания (или изменение не произошло).');
    });
    const priceAfter = (await priceLocator.innerText()).trim();
    console.log('priceAfter =', priceAfter);
    expect(priceAfter).not.toBe(priceBefore);
  });

  test('Проверка настоящего сортирования по рейтингу', async ({ page }) => {
    await page.goto('https://academybugs.com/find-bugs/', { timeout: 60000 });
    await page.waitForLoadState('domcontentloaded');

    const select = page.locator('#sortfield');
    const ratingsBefore = await page.$$eval('.ec_product_rating', items =>
        items.map(i => Number(i.innerText.trim()))
    );
    console.log("Before sort ratings:", ratingsBefore);
    await select.selectOption('6');
    await page.waitForTimeout(1500);
    const ratingsAfter = await page.$$eval('.ec_product_rating', items =>
        items.map(i => Number(i.innerText.trim()))
    );
    console.log("After sort ratings:", ratingsAfter);
    const sorted = [...ratingsAfter].sort((a, b) => b - a);
    expect(ratingsAfter).toEqual(sorted);
  });



});