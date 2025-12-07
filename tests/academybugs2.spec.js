const { test, expect } = require('@playwright/test');

test.describe('Фінальний набір тестів для AcademyBugs.com', () => {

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


});