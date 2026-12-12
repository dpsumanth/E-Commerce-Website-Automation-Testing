package com.ecommerce.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.Select;
import org.openqa.selenium.support.ui.WebDriverWait;

/**
 * Page Object for the Admin Dashboard (Products, Inventory, Orders, and Users).
 */
public class AdminPage extends BasePage {

    private static final By ADMIN_DASHBOARD = By.cssSelector("[data-testid='admin-dashboard']");
    private static final By TAB_PRODUCTS = By.cssSelector("[data-testid='admin-tab-products']");
    private static final By TAB_ORDERS = By.cssSelector("[data-testid='admin-tab-orders']");
    private static final By TAB_USERS = By.cssSelector("[data-testid='admin-tab-users']");
    private static final By BACK_BTN = By.cssSelector("[data-testid='admin-back-btn']");

    private static final By PRODUCT_NAME = By.cssSelector("[data-testid='admin-product-name']");
    private static final By PRODUCT_CATEGORY = By.cssSelector("[data-testid='admin-product-category']");
    private static final By PRODUCT_PRICE = By.cssSelector("[data-testid='admin-product-price']");
    private static final By PRODUCT_STOCK = By.cssSelector("[data-testid='admin-product-stock']");
    private static final By PRODUCT_DESC = By.cssSelector("[data-testid='admin-product-desc']");
    private static final By SAVE_PRODUCT_BTN = By.cssSelector("[data-testid='admin-save-product-btn']");

    public AdminPage(WebDriver driver, WebDriverWait wait) {
        super(driver, wait);
        waitForVisible(ADMIN_DASHBOARD);
    }

    public void switchToProductsTab() {
        click(TAB_PRODUCTS);
    }

    public void switchToOrdersTab() {
        click(TAB_ORDERS);
    }

    public void switchToUsersTab() {
        click(TAB_USERS);
    }

    public void addProduct(String name, String category, String price, String stock, String desc) {
        type(PRODUCT_NAME, name);
        new Select(waitForVisible(PRODUCT_CATEGORY)).selectByVisibleText(category);
        type(PRODUCT_PRICE, price);
        type(PRODUCT_STOCK, stock);
        type(PRODUCT_DESC, desc);
        click(SAVE_PRODUCT_BTN);
    }

    public void updateOrderStatus(String orderId, String nextStatus) {
        new Select(waitForVisible(By.cssSelector("[data-testid='admin-order-status-" + orderId + "']")))
            .selectByVisibleText(nextStatus);
    }

    public String getUserStatus(String userId) {
        return textOf(By.cssSelector("[data-testid='admin-user-status-" + userId + "']"));
    }

    public void toggleUserStatus(String userId) {
        click(By.cssSelector("[data-testid='admin-toggle-user-" + userId + "']"));
    }

    public void backToStore() {
        click(BACK_BTN);
    }
}
