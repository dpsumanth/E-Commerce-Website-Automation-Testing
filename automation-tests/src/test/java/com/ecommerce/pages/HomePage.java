package com.ecommerce.pages;

import java.util.List;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.Select;
import org.openqa.selenium.support.ui.WebDriverWait;

/**
 * Page Object for the main ShopSmart storefront catalog, filters, and navigation bar.
 */
public class HomePage extends BasePage {

    private static final By BRAND_LOGO = By.cssSelector("[data-testid='brand-logo']");
    private static final By SEARCH_INPUT = By.cssSelector("[data-testid='search-input']");
    private static final By CATEGORY_FILTER = By.cssSelector("[data-testid='category-filter']");
    private static final By PRICE_FILTER = By.cssSelector("[data-testid='price-filter']");
    private static final By SORT_SELECT = By.cssSelector("[data-testid='sort-select']");
    private static final By IN_STOCK_CHECKBOX = By.cssSelector("[data-testid='in-stock-checkbox']");
    private static final By PRODUCT_CARDS = By.cssSelector("[data-testid^='product-card-']");
    private static final By PRODUCT_TITLES = By.cssSelector("[data-testid^='product-title-']");
    private static final By EMPTY_PRODUCTS = By.cssSelector("[data-testid='empty-products']");
    private static final By CART_BUTTON = By.cssSelector("[data-testid='cart-btn']");
    private static final By CART_COUNT = By.cssSelector("[data-testid='cart-count']");
    private static final By LOGIN_BUTTON = By.cssSelector("[data-testid='login-btn']");
    private static final By LOGOUT_BUTTON = By.cssSelector("[data-testid='logout-btn']");
    private static final By USER_BADGE = By.cssSelector("[data-testid='user-badge']");
    private static final By ORDERS_NAV_BTN = By.cssSelector("[data-testid='orders-nav-btn']");
    private static final By ADMIN_NAV_BTN = By.cssSelector("[data-testid='admin-nav-btn']");
    private static final By DETAIL_MODAL = By.cssSelector("[data-testid='product-detail-modal']");
    private static final By DETAIL_TITLE = By.cssSelector("[data-testid='detail-title']");
    private static final By DETAIL_CLOSE = By.cssSelector("[data-testid='close-detail-btn']");

    public HomePage(WebDriver driver, WebDriverWait wait) {
        super(driver, wait);
    }

    public String getBrandTitle() {
        return textOf(BRAND_LOGO);
    }

    public void goToStore() {
        click(BRAND_LOGO);
    }

    public void searchProduct(String query) {
        type(SEARCH_INPUT, query);
    }

    public void selectCategory(String category) {
        new Select(waitForVisible(CATEGORY_FILTER)).selectByVisibleText(category);
    }

    public void selectPriceRange(String label) {
        new Select(waitForVisible(PRICE_FILTER)).selectByVisibleText(label);
    }

    public void selectSortBy(String label) {
        new Select(waitForVisible(SORT_SELECT)).selectByVisibleText(label);
    }

    public void toggleInStockOnly() {
        click(IN_STOCK_CHECKBOX);
    }

    public int getDisplayedProductCount() {
        List<WebElement> cards = driver.findElements(PRODUCT_CARDS);
        return cards.size();
    }

    public String getFirstProductTitle() {
        return driver.findElements(PRODUCT_TITLES).get(0).getText().trim();
    }

    public boolean isEmptyStateVisible() {
        return isVisible(EMPTY_PRODUCTS);
    }

    public void openProductDetails(int productId) {
        click(By.cssSelector("[data-testid='view-details-" + productId + "']"));
        waitForVisible(DETAIL_MODAL);
    }

    public String getDetailModalTitle() {
        return textOf(DETAIL_TITLE);
    }

    public void closeProductDetails() {
        click(DETAIL_CLOSE);
    }

    public void addProductToCart(int productId) {
        click(By.cssSelector("[data-testid='add-to-cart-" + productId + "']"));
    }

    public boolean isAddToCartEnabled(int productId) {
        return waitForVisible(By.cssSelector("[data-testid='add-to-cart-" + productId + "']")).isEnabled();
    }

    public int getCartCount() {
        return Integer.parseInt(textOf(CART_COUNT));
    }

    public CartPage openCart() {
        click(CART_BUTTON);
        return new CartPage(driver, wait);
    }

    public LoginModalPage openLoginModal() {
        click(LOGIN_BUTTON);
        return new LoginModalPage(driver, wait);
    }

    public void logout() {
        click(LOGOUT_BUTTON);
    }

    public String getLoggedInUserText() {
        return textOf(USER_BADGE);
    }

    public OrdersPage openOrders() {
        click(ORDERS_NAV_BTN);
        return new OrdersPage(driver, wait);
    }

    public AdminPage openAdmin() {
        click(ADMIN_NAV_BTN);
        return new AdminPage(driver, wait);
    }
}
