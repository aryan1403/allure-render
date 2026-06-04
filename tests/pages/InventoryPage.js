export class InventoryPage {
  constructor(page) {
    this.page = page;
    this.title = page.locator('.title');
    this.activeOption = page.locator('.active_option');
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    this.cartLink = page.locator('.shopping_cart_link');
    this.cartBadge = page.locator('.shopping_cart_badge');
    this.inventoryItems = page.locator('.inventory_item');
  }

  async getTitle() {
    return await this.title.textContent();
  }

  async selectSortOption(value) {
    await this.sortDropdown.selectOption(value);
  }

  async getActiveSortOption() {
    return await this.activeOption.textContent();
  }

  async addItemToCart(itemName) {
    const formattedName = itemName.toLowerCase().replace(/ /g, '-');
    await this.page.locator(`[data-test="add-to-cart-${formattedName}"]`).click();
  }

  async removeItemFromCart(itemName) {
    const formattedName = itemName.toLowerCase().replace(/ /g, '-');
    await this.page.locator(`[data-test="remove-${formattedName}"]`).click();
  }

  async getCartCount() {
    if (await this.cartBadge.isVisible()) {
      const text = await this.cartBadge.textContent();
      return parseInt(text, 10);
    }
    return 0;
  }

  async navigateToCart() {
    await this.cartLink.click();
  }

  async getItemPrices() {
    const prices = await this.page.locator('.inventory_item_price').allTextContents();
    return prices.map(price => parseFloat(price.replace('$', '')));
  }
}
