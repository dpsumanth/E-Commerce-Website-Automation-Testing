package com.ecommerce.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.support.ui.WebDriverWait;

/**
 * Page Object for customer Order History, Tracking, Cancellation, and Return/Refund requests.
 */
public class OrdersPage extends BasePage {

    private static final By ORDERS_VIEW = By.cssSelector("[data-testid='orders-view']");
    private static final By BACK_TO_STORE_BTN = By.cssSelector("[data-testid='back-to-store-btn']");

    public OrdersPage(WebDriver driver, WebDriverWait wait) {
        super(driver, wait);
        waitForVisible(ORDERS_VIEW);
    }

    public String getOrderStatus(String orderId) {
        return textOf(By.cssSelector("[data-testid='order-status-" + orderId + "']"));
    }

    public boolean isTrackingStepsVisible(String orderId) {
        return isVisible(By.cssSelector("[data-testid='track-steps-" + orderId + "']"));
    }

    public void cancelOrder(String orderId) {
        click(By.cssSelector("[data-testid='cancel-order-" + orderId + "']"));
    }

    public void requestReturn(String orderId, String reason) {
        click(By.cssSelector("[data-testid='request-return-" + orderId + "']"));
        type(By.cssSelector("[data-testid='return-reason-" + orderId + "']"), reason);
        click(By.cssSelector("[data-testid='submit-return-" + orderId + "']"));
    }

    public void backToStore() {
        click(BACK_TO_STORE_BTN);
    }
}
