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