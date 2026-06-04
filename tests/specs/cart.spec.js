import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { InventoryPage } from '../pages/InventoryPage.js';
import { CartPage } from '../pages/CartPage.js';

test.describe('Cart Management Tests', () => {
  let loginPage;
  let inventoryPage;
  let cartPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    inventoryPage = new InventoryPage(page);
    cartPage = new CartPage(page);

    await loginPage.navigate();
    await loginPage.login('standard_user', 'secret_sauce');
  });

  test('should update badge count when adding and removing products from inventory', async () => {
    expect(await inventoryPage.getCartCount()).toBe(0);

    await inventoryPage.addItemToCart('Sauce Labs Backpack');
    expect(await inventoryPage.getCartCount()).toBe(1);

    await inventoryPage.addItemToCart('Sauce Labs Bike Light');
    expect(await inventoryPage.getCartCount()).toBe(2);

    await inventoryPage.removeItemFromCart('Sauce Labs Backpack');
    expect(await inventoryPage.getCartCount()).toBe(1);
  });

  test('should allow removing items from the cart details page', async () => {
    const item1 = 'Sauce Labs Backpack';
    const item2 = 'Sauce Labs Bike Light';

    await inventoryPage.addItemToCart(item1);
    await inventoryPage.addItemToCart(item2);
    await inventoryPage.navigateToCart();

    expect(await cartPage.getCartItemsCount()).toBe(2);
    await cartPage.removeItem(item1);

    expect(await cartPage.getCartItemsCount()).toBe(1);
    const remainingItems = await cartPage.getItemNames();
    expect(remainingItems).not.toContain(item1);
    expect(remainingItems).toContain(item2);
  });
});
