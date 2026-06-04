import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { InventoryPage } from '../pages/InventoryPage.js';
import { CartPage } from '../pages/CartPage.js';
import { CheckoutPage } from '../pages/CheckoutPage.js';

test.describe('E2E Shopping Flow Tests', () => {
  let loginPage;
  let inventoryPage;
  let cartPage;
  let checkoutPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    inventoryPage = new InventoryPage(page);
    cartPage = new CartPage(page);
    checkoutPage = new CheckoutPage(page);

    await loginPage.navigate();
    await loginPage.login('standard_user', 'secret_sauce');
  });

  test('should complete standard E2E purchase flow successfully', async () => {
    // 1. Sort products by price (low to high)
    await inventoryPage.selectSortOption('lohi');
    const prices = await inventoryPage.getItemPrices();
    const sortedPrices = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sortedPrices);

    // 2. Add two specific items to the cart
    const item1 = 'Sauce Labs Backpack';
    const item2 = 'Sauce Labs Bolt T-Shirt';
    await inventoryPage.addItemToCart(item1);
    await inventoryPage.addItemToCart(item2);
    expect(await inventoryPage.getCartCount()).toBe(2);

    // 3. Go to the cart and verify items are present
    await inventoryPage.navigateToCart();
    expect(await cartPage.getCartItemsCount()).toBe(2);
    const itemNames = await cartPage.getItemNames();
    expect(itemNames).toContain(item1);
    expect(itemNames).toContain(item2);

    // 4. Proceed to checkout and fill shipping info
    await cartPage.checkout();
    await checkoutPage.fillInformation('Alex', 'Doe', '90210');

    // 5. Verify prices (Subtotal, Tax, Total)
    const subtotal = await checkoutPage.getSubtotal();
    const tax = await checkoutPage.getTax();
    const total = await checkoutPage.getTotal();
    expect(subtotal).toBe(29.99 + 15.99); // Backpack is $29.99, Bolt T-shirt is $15.99
    expect(total).toBeCloseTo(subtotal + tax, 2);

    // 6. Complete purchase
    await checkoutPage.finishCheckout();
    const completeHeader = await checkoutPage.getCompleteHeader();
    expect(completeHeader).toBe('Thank you for your order!');
    
    // 7. Go back home
    await checkoutPage.goBackHome();
    expect(await inventoryPage.getTitle()).toBe('Products');
  });
});
